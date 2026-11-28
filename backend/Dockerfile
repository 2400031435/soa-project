# =====================================================================
# Multi-Stage Cloud Dockerfile for SmartBinX Spring Boot Microservices
# Rubric #4: Cloud Deployment and Infrastructure
# =====================================================================
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080 8081 8082 8083 8084 8085 8761
ENTRYPOINT ["java", "-jar", "app.jar"]
