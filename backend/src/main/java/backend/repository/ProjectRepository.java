package backend.repository;

import backend.entity.ProjectEntity;
import backend.entity.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ProjectRepository
        extends JpaRepository<ProjectEntity, Long> {

    Optional<ProjectEntity> findByIdAndOwnerId(Long id, Long ownerId);

    @Query("""
            SELECT p FROM ProjectEntity p
            WHERE p.owner.id = :ownerId
            AND (
                :search IS NULL
                OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(p.city) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(p.client) LIKE LOWER(CONCAT('%', :search, '%'))
            )
            AND (
                :status IS NULL
                OR p.status = :status
            )
            """)
    Page<ProjectEntity> searchAndFilter(
            @Param("ownerId") Long ownerId,
            @Param("search") String search,
            @Param("status") ProjectStatus status,
            Pageable pageable
    );
}
