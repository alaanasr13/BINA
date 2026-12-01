package backend.repository;

import backend.entity.ConstructionRuleEntity;
import backend.entity.ElementType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ConstructionRuleRepository extends JpaRepository<ConstructionRuleEntity, Long> {

    @Query("""
            SELECT r FROM ConstructionRuleEntity r
            JOIN FETCH r.material
            WHERE (:elementType IS NULL OR r.elementType = :elementType)
            AND (:classification IS NULL OR r.classification = :classification)
            ORDER BY r.elementType, r.classification, r.id
            """)
    List<ConstructionRuleEntity> search(
            @Param("elementType") ElementType elementType,
            @Param("classification") String classification
    );
}
