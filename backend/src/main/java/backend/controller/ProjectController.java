package backend.controller;


import backend.dto.ProjectRequestDto;
import backend.dto.ProjectResponseDto;
import backend.entity.ProjectStatus;
import backend.service.ProjectService;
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
    public ProjectResponseDto createProject(
            @Valid @RequestBody ProjectRequestDto request) {
        return service.createProject(request);
    }



    @GetMapping("/{id}")
    public ProjectResponseDto getProject(@PathVariable("id") Long  id){
        return service.getProjectById(id);
    }


    @PutMapping("/{id}")
    public ProjectResponseDto updateProject(
            @PathVariable("id") Long id,
            @Valid @RequestBody ProjectRequestDto request
    )
    {
        return service.updateProject(id, request);
    }


    @PatchMapping ("/{id}/archive")
    public ProjectResponseDto archiveProject(@PathVariable("id") Long  id){
        return service.archiveProject(id);
    }


    @GetMapping
    public  List<ProjectResponseDto> getProjects(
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
    public ProjectResponseDto duplicateProject(@PathVariable("id") Long  id){
        return service.duplicateProject(id);
    }



    @PatchMapping("/{id}/status")
    public ProjectResponseDto changeProjectStatus(
            @PathVariable("id") Long  id, @RequestParam ProjectStatus status){

        return service.changeProjectStatus(id, status);

    }


}
