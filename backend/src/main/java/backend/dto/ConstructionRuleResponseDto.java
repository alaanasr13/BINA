package backend.dto;

import backend.entity.ElementType;
import backend.entity.GeometricMeasure;
import backend.entity.MeasurementUnit;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ConstructionRuleResponseDto {

    private Long id;
    private ElementType elementType;
    private String classification;
    private Long materialId;
    private String materialCode;
    private String materialName;
    private MeasurementUnit materialUnit;
    private GeometricMeasure measure;
    private BigDecimal consumptionRate;
    private BigDecimal wastePercent;
    private boolean deductOpenings;
    private String description;
}
