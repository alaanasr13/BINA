package backend.dto;

import backend.enums.DrawingFormat;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class DrawingResponseDto {

    private Long id;
    private Long projectId;
    private String originalFilename;
    private DrawingFormat format;
    private String contentType;
    private Long sizeBytes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}