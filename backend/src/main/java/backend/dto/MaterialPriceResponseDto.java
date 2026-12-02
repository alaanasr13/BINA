package backend.dto;

import backend.entity.MeasurementUnit;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class MaterialPriceResponseDto {

    private Long id;
    private BigDecimal unitPrice;
    private String currency;
    private MeasurementUnit unit;
    private String source;
    private LocalDate effectiveFrom;
    private boolean current;
}
