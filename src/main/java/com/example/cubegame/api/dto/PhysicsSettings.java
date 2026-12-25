package com.example.cubegame.api.dto;

public record PhysicsSettings(
        double drag,
        double restitution,
        double pushStrength,
        double maxSpeed,
        double collisionCooldownSeconds,
        double minImpactSpeed,
        double impactRange,
        double destroyBelowFraction,
        /** Max random angle (radians) a push is turned by, per cube and per drag movement. */
        double pushSpread,
        /** Each cube gets a fixed random "responsiveness" between these two, so some fly further than others. */
        double pushResponseMin,
        double pushResponseMax,
        /** Bounciness of cube-on-cube hits in safe mode (close to 1 = no energy lost). */
        double safeRestitution) {
}
