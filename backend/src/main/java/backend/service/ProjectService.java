package backend.service;


import backend.dto.PageResponseDto;
import backend.dto.ProjectRequestDto;
import backend.dto.ProjectResponseDto;
import backend.entity.ProjectEntity;
import backend.entity.ProjectStatus;
import backend.exception.ApiException;
import backend.exception.ErrorCode;
import backend.mapper.ProjectMapper;
import backend.repository.ProjectRepository;
import backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProjectService  {

    private static final Set<String> SORTABLE_PROPERTIES = Set.of(
            "name", "city", "client", "status", "createdAt", "updatedAt", "startDate", "expectedFinishDate"
    );

    @Autowired
    private  ProjectRepository repository;

    @Autowired
    private  UserRepository userRepository;

    @Autowired
    private  ProjectMapper mapper;



    public ProjectResponseDto createProject(Long ownerId, ProjectRequestDto request) {

        ProjectEntity project = mapper.toEntity(request);
        project.setOwner(userRepository.getReferenceById(ownerId));
        ProjectEntity savedProject = repository.save(project);
        return mapper.toResponse(savedProject);
    }


    public PageResponseDto<ProjectResponseDto> getProjects(
            Long ownerId, String search, ProjectStatus status, Pageable pageable) {

        requireSortableProperties(pageable.getSort());
        return PageResponseDto.from(
                repository.searchAndFilter(ownerId, search, status, pageable).map(mapper::toResponse));
    }


    public ProjectResponseDto getProjectById(Long ownerId, Long id) {
        ProjectEntity project = findProject(ownerId, id);


        return mapper.toResponse(project);

    }


    public ProjectResponseDto updateProject(Long ownerId, Long id, ProjectRequestDto request) {
        ProjectEntity project = findProject(ownerId, id);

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



    public ProjectResponseDto archiveProject(Long ownerId, Long id) {
        ProjectEntity project = findProject(ownerId, id);


        if (project.getStatus() == ProjectStatus.ARCHIVED) {
            return  mapper.toResponse(project);
        }


        project.setStatus(ProjectStatus.ARCHIVED);
        ProjectEntity archiveProject = repository.save(project);
        return mapper.toResponse(archiveProject);

    }




    public void deleteProject(Long ownerId, Long id) {
        ProjectEntity project = findProject(ownerId, id);

        repository.delete(project);
    }




    public ProjectResponseDto duplicateProject(Long ownerId, Long id) {
        ProjectEntity original = findProject(ownerId, id);


        ProjectEntity copy = new ProjectEntity();
        copy.setOwner(original.getOwner());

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




    public  ProjectResponseDto changeProjectStatus(Long ownerId, Long id, ProjectStatus status) {

        ProjectEntity project = findProject(ownerId, id);


        project.setStatus(status);

        ProjectEntity savedproject = repository.save(project);
        return mapper.toResponse(savedproject);
    }

    private ProjectEntity findProject(Long ownerId, Long id) {
        return repository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ApiException(ErrorCode.PROJECT_NOT_FOUND));
    }

    private static void requireSortableProperties(Sort sort) {
        boolean unsupported = sort.stream()
                .anyMatch(order -> !SORTABLE_PROPERTIES.contains(order.getProperty()));
        if (unsupported) {
            throw new ApiException(ErrorCode.INVALID_SORT_PROPERTY);
        }
    }
}
