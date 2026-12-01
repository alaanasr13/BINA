package backend.controller;

import backend.dto.ConstructionRuleResponseDto;
import backend.entity.ElementType;
import backend.service.ConstructionRuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/construction-rules")
@RequiredArgsConstructor
public class ConstructionRuleController {

    private final ConstructionRuleService constructionRuleService;

    @GetMapping
    public List<ConstructionRuleResponseDto> getRules(
            @RequestParam(required = false) ElementType elementType,
            @RequestParam(required = false) String classification
    ) {
        return constructionRuleService.getRules(elementType, classification);
    }
}
