FROM openjdk:21
ARG JAR_FILE=target/*.jar
COPY ${JAR_FILE} jobify.jar
ENTRYPOINT ["java", "-jar", "jobify.jar"]
EXPOSE 8080