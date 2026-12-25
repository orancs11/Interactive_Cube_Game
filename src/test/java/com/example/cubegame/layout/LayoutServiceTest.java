package com.example.cubegame.layout;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cubegame.api.dto.CubePlacement;
import com.example.cubegame.api.dto.LayoutResponse;
import com.example.cubegame.config.GameProperties;
import com.example.cubegame.mode.GameMode;
import java.util.List;
import org.junit.jupiter.api.Test;

class LayoutServiceTest {

    private static final double W = 1280;
    private static final double H = 800;

    private final GameProperties properties = new GameProperties(12, 6,
            new GameProperties.Layout(1.5, 0.17, 0.12, 0.28, 0.01, 0.55, 4),
            new GameProperties.Build(10, 6, 0.3),
            new GameProperties.Physics(0.25, 0.55, 3.2, 1500, 0.2, 40, 700, 0.12, 0.5, 0.6, 1.4, 0.95));
    private final LayoutService service = new LayoutService(properties);

    @Test
    void singleCubeSitsInTheCentreAndBuildsSlowly() {
        LayoutResponse layout = service.createLayout(1, GameMode.COLLISION, W, H);

        assertThat(layout.cubes()).hasSize(1);
        CubePlacement cube = layout.cubes().get(0);
        assertThat(cube.x()).isEqualTo(W / 2);
        assertThat(cube.y()).isEqualTo(H / 2);
        assertThat(cube.half()).isEqualTo(H * 0.17);
        assertThat(layout.buildSeconds()).isEqualTo(10);
    }

    @Test
    void twoCubesSitAtTheEndsOfAHorizontalLineThroughTheCentre() {
        List<CubePlacement> cubes = service.createLayout(2, GameMode.COLLISION, W, H).cubes();

        assertThat(cubes.get(0).y()).isCloseTo(H / 2, org.assertj.core.data.Offset.offset(1e-6));
        assertThat(cubes.get(1).y()).isCloseTo(H / 2, org.assertj.core.data.Offset.offset(1e-6));
        assertThat((cubes.get(0).x() + cubes.get(1).x()) / 2).isCloseTo(W / 2, org.assertj.core.data.Offset.offset(1e-6));
        assertThat(cubes.get(0).x()).isNotEqualTo(cubes.get(1).x());
    }

    @Test
    void fourCubesFormAnAxisAlignedSquare() {
        List<CubePlacement> cubes = service.createLayout(4, GameMode.COLLISION, W, H).cubes();

        assertThat(cubes.stream().map(c -> Math.round(c.x())).distinct()).hasSize(2);
        assertThat(cubes.stream().map(c -> Math.round(c.y())).distinct()).hasSize(2);
    }

    @Test
    void cubesNeverOverlapAndStayInsideTheField() {
        double factor = properties.layout().collisionRadiusFactor();
        for (int n = 1; n <= properties.maxCubes(); n++) {
            List<CubePlacement> cubes = service.createLayout(n, GameMode.COLLISION, W, H).cubes();
            for (CubePlacement a : cubes) {
                double r = a.half() * factor;
                assertThat(a.x()).as("n=%d x", n).isBetween(r, W - r);
                assertThat(a.y()).as("n=%d y", n).isBetween(r, H - r);
                for (CubePlacement b : cubes) {
                    if (a.id() < b.id()) {
                        double distance = Math.hypot(a.x() - b.x(), a.y() - b.y());
                        assertThat(distance).as("n=%d cubes %d/%d", n, a.id(), b.id()).isGreaterThanOrEqualTo(2 * r);
                    }
                }
            }
        }
    }

    @Test
    void colorsCycleAndBuildStartsAreStaggered() {
        List<CubePlacement> cubes = service.createLayout(6, GameMode.COLLISION, W, H).cubes();

        assertThat(cubes.stream().map(CubePlacement::color)).containsExactly(0, 1, 2, 3, 0, 1);
        assertThat(cubes.get(3).buildDelaySeconds()).isEqualTo(0.9, org.assertj.core.data.Offset.offset(1e-9));
    }

    @Test
    void rejectsCountsOutsideTheAllowedRange() {
        assertThatThrownBy(() -> service.createLayout(0, GameMode.COLLISION, W, H))
                .isInstanceOf(InvalidLayoutException.class).hasMessageContaining("between 1 and 12");
        assertThatThrownBy(() -> service.createLayout(13, GameMode.COLLISION, W, H))
                .isInstanceOf(InvalidLayoutException.class);
    }

    @Test
    void safeModeAllowsAtMostSixCubes() {
        assertThat(service.createLayout(6, GameMode.SAFE, W, H).cubes()).hasSize(6);
        assertThat(service.createLayout(6, GameMode.SAFE, W, H).mode()).isEqualTo(GameMode.SAFE);
        assertThatThrownBy(() -> service.createLayout(7, GameMode.SAFE, W, H))
                .isInstanceOf(InvalidLayoutException.class)
                .hasMessage("count must be between 1 and 6 in safe mode");
        // the same count is fine in collision mode
        assertThat(service.createLayout(7, GameMode.COLLISION, W, H).cubes()).hasSize(7);
    }
}
