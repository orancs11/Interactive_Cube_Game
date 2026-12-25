package com.example.cubegame.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.cubegame.config.GameConfigService;
import com.example.cubegame.config.GameProperties;
import com.example.cubegame.layout.LayoutService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class GameControllerTest {

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        GameProperties properties = new GameProperties(12, 6,
                new GameProperties.Layout(1.5, 0.17, 0.12, 0.28, 0.01, 0.55, 4),
                new GameProperties.Build(10, 6, 0.3),
                new GameProperties.Physics(0.25, 0.55, 3.2, 1500, 0.2, 40, 700, 0.12, 0.5, 0.6, 1.4, 0.95));
        GameController controller = new GameController(new GameConfigService(properties), new LayoutService(properties));
        mvc = MockMvcBuilders.standaloneSetup(controller).setControllerAdvice(new ApiExceptionHandler()).build();
    }

    @Test
    void configExposesLimitsAndPhysics() throws Exception {
        mvc.perform(get("/api/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modes.length()").value(2))
                .andExpect(jsonPath("$.modes[0].id").value("COLLISION"))
                .andExpect(jsonPath("$.modes[0].maxCubes").value(12))
                .andExpect(jsonPath("$.modes[0].destructive").value(true))
                .andExpect(jsonPath("$.modes[1].id").value("SAFE"))
                .andExpect(jsonPath("$.modes[1].maxCubes").value(6))
                .andExpect(jsonPath("$.modes[1].destructive").value(false))
                .andExpect(jsonPath("$.physics.pushStrength").value(3.2));
    }

    @Test
    void layoutReturnsOnePlacementPerCube() throws Exception {
        mvc.perform(post("/api/layout").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"count\":3,\"width\":1280,\"height\":800}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cubes.length()").value(3))
                .andExpect(jsonPath("$.buildSeconds").value(6.0));
    }

    @Test
    void tooManyCubesIsABadRequestWithAReadableMessage() throws Exception {
        mvc.perform(post("/api/layout").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"count\":99,\"width\":1280,\"height\":800}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("count must be between 1 and 12"));
    }

    @Test
    void invalidFieldsAreABadRequest() throws Exception {
        mvc.perform(post("/api/layout").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"count\":2,\"width\":-5,\"height\":800}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("width must be positive"));
    }

    @Test
    void safeModeRejectsMoreThanSixCubes() throws Exception {
        mvc.perform(post("/api/layout").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"count\":7,\"mode\":\"SAFE\",\"width\":1280,\"height\":800}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("count must be between 1 and 6 in safe mode"));
        mvc.perform(post("/api/layout").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"count\":6,\"mode\":\"SAFE\",\"width\":1280,\"height\":800}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("SAFE"));
    }
}
