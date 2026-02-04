FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy pre-built JAR (build locally with: ./gradlew bootJar)
COPY build/libs/*.jar app.jar

EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]
