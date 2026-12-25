package com.example.cubegame.api;

import com.example.cubegame.api.dto.GameConfigResponse;
import com.example.cubegame.api.dto.LayoutRequest;
import com.example.cubegame.api.dto.LayoutResponse;
import com.example.cubegame.config.GameConfigService;
import com.example.cubegame.layout.LayoutService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class GameController {

    private final GameConfigService configService;
    private final LayoutService layoutService;

    public GameController(GameConfigService configService, LayoutService layoutService) {
        this.configService = configService;
        this.layoutService = layoutService;
    }

    @GetMapping("/config")
    public GameConfigResponse config() {
        return configService.currentConfig();
    }

    @PostMapping("/layout")
    public LayoutResponse layout(@Valid @RequestBody LayoutRequest request) {
        return layoutService.createLayout(request.count(), request.mode(), request.width(), request.height());
    }
}
