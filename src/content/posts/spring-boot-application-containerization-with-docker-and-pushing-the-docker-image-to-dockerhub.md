---
title: "Spring Boot Application Containerization with Docker and Pushing the Docker Image to DockerHub"
date: 2021-06-25
updated: 2022-03-08
description: "Create Docker Image of a Java Web Application."
tags: ["Docker", "Spring Boot"]
image: "https://images.unsplash.com/photo-1601631547344-1b6948ea55c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDE2fHxsb2FkaW5nfGVufDB8fHx8MTY0Njc0NDgyMw&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Bernd Dittrich", "url": "https://unsplash.com/@hdbernd?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the creation of a [Docker](https://www.docker.com/) image from a [Spring Boot](https://spring.io/projects/spring-boot) based Java (Web Application) project.

#### Introduction

**Spring Boot** makes it easy to create stand-alone, production-grade Spring based Applications that you can "just run". It take an opinionated view of the Spring platform and third-party libraries so you can get started with minimum fuss. Most Spring Boot applications need minimal Spring configuration.

**Docker** is a set of platform as a service products that use OS-level virtualization to deliver software in packages called containers. Containers are isolated from one another and bundle their own software, libraries and configuration files; they can communicate with each other through well-defined channels.

#### Goals

1. Dependencies
2. Dockerfile
3. Build the jar file from the source code
4. Build the Docker image from the jar file
5. Run, Stop and Restart the Dockerized App\
   5.1 Application Logs
6. Push the Docker Image to DockerHub
7. Clean-up

#### Minimum Software Requirements

- Java
- [Maven](https://maven.apache.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Oracle VM VirtualBox](https://www.virtualbox.org/) or any other [hypervisor](https://en.wikipedia.org/wiki/Hypervisor)
- [Postman](https://www.postman.com/downloads/)
- [Lombok](https://projectlombok.org/)

##### Getting Started

#### Setup

Start your local Docker Instance if necessary.

![](/content/images/2022/03/1-1.PNG)

#### Sample Project

[Spring Boot Minimal Web App](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App) is the sample Spring Boot web application i've used to illustrate the creation and usage of the created docker image.

Navigate to <http://localhost:8080/> to discover the application URLs.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/pulls) on GitHub!*

#### Step 1 - Dependencies

A java project does not necessarily have any library dependency in order to create a docker image of that project.

However, in the plugins section of the **pom.xml** dependency management file there must be a plugin to package the project as an executable **jar**/**war** file.

```xml
<!-- Package as an executable jar/war. -->
<plugin>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-maven-plugin</artifactId>
</plugin>
```

In the same **pom.xml** file, add the following details as well.

```xml
<version>latest</version>
<packaging>jar</packaging>
```

#### Step 2 - Dockerfile

Create a file named **Dockerfile** in the root of your project with the following details.

```text
# Start with a base image containing Java runtime
FROM openjdk:8-jdk-alpine

# Add Maintainer Info
LABEL maintainer="example@domain.com"

# Add a volume pointing to /tmp
VOLUME /tmp

# Make port 8080 available to the world outside this container
EXPOSE 8080

# The application's jar file
ARG JAR_FILE=target/Spring-Boot-Minimal-Web-App-latest.jar

# Add the application's jar to the container
ADD ${JAR_FILE} Spring-Boot-Minimal-Web-App-latest.jar

# Run the jar file 
ENTRYPOINT ["java","-Djava.security.egd=file:/dev/./urandom","-jar","/Spring-Boot-Minimal-Web-App-latest.jar"]
```

*code*: [Dockerfile](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/blob/main/Dockerfile)

#### Step 3 - Build the jar file from the source code

From the command line, navigate to project directory where the **pom.xml** file is present.

**mvn clean**\
*Clean the project and remove the files from the previous build.*

![](/content/images/2022/03/1-clean.PNG)

**mvn validate**\
*Check if all the information necessary for the build (**.jar**) are available.*

![](/content/images/2022/03/2-validate.PNG)

**mvn package**\
*Runs all the tests and packages/builds the project to a **.jar** file.*

**mvn package -Dmaven.test.skip=true**\
*To skip the tests and package/build the project directly.*

The above mentioned **.jar** file is present inside the **/target** directory.

##### Docker

#### Step 4 - Build the Docker image from the jar file

**docker images**\
*Lists the already present container images.*

**docker build -t spring-boot-minimal-web-app .**\
*Builds the docker image of the project as per the specifications mentioned in the **Dockerfile** file.*

![](/content/images/2022/03/1-docker-build.PNG)

**docker images**\
*Check the docker image is generated from running the previous command.*

![](/content/images/2022/03/2-docker-image-list.PNG)

**docker inspect spring-boot-minimal-web-app**\
*Inspect an image.*

![](/content/images/2022/03/inspect.PNG)

#### Step 5 - Run, Stop and Restart the Dockerized App

**docker run -p 8080:8080 --name spring-boot-minimal-web-app spring-boot-minimal-web-app**\
*Run the newly created docker image.*

![](/content/images/2022/03/3-docker-run.PNG)

**docker ps**\
*List all the running containers.*

![](/content/images/2022/03/list-running-containers.PNG)

**docker top spring-boot-minimal-web-app**\
*Show running processes in a container.*

![](/content/images/2022/03/docker-top.PNG)

**docker stats spring-boot-minimal-web-app**\
*Show CPU and memory usage of the running container.*

![](/content/images/2022/03/docker-stats.PNG)

**docker stop spring-boot-minimal-web-app**\
*Stop the container of the image.*

![](/content/images/2022/03/6-stop-running-docker-container.PNG)

**docker ps -a**\
*List all the containers, including the ones that have finished executing.*

![](/content/images/2022/03/list-stopped-containers.PNG)

**docker restart spring-boot-minimal-web-app**\
*Restart the stopped container of the image.*

![](/content/images/2022/03/9-docker-container-restart.PNG)

##### Step 5.1 - Application Logs

**docker logs spring-boot-minimal-web-app**\
*Lists container logs.*

![](/content/images/2022/03/docker-logs.PNG)

**docker logs spring-boot-minimal-web-app --tail N**\
*Lists container logs. **--tail** flag will show the last **N** lines of logs.*

![](/content/images/2022/03/docker-logs-tail.PNG)

**docker logs spring-boot-minimal-web-app --since YYYY-MM-DD**\
*List container logs since a particular date.*

![](/content/images/2022/03/docker-logs-date.PNG)

#### Step 6 - Push the Docker Image to DockerHub

**docker login --username=YOUR\_DOCKERHUB\_USERNAME**\
*Login to Docker Hub from your machine.*

**docker tag spring-boot-minimal-web-app anantha/spring-boot-minimal-web-app:latest**\
*Re-tagging an existing local image to push to dockerhub.*

![](/content/images/2022/03/image-tagging.PNG)

**docker push anantha/spring-boot-minimal-web-app:latest**\
*Push this repository to the registry designated by its name or tag.*

![](/content/images/2022/03/docker-hub-push.PNG)

#### Step 7 - Clean-up

After cleaning up your machine of the said container and the image. To start over repeat the steps mentioned from the build section.

**docker rm spring-boot-minimal-web-app**\
*Remove the docker container.*

![](/content/images/2022/03/4-remove-docker-container.PNG)

**docker image rm spring-boot-minimal-web-app**\
*Remove the docker image.*

![](/content/images/2022/03/3-remove-docker-image.PNG)
