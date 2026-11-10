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


    public List<ProjectResponse> getProjects(){
        return getProjects(null, null);
    }

    public List<ProjectResponse> getProjects(String search , ProjectStatus status) {

        List<ProjectEntity> projects = repository.searchAndFilter(search, status);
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
        project.setCity(request.getCity());
        project.setCoverImageUrl(request.getCoverImageUrl());
        project.setNumberOfFloors(request.getNumberOfFloors());
        project.setBuiltUpArea(request.getBuiltUpArea());
        project.setAddress(request.getAddress());
        project.setClient(request.getClient());
        project.setNotes(request.getNotes());
        project.setStartDate(request.getStartDate());
        project.setExpectedFinishDate(request.getExpectedFinishDate());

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




    public void deleteProject(Long id) {
        ProjectEntity project = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));

        repository.delete(project);
    }




    public ProjectResponse duplicateProject(Long id) {
        ProjectEntity original = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));


        ProjectEntity copy = new ProjectEntity();

        String name = original.getName();
        copy.setName(name.substring(0, Math.min(name.length(), 143)) + " (Copy)");



        copy.setType(original.getType());
        copy.setCity(original.getCity());
        copy.setAddress(original.getAddress());
        copy.setCoverImageUrl(original.getCoverImageUrl());
        copy.setNumberOfFloors(original.getNumberOfFloors());
        copy.setBuiltUpArea(original.getBuiltUpArea());
        copy.setStartDate(original.getStartDate());
        copy.setExpectedFinishDate(original.getExpectedFinishDate());
        copy.setClient(original.getClient());
        copy.setNotes(original.getNotes());


        copy.setStatus(ProjectStatus.DRAFT);
        ProjectEntity savedcopy = repository.save(copy);
        return mapper.toResponse(savedcopy);
    }




    public  ProjectResponse changeProjectStatus(Long id, ProjectStatus status) {

        ProjectEntity project = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));


        project.setStatus(status);

        ProjectEntity savedproject = repository.save(project);
        return mapper.toResponse(savedproject);
    }

}
