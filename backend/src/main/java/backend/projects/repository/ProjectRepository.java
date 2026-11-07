package backend.projects.repository;

import backend.projects.entity.ProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository
        extends JpaRepository<ProjectEntity, Long> {
}