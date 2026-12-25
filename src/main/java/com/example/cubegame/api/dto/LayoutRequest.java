package com.example.cubegame.api.dto;

import com.example.cubegame.mode.GameMode;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;

/**
 * Asks the backend where to put {@code count} cubes on a playfield of the given size (pixels).
 * {@code mode} is optional and defaults to COLLISION.
 */
public record LayoutRequest(
        @Min(value = 1, message = "count must be at least 1") int count,
        GameMode mode,
        @Positive(message = "width must be positive") @DecimalMax(value = "20000", message = "width is too large") double width,
        @Positive(message = "height must be positive") @DecimalMax(value = "20000", message = "height is too large") double height) {

    public LayoutRequest {
        if (mode == null) {
            mode = GameMode.COLLISION;
        }
    }
}
