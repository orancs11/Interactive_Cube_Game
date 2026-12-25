package com.example.cubegame.mode;

/**
 * How cubes treat each other.
 * COLLISION: hits dent, break and can consume cubes. SAFE: cubes simply bounce, nothing is ever damaged.
 */
public enum GameMode {
    COLLISION("Collision", true),
    SAFE("Safe", false);

    private final String label;
    private final boolean destructive;

    GameMode(String label, boolean destructive) {
        this.label = label;
        this.destructive = destructive;
    }

    public String label() {
        return label;
    }

    /** True if collisions between cubes may damage them. */
    public boolean destructive() {
        return destructive;
    }
}
