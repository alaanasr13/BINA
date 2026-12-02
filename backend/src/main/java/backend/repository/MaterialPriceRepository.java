package backend.repository;

import backend.entity.MaterialPriceEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MaterialPriceRepository extends JpaRepository<MaterialPriceEntity, Long> {

    List<MaterialPriceEntity> findByMaterialIdOrderByEffectiveFromDesc(Long materialId);

    Optional<MaterialPriceEntity> findFirstByMaterialIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(
            Long materialId,
            LocalDate date
    );
}
