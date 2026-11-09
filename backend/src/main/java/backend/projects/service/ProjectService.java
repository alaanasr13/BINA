package backend.projects.service;


import backend.projects.dto.ProjectRequest;
import backend.projects.dto.ProjectResponse;
import backend.projects.entity.ProjectEntity;
import backend.projects.entity.ProjectStatus;
import backend.projects.mapper.ProjectMapper;
import backend.projects.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService  {

    @Autowired
    private  ProjectRepository repository;

    @Autowired
    private  ProjectMapper mapper;



    public ProjectResponse createProject(ProjectRequest request) {

        ProjectEntity project = mapper.toEntity(request);
        ProjectEntity savedProject = repository.save(project);
        return mapper.toResponse(savedProject);
    }


    public List<ProjectResponse> getProjects() {

        List<ProjectEntity> projects = repository.findAll();
        return mapper.toResponseList(projects);
    }


    public ProjectResponse getProjectById(Long id) {
        ProjectEntity project = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Project not found"
        ));


        return mapper.toResponse(project);

    }


    public ProjectResponse updateProject(Long id, ProjectRequest request) {
        ProjectEntity project = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Project not found"
        ));

        project.setName(request.getName());
        project.setType(request.getType());
        project.setLocation(request.getLocation());
        project.setCoverImageUrl(request.getCoverImageUrl());

        ProjectEntity updatedProject = repository.save(project);
        return mapper.toResponse(updatedProject);


    }



    public ProjectResponse archiveProject(Long id) {
        ProjectEntity project = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Project not found"
                ));


        if (project.getStatus() == ProjectStatus.ARCHIVED) {
            return  mapper.toResponse(project);
        }


        project.setStatus(ProjectStatus.ARCHIVED);
        ProjectEntity archiveProject = repository.save(project);
        return mapper.toResponse(archiveProject);

    }






}
