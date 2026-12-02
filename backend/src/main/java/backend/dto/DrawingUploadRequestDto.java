package backend.dto;

import backend.entity.DrawingUnit;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DrawingUploadRequestDto {

    @Size(max = 50)
    private String floorLevel;

    private DrawingUnit measurementUnit;

    @Size(max = 1000)
    private String notes;
}
