package backend.service;

import backend.dto.CarbonFactorResponseDto;
import backend.dto.MaterialDetailResponseDto;
import backend.dto.MaterialPriceResponseDto;
import backend.dto.MaterialResponseDto;
import backend.dto.PageResponseDto;
import backend.entity.CarbonFactorEntity;
import backend.entity.MaterialCategory;
import backend.entity.MaterialEntity;
import backend.entity.MaterialPriceEntity;
import backend.exception.ApiException;
import backend.exception.ErrorCode;
import backend.mapper.MaterialMapper;
import backend.repository.CarbonFactorRepository;
import backend.repository.MaterialPriceRepository;
import backend.repository.MaterialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MaterialService {

    private static final Set<String> SORTABLE_PROPERTIES = Set.of("name", "code", "category", "unit");

    private final MaterialRepository materialRepository;
    private final MaterialPriceRepository priceRepository;
    private final CarbonFactorRepository carbonFactorRepository;
    private final MaterialMapper mapper;
    private final Clock clock;

    public PageResponseDto<MaterialResponseDto> getMaterials(
            MaterialCategory category,
            String search,
            Pageable pageable
    ) {
        SortValidator.requireSortable(pageable.getSort(), SORTABLE_PROPERTIES);
        return PageResponseDto.from(materialRepository.search(category, search, pageable).map(mapper::toResponse));
    }

    public MaterialDetailResponseDto getMaterial(Long id) {
        MaterialDetailResponseDto response = mapper.toDetailResponse(findMaterial(id));
        LocalDate today = today();
        findCurrentPrice(id, today)
                .map(price -> currentPrice(mapper.toPriceResponse(price)))
                .ifPresent(response::setCurrentPrice);
        findCurrentCarbonFactor(id, today)
                .map(factor -> currentCarbonFactor(mapper.toCarbonFactorResponse(factor)))
                .ifPresent(response::setCurrentCarbonFactor);
        return response;
    }

    public List<MaterialPriceResponseDto> getPrices(Long id) {
        requireMaterialExists(id);
        Long currentId = findCurrentPrice(id, today()).map(MaterialPriceEntity::getId).orElse(null);
        return priceRepository.findByMaterialIdOrderByEffectiveFromDesc(id).stream()
                .map(price -> {
                    MaterialPriceResponseDto response = mapper.toPriceResponse(price);
                    response.setCurrent(price.getId().equals(currentId));
                    return response;
                })
                .toList();
    }

    public List<CarbonFactorResponseDto> getCarbonFactors(Long id) {
        requireMaterialExists(id);
        Long currentId = findCurrentCarbonFactor(id, today()).map(CarbonFactorEntity::getId).orElse(null);
        return carbonFactorRepository.findByMaterialIdOrderByEffectiveFromDesc(id).stream()
                .map(factor -> {
                    CarbonFactorResponseDto response = mapper.toCarbonFactorResponse(factor);
                    response.setCurrent(factor.getId().equals(currentId));
                    return response;
                })
                .toList();
    }

    public List<MaterialResponseDto> getAlternatives(Long id) {
        return findMaterial(id).getAlternatives().stream()
                .filter(MaterialEntity::isActive)
                .map(mapper::toResponse)
                .toList();
    }

    public Optional<MaterialPriceEntity> findCurrentPrice(Long materialId, LocalDate date) {
        return priceRepository.findFirstByMaterialIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(materialId, date);
    }

    public Optional<CarbonFactorEntity> findCurrentCarbonFactor(Long materialId, LocalDate date) {
        return carbonFactorRepository.findFirstByMaterialIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(materialId, date);
    }

    private MaterialEntity findMaterial(Long id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new ApiException(ErrorCode.MATERIAL_NOT_FOUND));
    }

    private void requireMaterialExists(Long id) {
        if (!materialRepository.existsById(id)) {
            throw new ApiException(ErrorCode.MATERIAL_NOT_FOUND);
        }
    }

    private LocalDate today() {
        return LocalDate.now(clock);
    }

    private static MaterialPriceResponseDto currentPrice(MaterialPriceResponseDto price) {
        price.setCurrent(true);
        return price;
    }

    private static CarbonFactorResponseDto currentCarbonFactor(CarbonFactorResponseDto factor) {
        factor.setCurrent(true);
        return factor;
    }
}
