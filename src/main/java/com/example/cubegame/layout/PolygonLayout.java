package com.example.cubegame.layout;

import java.util.ArrayList;
import java.util.List;

/**
 * Puts N points on the corners of a regular polygon around a centre:
 * 1 = the centre, 2 = ends of a horizontal line, 3 = triangle, 4 = axis-aligned square, and so on.
 */
final class PolygonLayout {

    private PolygonLayout() {
    }

    static List<Point> corners(int count, double centreX, double centreY, double radius) {
        List<Point> points = new ArrayList<>(count);
        if (count == 1) {
            points.add(new Point(centreX, centreY));
            return points;
        }
        double offset = startAngle(count);
        for (int i = 0; i < count; i++) {
            double angle = offset + 2 * Math.PI * i / count;
            points.add(new Point(centreX + Math.cos(angle) * radius, centreY + Math.sin(angle) * radius));
        }
        return points;
    }

    /** Odd polygons point upwards; even ones sit flat; a pair lies on a horizontal line. */
    private static double startAngle(int count) {
        if (count == 2) {
            return 0;
        }
        return count % 2 == 1 ? -Math.PI / 2 : Math.PI / count;
    }
}
