package backend.dto;

import backend.entity.MeasurementUnit;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CarbonFactorResponseDto {

    private Long id;
    private BigDecimal factor;
    private MeasurementUnit unit;
    private String dataSource;
    private LocalDate effectiveFrom;
    private boolean current;
}
