package backend.mapper;

import backend.dto.CarbonFactorResponseDto;
import backend.dto.MaterialDetailResponseDto;
import backend.dto.MaterialPriceResponseDto;
import backend.dto.MaterialResponseDto;
import backend.entity.CarbonFactorEntity;
import backend.entity.MaterialEntity;
import backend.entity.MaterialPriceEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MaterialMapper {

    MaterialResponseDto toResponse(MaterialEntity entity);

    @Mapping(target = "currentPrice", ignore = true)
    @Mapping(target = "currentCarbonFactor", ignore = true)
    MaterialDetailResponseDto toDetailResponse(MaterialEntity entity);

    @Mapping(target = "current", ignore = true)
    MaterialPriceResponseDto toPriceResponse(MaterialPriceEntity entity);

    @Mapping(target = "current", ignore = true)
    CarbonFactorResponseDto toCarbonFactorResponse(CarbonFactorEntity entity);
}
