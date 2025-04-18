FROM eclipse-temurin:21-jdk-alpine

WORKDIR /app

COPY target/broker-0.0.1.jar app.jar

EXPOSE 8080

CMD ["java", "-jar", "app.jar"]