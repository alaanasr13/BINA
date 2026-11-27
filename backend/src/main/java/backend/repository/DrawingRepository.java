package backend.repository;

import backend.entity.DrawingEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DrawingRepository extends JpaRepository<DrawingEntity , Long> {

    List<DrawingEntity> findAllByProjectId(Long projectId);
}
