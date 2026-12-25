package com.example.cubegame.api.dto;

/**
 * One cube's starting state. {@code half} is half the cube's edge length in pixels,
 * {@code color} indexes the frontend's colour ramps.
 */
public record CubePlacement(int id, double x, double y, double half, int color, double buildDelaySeconds) {
}
