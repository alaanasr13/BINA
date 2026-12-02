package backend.repository;

import backend.entity.CarbonFactorEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CarbonFactorRepository extends JpaRepository<CarbonFactorEntity, Long> {

    List<CarbonFactorEntity> findByMaterialIdOrderByEffectiveFromDesc(Long materialId);

    Optional<CarbonFactorEntity> findFirstByMaterialIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(
            Long materialId,
            LocalDate date
    );
}
