package backend.dto;

import backend.entity.MaterialCategory;
import backend.entity.MeasurementUnit;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MaterialDetailResponseDto {

    private Long id;
    private String code;
    private String name;
    private MaterialCategory category;
    private MeasurementUnit unit;
    private String description;
    private boolean active;
    private MaterialPriceResponseDto currentPrice;
    private CarbonFactorResponseDto currentCarbonFactor;
}
