package backend.mapper;

import backend.dto.DrawingResponseDto;
import backend.entity.DrawingEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface DrawingMapper {

    @Mapping(target = "projectId", source = "project.id")
    DrawingResponseDto toResponse(DrawingEntity entity);
}
