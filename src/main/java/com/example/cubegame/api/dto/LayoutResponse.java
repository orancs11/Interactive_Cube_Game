package com.example.cubegame.api.dto;

import com.example.cubegame.mode.GameMode;
import java.util.List;

public record LayoutResponse(GameMode mode, List<CubePlacement> cubes, double buildSeconds) {
}
