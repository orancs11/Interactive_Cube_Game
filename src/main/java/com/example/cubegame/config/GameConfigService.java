package com.example.cubegame.config;

import com.example.cubegame.api.dto.GameConfigResponse;
import com.example.cubegame.api.dto.ModeSettings;
import com.example.cubegame.api.dto.PhysicsSettings;
import com.example.cubegame.mode.GameMode;
import java.util.Arrays;
import java.util.List;
import org.springframework.stereotype.Service;

/** Turns the typed properties into the payload sent to the frontend. */
@Service
public class GameConfigService {

    private final GameProperties properties;

    public GameConfigService(GameProperties properties) {
        this.properties = properties;
    }

    public GameConfigResponse currentConfig() {
        GameProperties.Physics p = properties.physics();
        List<ModeSettings> modes = Arrays.stream(GameMode.values())
                .map(m -> new ModeSettings(m.name(), m.label(), properties.maxCubesFor(m), m.destructive()))
                .toList();
        return new GameConfigResponse(
                modes,
                properties.layout().collisionRadiusFactor(),
                properties.layout().colorCount(),
                new PhysicsSettings(p.drag(), p.restitution(), p.pushStrength(), p.maxSpeed(),
                        p.collisionCooldownSeconds(), p.minImpactSpeed(), p.impactRange(), p.destroyBelowFraction(),
                        p.pushSpread(), p.pushResponseMin(), p.pushResponseMax(), p.safeRestitution()));
    }
}
