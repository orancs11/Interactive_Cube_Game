package com.example.cubegame.layout;

/** Thrown when a layout cannot be produced for the requested input. */
public class InvalidLayoutException extends RuntimeException {
    public InvalidLayoutException(String message) {
        super(message);
    }
}
