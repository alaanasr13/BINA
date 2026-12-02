package backend.repository;

import backend.entity.DrawingEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DrawingRepository extends JpaRepository<DrawingEntity, Long> {

    Optional<DrawingEntity> findByIdAndProjectOwnerId(Long id, Long ownerId);

    Page<DrawingEntity> findByProjectId(Long projectId, Pageable pageable);

    @Query("SELECT d.storageKey FROM DrawingEntity d WHERE d.project.id = :projectId")
    List<String> findStorageKeysByProjectId(@Param("projectId") Long projectId);
}
