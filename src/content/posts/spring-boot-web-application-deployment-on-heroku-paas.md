---
title: "Spring Boot Web Application Deployment on Heroku (PaaS)"
date: 2021-06-20
updated: 2024-06-29
description: "Deploy a web application packaged as a jar file and developed using Java Spring Boot framework on Heroku."
tags: ["Heroku", "Spring Boot"]
image: "https://images.unsplash.com/photo-1601134467661-3d775b999c8b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDI0fHxjbG91ZHxlbnwwfHx8fDE2NDY3NDQwNDA&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Neda Astani", "url": "https://unsplash.com/@nedaastani?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post guides you through the steps needed to deploy a simple web application, packaged as a JAR file and developed using the Java Spring Boot framework, on Heroku using the Heroku Git deployment method.

#### Software Requirements

- [Git](https://git-scm.com/downloads)
- [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli#download-and-install)

#### Sample Project

For this tutorial, we'll use the [Spring Boot Minimal Web App](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App) as our sample Spring Boot web application to deploy on the Heroku platform.

Navigate to <http://localhost:8080/> to discover the application URLs.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/pulls) on GitHub!*

#### Prerequisites

Ensure that your project repository (source code files) is tracked through Git, the code is committed, and is ready for deployment.

#### Heroku Deployment steps

1. **Create a New Heroku Web App**
   - Log in to the [Heroku Web Portal](https://dashboard.heroku.com/).
   - Create a new web app.
   - Name your web app and choose a region (United States/Europe).

![](/content/images/2022/03/heroku-web-portal-project-creation.PNG)

2. **Set Up Your Local Project**

   - Open your terminal or command line tool.
   - Navigate to the directory of your Spring Boot project.
3. **Login to Heroku via Command Line**

   - You can log in to Heroku in two ways:
     - **Method 1:** `heroku login`
       - You'll be prompted to press any key to open your web browser to complete the login process.
       - The CLI will then log you in automatically.
     - **Method 2:** `heroku login -i`
       - This method allows you to enter your credentials directly in the command line.

![](/content/images/2022/03/heroku-login.PNG)

4. **Add Heroku's Remote Repository to Your Project**
   - Use the following command structure to add Heroku's remote repository:

     ```shell
     heroku git:remote -a [APP_NAME]
     ```
   - For our sample project, the command would be:

     ```shell
     heroku git:remote -a spring-boot-minimal-web-app
     ```

![](/content/images/2022/03/add-remote-repository.PNG)

- You can verify the remote URL added to the project using:

  ```shell
  git remote -v
  ```

![](/content/images/2022/03/list-remote-url.PNG)

5. **Deploy Your Application to Heroku**
   - Push your project to Heroku's remote repository using:

     ```shell
     git push heroku main
     ```

![](/content/images/2022/03/git-push-heroku-main-start.PNG)

![](/content/images/2022/03/git-push-heroku-main-end.PNG)

- You can monitor the build log in the Heroku console under the project's **Activity** tab.

![](/content/images/2022/03/build-log-heroku.PNG)

#### Accessing the deployed application

- Access the deployed web application from the URL

  ```shell
  [APP_NAME].herokuapp.com
  ```
- In case of the above mentioned project the URL will be

  ```shell
  spring-boot-minimal-web-app.herokuapp.com
  ```

![](/content/images/2022/03/app-url.PNG)

#### Cleanup

If you wish to delete the project:

- Navigate to the **Settings** tab of your Heroku app.
- Scroll to the bottom and click on the **Delete** button.

![](/content/images/2022/03/delete-project.PNG)

#### Conclusion

Deploying a Spring Boot web application to Heroku is a straightforward process when following these steps. By leveraging the power of Heroku's PaaS, you can focus more on developing your application and less on managing infrastructure. Heroku offers a robust and flexible platform to get your web app up and running quickly.

By following these steps, you should have your Spring Boot web application up and running on Heroku in no time. Happy coding!
