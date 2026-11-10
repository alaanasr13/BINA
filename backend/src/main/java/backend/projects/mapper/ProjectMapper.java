package backend.projects.mapper;


import backend.projects.dto.ProjectRequest;
import backend.projects.dto.ProjectResponse;
import backend.projects.entity.ProjectEntity;


import org.mapstruct.Mapper;
import org.springframework.stereotype.Component;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProjectMapper {


    ProjectEntity toEntity(ProjectRequest request);

    ProjectResponse toResponse(ProjectEntity entity);

    List<ProjectResponse> toResponseList(List<ProjectEntity> entities);
}
