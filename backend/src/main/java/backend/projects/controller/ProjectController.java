package backend.projects.controller;


import backend.projects.dto.ProjectRequest;
import backend.projects.dto.ProjectResponse;
import backend.projects.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    @Autowired
    private ProjectService service;



    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse createProject(
            @Valid @RequestBody ProjectRequest request) {
        return service.createProject(request);
    }



    @GetMapping
    public List<ProjectResponse> getProjects(){
        return service.getProjects();
    }


    @GetMapping("/{id}")
    public ProjectResponse getProject(@PathVariable("id") Long  id){
        return service.getProjectById(id);
    }


    @PutMapping("/{id}")
    public ProjectResponse updateProject(
            @PathVariable("id") Long id,
            @Valid @RequestBody ProjectRequest request
    )
    {
        return service.updateProject(id, request);
    }


    @PatchMapping ("/{id}/archive")
    public ProjectResponse archiveProject(@PathVariable("id") Long  id){
        return service.archiveProject(id);
    }




}
