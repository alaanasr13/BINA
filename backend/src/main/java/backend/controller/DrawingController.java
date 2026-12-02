package backend.controller;

import backend.dto.DrawingFileDto;
import backend.dto.DrawingResponseDto;
import backend.dto.DrawingUploadRequestDto;
import backend.dto.PageResponseDto;
import backend.security.AuthenticatedUser;
import backend.service.DrawingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;

@RestController
@RequiredArgsConstructor
public class DrawingController {

    private final DrawingService drawingService;

    @PostMapping(path = "/projects/{projectId}/drawings", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public DrawingResponseDto uploadDrawing(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long projectId,
            @RequestPart("file") MultipartFile file,
            @Valid @ModelAttribute DrawingUploadRequestDto details
    ) {
        return drawingService.upload(currentUser.getId(), projectId, file, details);
    }

    @GetMapping("/projects/{projectId}/drawings")
    public PageResponseDto<DrawingResponseDto> getDrawings(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long projectId,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return drawingService.getDrawings(currentUser.getId(), projectId, pageable);
    }

    @GetMapping("/drawings/{id}")
    public DrawingResponseDto getDrawing(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        return drawingService.getDrawing(currentUser.getId(), id);
    }

    @GetMapping("/drawings/{id}/file")
    public ResponseEntity<Resource> downloadDrawing(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        DrawingFileDto file = drawingService.getDrawingFile(currentUser.getId(), id);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(file.getFileName(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .body(file.getContent());
    }

    @DeleteMapping("/drawings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDrawing(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        drawingService.deleteDrawing(currentUser.getId(), id);
    }
}
