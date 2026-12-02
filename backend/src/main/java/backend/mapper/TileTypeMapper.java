package backend.mapper;

import backend.dto.TileTypeResponseDto;
import backend.entity.TileTypeEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface TileTypeMapper {

    @Mapping(target = "materialId", source = "material.id")
    @Mapping(target = "materialCode", source = "material.code")
    @Mapping(target = "materialName", source = "material.name")
    TileTypeResponseDto toResponse(TileTypeEntity entity);
}
