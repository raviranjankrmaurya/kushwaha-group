# Multi-stage build: Maven with JDK 21, then a slim JRE runtime as a non-root user.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S kushwaha && adduser -S -G kushwaha -u 10001 kushwaha
WORKDIR /app
COPY --from=build /build/target/*.jar /app/app.jar
RUN apk add --no-cache curl
USER 10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD curl -fsS http://localhost:8080/actuator/health/liveness || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
