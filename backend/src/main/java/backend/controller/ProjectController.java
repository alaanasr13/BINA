package backend.controller;


import backend.dto.PageResponseDto;
import backend.dto.ProjectRequestDto;
import backend.dto.ProjectResponseDto;
import backend.entity.ProjectStatus;
import backend.security.AuthenticatedUser;
import backend.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    @Autowired
    private ProjectService service;



    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponseDto createProject(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody ProjectRequestDto request) {
        return service.createProject(currentUser.getId(), request);
    }



    @GetMapping("/{id}")
    public ProjectResponseDto getProject(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") Long  id){
        return service.getProjectById(currentUser.getId(), id);
    }


    @PutMapping("/{id}")
    public ProjectResponseDto updateProject(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") Long id,
            @Valid @RequestBody ProjectRequestDto request
    )
    {
        return service.updateProject(currentUser.getId(), id, request);
    }


    @PatchMapping ("/{id}/archive")
    public ProjectResponseDto archiveProject(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") Long  id){
        return service.archiveProject(currentUser.getId(), id);
    }


    @GetMapping
    public PageResponseDto<ProjectResponseDto> getProjects(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ProjectStatus status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
            ){
        return service.getProjects(currentUser.getId(), search, status, pageable);
    }



    @DeleteMapping("{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") Long  id){
        service.deleteProject(currentUser.getId(), id);
    }


    @PostMapping("/{id}/duplicate")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponseDto duplicateProject(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") Long  id){
        return service.duplicateProject(currentUser.getId(), id);
    }



    @PatchMapping("/{id}/status")
    public ProjectResponseDto changeProjectStatus(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") Long  id, @RequestParam ProjectStatus status){

        return service.changeProjectStatus(currentUser.getId(), id, status);

    }


}
