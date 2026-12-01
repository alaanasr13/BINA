package backend.repository;

import backend.entity.MaterialCategory;
import backend.entity.MaterialEntity;
import backend.entity.TileTypeEntity;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Testcontainers
@Transactional
class ReferenceDataSeedTest {

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private MaterialPriceRepository priceRepository;

    @Autowired
    private CarbonFactorRepository carbonFactorRepository;

    @Autowired
    private ConstructionRuleRepository ruleRepository;

    @Autowired
    private TileTypeRepository tileTypeRepository;

    @Test
    void everyActiveMaterialHasCurrentPriceAndCarbonFactor() {
        LocalDate today = LocalDate.now();

        assertThat(activeMaterials()).allSatisfy(material -> {
            assertThat(priceRepository
                    .findFirstByMaterialIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(material.getId(), today))
                    .as("current price of %s", material.getCode())
                    .isPresent();
            assertThat(carbonFactorRepository
                    .findFirstByMaterialIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(material.getId(), today))
                    .as("current carbon factor of %s", material.getCode())
                    .isPresent();
        });
    }

    @Test
    void pricesAndCarbonFactorsUseTheMaterialUnit() {
        assertThat(priceRepository.findAll()).allSatisfy(price ->
                assertThat(price.getUnit())
                        .as("price unit of %s", price.getMaterial().getCode())
                        .isEqualTo(price.getMaterial().getUnit()));
        assertThat(carbonFactorRepository.findAll()).allSatisfy(factor ->
                assertThat(factor.getUnit())
                        .as("carbon factor unit of %s", factor.getMaterial().getCode())
                        .isEqualTo(factor.getMaterial().getUnit()));
    }

    @Test
    void alternativesShareTheMaterialUnit() {
        assertThat(materialRepository.findAll()).allSatisfy(material ->
                assertThat(material.getAlternatives()).allSatisfy(alternative ->
                        assertThat(alternative.getUnit())
                                .as("%s -> %s", material.getCode(), alternative.getCode())
                                .isEqualTo(material.getUnit())));
    }

    @Test
    void tileTypesReferenceTileMaterials() {
        assertThat(tileTypeRepository.findAllWithMaterial())
                .extracting(TileTypeEntity::getMaterial)
                .extracting(MaterialEntity::getCategory)
                .containsOnly(MaterialCategory.TILE);
    }

    @Test
    void everyConstructionRuleUsesAnActiveMaterial() {
        assertThat(ruleRepository.search(null, null))
                .isNotEmpty()
                .allSatisfy(rule -> assertThat(rule.getMaterial().isActive())
                        .as("material of rule %s", rule.getClassification())
                        .isTrue());
    }

    private List<MaterialEntity> activeMaterials() {
        return materialRepository.findAll().stream()
                .filter(MaterialEntity::isActive)
                .toList();
    }
}
