package backend.controller;

import backend.dto.TileTypeResponseDto;
import backend.service.TileTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/tile-types")
@RequiredArgsConstructor
public class TileTypeController {

    private final TileTypeService tileTypeService;

    @GetMapping
    public List<TileTypeResponseDto> getTileTypes() {
        return tileTypeService.getTileTypes();
    }
}
