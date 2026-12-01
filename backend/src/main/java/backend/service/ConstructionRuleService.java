package backend.service;

import backend.dto.ConstructionRuleResponseDto;
import backend.entity.ElementType;
import backend.mapper.ConstructionRuleMapper;
import backend.repository.ConstructionRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ConstructionRuleService {

    private final ConstructionRuleRepository repository;
    private final ConstructionRuleMapper mapper;

    public List<ConstructionRuleResponseDto> getRules(ElementType elementType, String classification) {
        return repository.search(elementType, classification).stream()
                .map(mapper::toResponse)
                .toList();
    }
}
