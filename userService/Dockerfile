FROM eclipse-temurin:21-jdk-alpine

WORKDIR /app

COPY target/userService-0.0.1.jar app.jar

EXPOSE 8090

CMD ["java", "-jar", "app.jar"]