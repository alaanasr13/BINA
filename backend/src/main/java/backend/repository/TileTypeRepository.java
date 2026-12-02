package backend.repository;

import backend.entity.TileTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TileTypeRepository extends JpaRepository<TileTypeEntity, Long> {

    @Query("""
            SELECT t FROM TileTypeEntity t
            JOIN FETCH t.material
            ORDER BY t.lengthMm, t.widthMm, t.id
            """)
    List<TileTypeEntity> findAllWithMaterial();
}
