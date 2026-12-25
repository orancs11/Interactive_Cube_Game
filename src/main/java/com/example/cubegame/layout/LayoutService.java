package com.example.cubegame.layout;

import com.example.cubegame.api.dto.CubePlacement;
import com.example.cubegame.api.dto.LayoutResponse;
import com.example.cubegame.config.GameProperties;
import com.example.cubegame.mode.GameMode;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

/** Decides how big the cubes are and where they start. */
@Service
public class LayoutService {

    private final GameProperties properties;

    public LayoutService(GameProperties properties) {
        this.properties = properties;
    }

    public LayoutResponse createLayout(int count, GameMode mode, double width, double height) {
        validateCount(count, mode);
        GameProperties.Layout rules = properties.layout();

        double shorterSide = Math.min(width, height);
        double ringRadius = count == 1 ? 0 : ringRadius(count, shorterSide);
        double half = cubeHalfSize(count, shorterSide, ringRadius);
        double collisionRadius = half * rules.collisionRadiusFactor();

        List<Point> centres = PolygonLayout.corners(count, width / 2, height / 2, ringRadius);
        List<CubePlacement> cubes = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            Point centre = centres.get(i);
            cubes.add(new CubePlacement(
                    i,
                    keepInside(centre.x(), collisionRadius, width),
                    keepInside(centre.y(), collisionRadius, height),
                    half,
                    i % Math.max(1, rules.colorCount()),
                    i * properties.build().staggerSeconds()));
        }
        return new LayoutResponse(mode, cubes, buildSeconds(count));
    }

    private void validateCount(int count, GameMode mode) {
        int max = properties.maxCubesFor(mode);
        if (count < 1 || count > max) {
            throw new InvalidLayoutException("count must be between 1 and " + max
                    + (mode == GameMode.SAFE ? " in safe mode" : ""));
        }
    }

    private double ringRadius(int count, double shorterSide) {
        GameProperties.Layout rules = properties.layout();
        int crowd = Math.min(count, properties.maxCubes());
        return shorterSide * (rules.ringBaseRadius() + rules.ringRadiusPerCube() * crowd);
    }

    private double cubeHalfSize(int count, double shorterSide, double ringRadius) {
        GameProperties.Layout rules = properties.layout();
        if (count == 1) {
            return shorterSide * rules.singleCubeSize();
        }
        double roomBetweenNeighbours = ringRadius * Math.sin(Math.PI / count) * rules.spacingFactor();
        return Math.min(shorterSide * rules.multiCubeMaxSize(), roomBetweenNeighbours);
    }

    private double buildSeconds(int count) {
        GameProperties.Build build = properties.build();
        return count == 1 ? build.singleCubeSeconds() : build.multiCubeSeconds();
    }

    private static double keepInside(double value, double margin, double length) {
        double max = Math.max(margin, length - margin);
        return Math.min(Math.max(value, margin), max);
    }
}
