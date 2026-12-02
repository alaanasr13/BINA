package backend.mapper;


import backend.dto.ProjectRequestDto;
import backend.dto.ProjectResponseDto;
import backend.entity.ProjectEntity;


import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ProjectMapper {


    @Mapping(target = "owner", ignore = true)
    ProjectEntity toEntity(ProjectRequestDto request);

    @Mapping(target = "ownerId", source = "owner.id")
    ProjectResponseDto toResponse(ProjectEntity entity);
}
