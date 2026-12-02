package backend.service;

import backend.dto.TileTypeResponseDto;
import backend.mapper.TileTypeMapper;
import backend.repository.TileTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TileTypeService {

    private final TileTypeRepository repository;
    private final TileTypeMapper mapper;

    public List<TileTypeResponseDto> getTileTypes() {
        return repository.findAllWithMaterial().stream()
                .map(mapper::toResponse)
                .toList();
    }
}
