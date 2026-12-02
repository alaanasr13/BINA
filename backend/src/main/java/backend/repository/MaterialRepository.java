package backend.repository;

import backend.entity.MaterialCategory;
import backend.entity.MaterialEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MaterialRepository extends JpaRepository<MaterialEntity, Long> {

    Optional<MaterialEntity> findByCode(String code);

    @Query("""
            SELECT m FROM MaterialEntity m
            WHERE m.active = TRUE
            AND (:category IS NULL OR m.category = :category)
            AND (
                :search IS NULL
                OR LOWER(m.name) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(m.code) LIKE LOWER(CONCAT('%', :search, '%'))
            )
            """)
    Page<MaterialEntity> search(
            @Param("category") MaterialCategory category,
            @Param("search") String search,
            Pageable pageable
    );
}
