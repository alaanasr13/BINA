package backend.projects.repository;

import backend.projects.entity.ProjectEntity;
import backend.projects.entity.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository
        extends JpaRepository<ProjectEntity, Long> {

    @Query("""
            SELECT p FROM ProjectEntity p
            WHERE (
                :search IS NULL
                OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(p.city) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(p.client) LIKE LOWER(CONCAT('%', :search, '%'))
            )
            AND (
                :status IS NULL
                OR p.status = :status
            )
            ORDER BY p.createdAt DESC
            """)
    List<ProjectEntity> searchAndFilter(
            @Param("search") String search,
            @Param("status") ProjectStatus status
    );
}