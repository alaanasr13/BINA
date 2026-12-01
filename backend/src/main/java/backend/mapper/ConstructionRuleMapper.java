package backend.mapper;

import backend.dto.ConstructionRuleResponseDto;
import backend.entity.ConstructionRuleEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ConstructionRuleMapper {

    @Mapping(target = "materialId", source = "material.id")
    @Mapping(target = "materialCode", source = "material.code")
    @Mapping(target = "materialName", source = "material.name")
    @Mapping(target = "materialUnit", source = "material.unit")
    ConstructionRuleResponseDto toResponse(ConstructionRuleEntity entity);
}
