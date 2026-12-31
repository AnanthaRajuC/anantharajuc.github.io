---
title: "Creating a CI/CD Pipeline with Travis CI, GitHub and Docker Hub for Spring Boot based Web Application"
date: 2021-08-31
updated: 2024-06-22
description: "Spring Boot application docker image build using Travis CI and pushing the Docker image to Docker Hub when code is pushed from development machine to GitHub."
tags: ["CI/CD", "Docker", "Spring Boot"]
image: "https://images.unsplash.com/photo-1603351075188-e29f0562f976?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDI0fHxwaXBlbGluZXxlbnwwfHx8fDE2NDY3MDU3ODg&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "timea dombi", "url": "https://unsplash.com/@tinusphtography?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post provides a step-by-step guide on how to automate the process of building a Spring Boot application Docker image using Travis CI and pushing the Docker image to Docker Hub. This process is triggered whenever code is pushed from a development machine to GitHub.

### GitHub, Travis CI, and Docker Hub Overview

**GitHub** is a popular platform for Internet hosting, software development, and version control using Git. It offers distributed version control and source code management functionality, plus additional features to enhance collaboration and productivity.

**Travis CI** is a continuous integration service used to build and test software projects hosted on GitHub and Bitbucket. It automates the testing and deployment of your applications.

**Docker Hub** is a service provided by Docker for finding and sharing container images. It is the world’s largest repository of container images, containing content from various sources including community developers, open source projects, and independent software vendors.

### Goals

1. Developer pushes code to GitHub
2. A job is triggered in Travis CI
3. Travis CI builds Docker Image and pushes it to Docker Hub

![](/content/images/2022/03/continuous-delivery-with-travis-ci-architecture.png)

### Minimum Requirements

- Java
- Maven
- [GitHub account](https://github.com/) (FREE)
- [Travis CI account](https://www.travis-ci.com/) (FREE)
- [dockerhub account](https://hub.docker.com/) (FREE)

### Getting Started

[Spring Boot Minimal Web App](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App) is the sample Spring Boot web application i've used to illustrate Integration Testing.

Navigate to <http://localhost:8080/> to discover the application URLs.

In the **application.properties** file present in the **resources** folder, set the **`spring.profiles.active`** value to **application-h2db** since we will be running the tests before initiating the build process which is dependent on all the tests passing.

*Note*: **mvn package -Dmaven.test.skip=true** Command to build the project by skipping all tests.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/pulls) on GitHub!*

### **Step 1 - Add Dockerfile file to the project.**

Create a Dockerfile in the root of your project to define the Docker image for your application.

<script src="https://gist.github.com/AnanthaRajuC/cb8ff191f322dd8d2220a2f2cb870fbc.js"></script>
<noscript><a href="https://gist.github.com/AnanthaRajuC/cb8ff191f322dd8d2220a2f2cb870fbc">View the gist</a></noscript>

### **Step 2 - Add .travis.yml file to the project.**

Create a .travis.yml file to configure Travis CI for your project.

<script src="https://gist.github.com/AnanthaRajuC/1a3588a49b06b4623c793001913c557c.js"></script>
<noscript><a href="https://gist.github.com/AnanthaRajuC/1a3588a49b06b4623c793001913c557c">View the gist</a></noscript>

### **Step 3 - Generate Access Token from Docker Hub**

1. In the **Security** section of your Docker Hub account **Settings** page, click on the **New Access Token** button
2. Generate a new access token with **Read**, **Write**, **Delete** scope.
3. If you prefer using an existing access token, use it.

*Note* : This access token will be used as the value for the *DOCKER\_PASS* **Environment Variables** key.

*Reference* : <https://docs.docker.com/docker-hub/access-tokens/#create-an-access-token>

![](/content/images/2022/03/6-docker-hub-access-token.png)

### **Step 4 - Activate GitHub Repository in Travis CI**

1. Login to <https://app.travis-ci.com> and activate the repository of interest.

![](/content/images/2022/03/1-travis-ci-login.png)

2. Approve & Install Travis CI on the selected repository.

![](/content/images/2022/03/2-github-approve-install-travis-ci.png)

3. Confirm Travis CI installation by entering the GitHub account password.

![](/content/images/2022/03/3-confirm-access.png)

4. In Travis CI dashboard, under the **Repositories** tab click on the settings button associated with the repository.

![](/content/images/2022/03/4-repositories.png)

5. In the **Environment Variables** section of **Settings** tab of the selected repository, add Docker Hub user details.

*DOCKER\_USER* : *YOUR\_DOCKER\_HUB\_USERNAME*\
*DOCKER\_PASS* : *YOUR\_DOCKER\_HUB\_ACCESS\_TOKEN*

![](/content/images/2022/03/5-docker-hub-credentials.png)

### **Step 5 - Push Code to GitHub**

Now that we've configured the sample Spring Boot Application with necessary files (Dockerfile, .travis.yml) and the required services (Travis CI, Docker Hub) with necessary environment variables and access tokens, we can push the code changes from our local development machine to our remote GitHub repository.

```shell
git push origin main
```

### **Outcome: Travis CI**

We can now expect travis ci to run the tests, build the docker image of the application and push the same to dockerhub.

![](/content/images/2022/03/7-travis-ci-job-status.png)

### **Outcome: Docker Hub**

Finally, the lastest docker image of the application must be present in your docker hub registry.

![](/content/images/2022/03/8-docker-hub-image.PNG)

### Conclusion

By following this guide, you have successfully automated the process of building and deploying a Spring Boot application using Docker, Travis CI, and Docker Hub. This setup ensures that every time you push code to GitHub, Travis CI automatically builds the Docker image and pushes it to Docker Hub. This not only streamlines your development workflow but also ensures that your application is consistently built and deployed in a reliable and repeatable manner.

By leveraging these powerful tools, you can focus more on developing features and less on managing your deployment pipeline. This approach also allows for easy scaling and sharing of your application, as Docker images can be pulled and run anywhere.

Remember, continuous integration and continuous deployment (CI/CD) are critical practices in modern software development. They help maintain code quality, reduce integration issues, and enable faster delivery of features to users. Keep exploring and enhancing your CI/CD pipeline to adapt to your project's evolving needs.
