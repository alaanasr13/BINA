package backend.dto;

import backend.entity.DrawingStatus;
import backend.entity.DrawingUnit;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class DrawingResponseDto {

    private Long id;
    private Long projectId;
    private String originalFileName;
    private String contentType;
    private Long sizeBytes;
    private Integer pageCount;
    private String floorLevel;
    private DrawingUnit measurementUnit;
    private String notes;
    private DrawingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
