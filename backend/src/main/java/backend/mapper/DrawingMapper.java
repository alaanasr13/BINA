package backend.mapper;

import backend.dto.DrawingResponseDto;
import backend.entity.DrawingEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface DrawingMapper {

    @Mapping(source = "project.id", target = "projectId")
    DrawingResponseDto toDto(DrawingEntity entity);
}