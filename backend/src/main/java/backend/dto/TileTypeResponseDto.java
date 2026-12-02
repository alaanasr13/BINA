package backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class TileTypeResponseDto {

    private Long id;
    private Long materialId;
    private String materialCode;
    private String materialName;
    private Integer lengthMm;
    private Integer widthMm;
    private BigDecimal thicknessMm;
    private BigDecimal defaultGroutMm;
    private boolean rotatable;
}
