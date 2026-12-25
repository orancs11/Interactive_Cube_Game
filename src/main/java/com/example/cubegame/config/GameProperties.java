package com.example.cubegame.config;

import com.example.cubegame.mode.GameMode;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Every tunable game rule lives here (override any of them in application.properties
 * under the {@code cubegame.*} prefix). The backend owns the rules; the frontend only
 * renders and simulates with the values it is given.
 */
@ConfigurationProperties(prefix = "cubegame")
public record GameProperties(
        @DefaultValue("12") int maxCubes,
        @DefaultValue("6") int safeModeMaxCubes,
        @DefaultValue Layout layout,
        @DefaultValue Build build,
        @DefaultValue Physics physics) {

    /** How cubes are sized and placed. Sizes are fractions of the shorter screen side. */
    public record Layout(
            @DefaultValue("1.5") double collisionRadiusFactor,
            @DefaultValue("0.17") double singleCubeSize,
            @DefaultValue("0.12") double multiCubeMaxSize,
            @DefaultValue("0.28") double ringBaseRadius,
            @DefaultValue("0.01") double ringRadiusPerCube,
            @DefaultValue("0.55") double spacingFactor,
            @DefaultValue("4") int colorCount) {
    }

    /** How long the build-up animation takes. */
    public record Build(
            @DefaultValue("10") double singleCubeSeconds,
            @DefaultValue("6") double multiCubeSeconds,
            @DefaultValue("0.3") double staggerSeconds) {
    }

    /** Motion and collision tuning. Speeds are pixels per second. */
    public record Physics(
            @DefaultValue("0.25") double drag,
            @DefaultValue("0.55") double restitution,
            @DefaultValue("3.2") double pushStrength,
            @DefaultValue("1500") double maxSpeed,
            @DefaultValue("0.2") double collisionCooldownSeconds,
            @DefaultValue("40") double minImpactSpeed,
            @DefaultValue("700") double impactRange,
            @DefaultValue("0.12") double destroyBelowFraction,
            @DefaultValue("0.5") double pushSpread,
            @DefaultValue("0.6") double pushResponseMin,
            @DefaultValue("1.4") double pushResponseMax,
            @DefaultValue("0.95") double safeRestitution) {
    }

    /** Most cubes allowed in the given mode (safe mode is deliberately smaller). */
    public int maxCubesFor(GameMode mode) {
        return mode == GameMode.SAFE ? safeModeMaxCubes : maxCubes;
    }
}
