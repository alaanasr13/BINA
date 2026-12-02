package backend.service;

import backend.config.StorageProperties;
import backend.dto.DrawingFileDto;
import backend.dto.DrawingResponseDto;
import backend.dto.DrawingUploadRequestDto;
import backend.dto.PageResponseDto;
import backend.entity.DrawingEntity;
import backend.entity.ProjectEntity;
import backend.exception.ApiException;
import backend.exception.ErrorCode;
import backend.mapper.DrawingMapper;
import backend.repository.DrawingRepository;
import backend.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DrawingService {

    private static final Set<String> SORTABLE_PROPERTIES = Set.of("createdAt", "originalFileName", "sizeBytes", "pageCount");
    private static final String PDF_EXTENSION = ".pdf";
    private static final byte[] PDF_SIGNATURE = "%PDF-".getBytes(StandardCharsets.US_ASCII);
    private static final int MAX_FILE_NAME_LENGTH = 255;

    private final DrawingRepository drawingRepository;
    private final ProjectRepository projectRepository;
    private final FileStorage fileStorage;
    private final DrawingMapper mapper;
    private final StorageProperties storageProperties;

    public DrawingResponseDto upload(Long ownerId, Long projectId, MultipartFile file, DrawingUploadRequestDto details) {
        ProjectEntity project = findProject(ownerId, projectId);
        byte[] content = readPdf(file);
        int pageCount = countPages(content);

        String storageKey = newStorageKey(projectId);
        fileStorage.store(storageKey, new ByteArrayInputStream(content));
        try {
            DrawingEntity drawing = newDrawing(project, file, content, pageCount, storageKey, details);
            return mapper.toResponse(drawingRepository.saveAndFlush(drawing));
        } catch (RuntimeException ex) {
            fileStorage.delete(storageKey);
            throw ex;
        }
    }

    public PageResponseDto<DrawingResponseDto> getDrawings(Long ownerId, Long projectId, Pageable pageable) {
        findProject(ownerId, projectId);
        SortValidator.requireSortable(pageable.getSort(), SORTABLE_PROPERTIES);
        return PageResponseDto.from(drawingRepository.findByProjectId(projectId, pageable).map(mapper::toResponse));
    }

    public DrawingResponseDto getDrawing(Long ownerId, Long drawingId) {
        return mapper.toResponse(findDrawing(ownerId, drawingId));
    }

    public DrawingFileDto getDrawingFile(Long ownerId, Long drawingId) {
        DrawingEntity drawing = findDrawing(ownerId, drawingId);
        return new DrawingFileDto(
                fileStorage.load(drawing.getStorageKey()),
                drawing.getOriginalFileName(),
                drawing.getContentType());
    }

    public void deleteDrawing(Long ownerId, Long drawingId) {
        DrawingEntity drawing = findDrawing(ownerId, drawingId);
        drawingRepository.delete(drawing);
        deleteStoredFiles(List.of(drawing.getStorageKey()));
    }

    public List<String> findStorageKeys(Long projectId) {
        return drawingRepository.findStorageKeysByProjectId(projectId);
    }

    public void deleteStoredFiles(List<String> storageKeys) {
        for (String storageKey : storageKeys) {
            try {
                fileStorage.delete(storageKey);
            } catch (RuntimeException ex) {
                log.warn("Could not delete stored file {}", storageKey, ex);
            }
        }
    }

    private byte[] readPdf(MultipartFile file) {
        if (file.isEmpty()) {
            throw new ApiException(ErrorCode.EMPTY_FILE);
        }
        if (file.getSize() > storageProperties.getMaxFileSize().toBytes()) {
            throw new ApiException(ErrorCode.FILE_TOO_LARGE);
        }
        if (!hasPdfExtension(file.getOriginalFilename())) {
            throw new ApiException(ErrorCode.INVALID_FORMAT);
        }
        byte[] content = readBytes(file);
        if (!startsWithPdfSignature(content)) {
            throw new ApiException(ErrorCode.INVALID_FORMAT);
        }
        return content;
    }

    private static int countPages(byte[] content) {
        try (PDDocument document = Loader.loadPDF(content)) {
            int pageCount = document.getNumberOfPages();
            if (pageCount == 0) {
                throw new ApiException(ErrorCode.CORRUPTED_FILE);
            }
            return pageCount;
        } catch (IOException ex) {
            throw new ApiException(ErrorCode.CORRUPTED_FILE);
        }
    }

    private static DrawingEntity newDrawing(
            ProjectEntity project,
            MultipartFile file,
            byte[] content,
            int pageCount,
            String storageKey,
            DrawingUploadRequestDto details
    ) {
        DrawingEntity drawing = new DrawingEntity();
        drawing.setProject(project);
        drawing.setOriginalFileName(cleanFileName(file.getOriginalFilename()));
        drawing.setContentType(MediaType.APPLICATION_PDF_VALUE);
        drawing.setSizeBytes((long) content.length);
        drawing.setPageCount(pageCount);
        drawing.setStorageKey(storageKey);
        drawing.setChecksumSha256(sha256(content));
        drawing.setFloorLevel(details.getFloorLevel());
        drawing.setMeasurementUnit(details.getMeasurementUnit());
        drawing.setNotes(details.getNotes());
        return drawing;
    }

    private static boolean hasPdfExtension(String fileName) {
        return fileName != null && fileName.toLowerCase(Locale.ROOT).endsWith(PDF_EXTENSION);
    }

    private static boolean startsWithPdfSignature(byte[] content) {
        return content.length >= PDF_SIGNATURE.length
                && Arrays.equals(content, 0, PDF_SIGNATURE.length, PDF_SIGNATURE, 0, PDF_SIGNATURE.length);
    }

    private static byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException ex) {
            throw new UncheckedIOException("Could not read uploaded file", ex);
        }
    }

    private static String cleanFileName(String originalFileName) {
        String fileName = StringUtils.getFilename(StringUtils.cleanPath(originalFileName));
        return fileName.length() <= MAX_FILE_NAME_LENGTH
                ? fileName
                : fileName.substring(fileName.length() - MAX_FILE_NAME_LENGTH);
    }

    private static String newStorageKey(Long projectId) {
        return "drawings/%d/%s.pdf".formatted(projectId, UUID.randomUUID());
    }

    private static String sha256(byte[] content) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(content));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is not available", ex);
        }
    }

    private ProjectEntity findProject(Long ownerId, Long projectId) {
        return projectRepository.findByIdAndOwnerId(projectId, ownerId)
                .orElseThrow(() -> new ApiException(ErrorCode.PROJECT_NOT_FOUND));
    }

    private DrawingEntity findDrawing(Long ownerId, Long drawingId) {
        return drawingRepository.findByIdAndProjectOwnerId(drawingId, ownerId)
                .orElseThrow(() -> new ApiException(ErrorCode.DRAWING_NOT_FOUND));
    }
}
