package com.example.cubegame.api.dto;

/** One selectable game mode and its rules. */
public record ModeSettings(String id, String label, int maxCubes, boolean destructive) {
}
