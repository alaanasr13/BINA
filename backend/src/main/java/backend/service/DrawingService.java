package backend.service;


import backend.dto.DrawingResponseDto;
import backend.entity.DrawingEntity;
import backend.entity.ProjectEntity;
import backend.enums.DrawingFormat;
import backend.mapper.DrawingMapper;
import backend.repository.DrawingRepository;
import backend.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DrawingService {


    private final DrawingRepository drawingRepository;
    private final ProjectRepository projectRepository;
    private final DrawingMapper drawingMapper;
    private final FileStorageService fileStorageService;
    private final DrawingValidationService drawingValidationService;



    @Transactional(readOnly = true)
    public List<DrawingResponseDto> getDrawings(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Project not found"
            );

        }

        return drawingRepository.findAllByProjectId(projectId)
                .stream()
                .map(drawingMapper::toDto)
                .toList();
    }





    @Transactional(readOnly = true)
    public DrawingResponseDto getDrawing(Long drawingId) {

        DrawingEntity drawing = drawingRepository.findById(drawingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Drawing not found"
                ));

        return drawingMapper.toDto(drawing);
    }



    public DrawingResponseDto uploadDrawing(Long projectId , MultipartFile file) {

        ProjectEntity project = projectRepository.findById(projectId)
                .orElseThrow(()->new  ResponseStatusException(
                        HttpStatus.NOT_FOUND
                        ,"Project not found"));

        DrawingFormat format = drawingValidationService.validate(file);

        String filename = file.getOriginalFilename();

        if (filename.length() > 255
        || filename.contains("/")
        || filename.contains("\\")
        || filename.chars().anyMatch(Character::isISOControl)){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file name"
            );
        }

        String contentType = switch (format){
            case PDF-> "application/pdf";
            case SVG -> "image/svg+xml";
            case DWG,DXF ->  "application/octet-stream";
        };

        String storageKey;

        try (InputStream content = file.getInputStream()){
            storageKey = fileStorageService.store(content);
        }catch (IOException e){
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store drawing",
                    e
            );
        }



        DrawingEntity drawing = new DrawingEntity();

        drawing.setProject(project);
        drawing.setOriginalFilename(filename);
        drawing.setStorageKey(storageKey);
        drawing.setFormat(format);
        drawing.setContentType(contentType);
        drawing.setSizeBytes(file.getSize());

        DrawingEntity savedDrawing;



        try {
            savedDrawing = drawingRepository.saveAndFlush(drawing);
        }catch (RuntimeException e){
            try {
                fileStorageService.delete(storageKey);
            }catch (IOException cleanupException){
                e.addSuppressed(cleanupException);
            }

            throw e;
        }

        return drawingMapper.toDto(savedDrawing);

    }

}
