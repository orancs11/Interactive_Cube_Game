# Cube Game

A just-for-fun interactive site: spinning cubes made entirely of special characters (`- . , : ? $ # % & @` and friends) that you can fling around and watch smash into each other.

It started as an experiment: a playful way to test how well an AI coding assistant ([Claude Code](https://claude.com/claude-code)) can take a loose idea and turn it into something real, and to have fun doing it. There's no deeper purpose than that.

## Play it

**https://cube-game-jh0e.onrender.com**

It runs on a free host that sleeps when nobody is around, so the first visit after a quiet spell can take up to a minute to wake up. The page says "CONNECTING TO GAME SERVER..." while it does.

## What it does

- A robotic voice welcomes you, then asks how many cubes you want.
- Pick a mode:
  - **Collision** (up to 12 cubes): cubes dent, break apart and can be consumed when they hit each other, with debris spiralling in like a black hole.
  - **Safe** (up to 6 cubes): cubes just bounce off each other. Nothing ever breaks.
- Watch your cubes build themselves, edge by edge, then spin around their own centres with ever-changing characters.
- Click, hold and drag anywhere to push them. Let go and they fly off on their own, bouncing off the borders and each other.

Keys: `R` restart, `M` mute the voice.

## Run it

You need Java 21+, Maven and Node.js.

```
mvn spring-boot:run
```

Then open http://localhost:8080. (Your browser only allows sound after you click or press a key, so the welcome starts after your first interaction.)

## Under the hood

Spring Boot (Java) serves the game and decides the rules (cube limits per mode, layout). The browser side is React plus a small plain-JavaScript engine that draws everything on a canvas using characters.

```
mvn test                  # Java tests (also builds the frontend)
cd frontend && npm test   # engine tests
```

Settings such as cube limits and physics tuning live under `cubegame.*` in `src/main/resources/application.properties`.
