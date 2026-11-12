package backend.mapper;


import backend.dto.ProjectRequestDto;
import backend.dto.ProjectResponseDto;
import backend.entity.ProjectEntity;


import org.mapstruct.Mapper;
import org.springframework.stereotype.Component;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProjectMapper {


    ProjectEntity toEntity(ProjectRequestDto request);

    ProjectResponseDto toResponse(ProjectEntity entity);

    List<ProjectResponseDto> toResponseList(List<ProjectEntity> entities);
}
