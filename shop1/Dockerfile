FROM eclipse-temurin:21-jdk-alpine

WORKDIR /app

COPY target/shop1-0.0.1.jar app.jar

EXPOSE 8081

CMD ["java", "-jar", "app.jar"]