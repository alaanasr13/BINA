package backend.service;


import backend.dto.ProjectRequestDto;
import backend.dto.ProjectResponseDto;
import backend.entity.ProjectEntity;
import backend.entity.ProjectStatus;
import backend.mapper.ProjectMapper;
import backend.repository.ProjectRepository;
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



    public ProjectResponseDto createProject(ProjectRequestDto request) {

        ProjectEntity project = mapper.toEntity(request);
        ProjectEntity savedProject = repository.save(project);
        return mapper.toResponse(savedProject);
    }


    public List<ProjectResponseDto> getProjects(){
        return getProjects(null, null);
    }

    public List<ProjectResponseDto> getProjects(String search , ProjectStatus status) {

        List<ProjectEntity> projects = repository.searchAndFilter(search, status);
        return mapper.toResponseList(projects);
    }


    public ProjectResponseDto getProjectById(Long id) {
        ProjectEntity project = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Project not found"
        ));


        return mapper.toResponse(project);

    }


    public ProjectResponseDto updateProject(Long id, ProjectRequestDto request) {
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



    public ProjectResponseDto archiveProject(Long id) {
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




    public ProjectResponseDto duplicateProject(Long id) {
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




    public  ProjectResponseDto changeProjectStatus(Long id, ProjectStatus status) {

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
