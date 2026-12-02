package backend.controller;

import backend.dto.CarbonFactorResponseDto;
import backend.dto.MaterialDetailResponseDto;
import backend.dto.MaterialPriceResponseDto;
import backend.dto.MaterialResponseDto;
import backend.dto.PageResponseDto;
import backend.entity.MaterialCategory;
import backend.service.MaterialService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping
    public PageResponseDto<MaterialResponseDto> getMaterials(
            @RequestParam(required = false) MaterialCategory category,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return materialService.getMaterials(category, search, pageable);
    }

    @GetMapping("/{id}")
    public MaterialDetailResponseDto getMaterial(@PathVariable("id") Long id) {
        return materialService.getMaterial(id);
    }

    @GetMapping("/{id}/prices")
    public List<MaterialPriceResponseDto> getPrices(@PathVariable("id") Long id) {
        return materialService.getPrices(id);
    }

    @GetMapping("/{id}/carbon-factors")
    public List<CarbonFactorResponseDto> getCarbonFactors(@PathVariable("id") Long id) {
        return materialService.getCarbonFactors(id);
    }

    @GetMapping("/{id}/alternatives")
    public List<MaterialResponseDto> getAlternatives(@PathVariable("id") Long id) {
        return materialService.getAlternatives(id);
    }
}
