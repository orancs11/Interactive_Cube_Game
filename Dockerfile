# Build recipe for hosting. You never need to run this yourself: the host (Render, Fly.io, ...) builds it from GitHub.
# Three stages: build the React app, build the Java jar, then run the jar in a small image.

# ---- 1. React frontend -> static files
FROM docker.io/library/node:22-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# vite.config.js writes the result to ../src/main/resources/static
RUN npm run build

# ---- 2. Spring Boot jar (with the frontend bundled inside)
FROM docker.io/library/maven:3-eclipse-temurin-21 AS backend
WORKDIR /app
COPY pom.xml ./
COPY src ./src
COPY --from=frontend /app/src/main/resources/static ./src/main/resources/static
# the frontend is already built, so skip the npm step inside Maven
RUN mvn -B -q -DskipFrontend=true -DskipTests package

# ---- 3. Small runtime image
FROM docker.io/library/eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
COPY --from=backend /app/target/*.jar app.jar
USER app
# keep memory low so it fits a 512 MB free instance
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
