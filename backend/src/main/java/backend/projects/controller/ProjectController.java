package backend.projects.controller;


import backend.projects.dto.ProjectRequest;
import backend.projects.dto.ProjectResponse;
import backend.projects.entity.ProjectStatus;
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


    @GetMapping
    public  List<ProjectResponse> getProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ProjectStatus status
            ){
        return service.getProjects(search, status);
    }



    @DeleteMapping("{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable("id") Long  id){
        service.deleteProject(id);
    }


    @PostMapping("/{id}/duplicate")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse duplicateProject(@PathVariable("id") Long  id){
        return service.duplicateProject(id);
    }



    @PatchMapping("/{id}/status")
    public ProjectResponse changeProjectStatus(
            @PathVariable("id") Long  id, @RequestParam ProjectStatus status){

        return service.changeProjectStatus(id, status);

    }


}
