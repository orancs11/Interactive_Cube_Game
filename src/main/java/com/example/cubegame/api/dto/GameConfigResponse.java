package com.example.cubegame.api.dto;

import java.util.List;

/** Everything the frontend needs to know before it can start a game. */
public record GameConfigResponse(
        List<ModeSettings> modes,
        double collisionRadiusFactor,
        int colorCount,
        PhysicsSettings physics) {
}
