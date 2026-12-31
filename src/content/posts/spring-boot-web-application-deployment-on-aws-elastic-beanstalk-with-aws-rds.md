---
title: "Spring Boot Web Application Deployment on AWS Elastic Beanstalk with AWS RDS"
date: 2021-08-10
updated: 2024-06-30
description: "Deploy a Spring Boot based web application on AWS Elastic Beanstalk."
tags: ["AWS", "Spring Boot"]
image: "https://images.unsplash.com/photo-1533664488202-6af66d26c44a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDI5fHxzYXRlbGxpdGV8ZW58MHx8fHwxNjQ2NzQ2MzM4&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Mario Caruso", "url": "https://unsplash.com/@giggiulena?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the process of deploying a Spring Boot based web application on the AWS Elastic Beanstalk platform. This application will be connected to an AWS managed MySQL Relational Database system.

#### Introduction

**AWS Elastic Beanstalk** is an orchestration service offered by Amazon Web Services for deploying applications which orchestrates various AWS services, including EC2, S3, Simple Notification Service, CloudWatch, autoscaling, and Elastic Load Balancers.

**Amazon Relational Database Service (RDS)** is a distributed relational database service by Amazon Web Services. It is a web service running "in the cloud" designed to simplify the setup, operation, and scaling of a relational database for use in applications.

#### Goals

1. Amazon Relational Database Service (MySQL) Creation and Configuration
2. AWS Beanstalk - Creating Environment\
   2.1 Create a new environment\
   2.2 Select environment tier\
   2.3 Create a web server environment\
   2.4 Environment information\
   2.5 Platform\
   2.6 Application code\
   2.7 Log
3. Edit inbound rules for the web app deployed on Elastic Beanstalk to access the Database
4. Environment Overview\
   4.1 Environment setup complete\
   4.2 Application\
   4.3 Configuration\
   4.4 Monitoring\
   4.5 Events
5. Output\
   5.1 Web Page\
   5.2 API Endpoint\
   5.3 API In Action
6. Cleanup\
   6.1 Terminate Environment\
   6.2 Confirm Environment Termination

##### **Minimum Requirements**

- Access to [AWS Management Console](https://aws.amazon.com/console/)

##### **Sample Project**

[Spring Boot Minimal Web App](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App) is the sample Spring Boot web application i've used to deploy on the AWS Elastic Beanstalk platform.

**Application URL**

Navigate to <http://localhost:8080/> to discover the application URLs.

**Building the Executable Jar**

Find details on how to build an executable jar [here](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/blob/main/documents/INSTALLATION.MD#building-the-jar).

**Configuration**

1. In the `application.properties` file present in the `resources` folder, set the `spring.profiles.active` value to `mysql-aws`.
2. In the `application-mysql-aws.properties` file, set the `server.port` value to `5000`. Also, set the `aws.rds.database.endpoint` value in the same file to the database endpoint generated after following the steps in the next section.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/pulls) on GitHub!*

##### **Step 1 - AWS RDS MySQL Creation and Configuration**

Refer the following post detailing the process of creating **MySQL** Database via the AWS **RDS** service. This is an essential part of the process since the sample application will be connected to a relational database.

<https://anantharajuc.github.io/aws-relational-database-mysql/>

##### **Step 2 - AWS Beanstalk - Creating Environment**

###### **Step 2.1 - Create a new environment**

Navigate to the AWS Elastic Beanstalk console, click on "**Create a new environment**"

![](/content/images/2022/03/1-2.PNG)

###### **Step 2.2 - Select environment tier**

Choose the appropriate environment tier based on your application's requirements.

![](/content/images/2022/03/2-1.PNG)

###### **Step 2.3 - Create a web server environment**

Provide the necessary details to create a web server environment.

![](/content/images/2022/03/3-1.PNG)

###### **Step 2.4 - Environment information**

Enter the required information about your environment, including the environment name, domain, and description.

![](/content/images/2022/03/4-1.PNG)

###### **Step 2.5 - Platform**

Select the platform for your application. For a Spring Boot application, you can choose a Java platform.

![](/content/images/2022/03/5-1.PNG)

###### **Step 2.6 - Application code**

Upload your Spring Boot application's executable jar file or a ZIP file containing your application code.

![](/content/images/2022/03/6-1.PNG)

###### **Step 2.7 - Log**

After deploying your application, review the logs to ensure everything is running smoothly.

![](/content/images/2022/03/7-1.PNG)

##### **Step 3 - Edit inbound rules for the web app deployed on Elastic Beanstalk to access the Database**

###### **Edit inbound rules**

Edit the inbound rules for the security group associated with your Elastic Beanstalk environment to allow access to the database.

![](/content/images/2022/03/12-1.PNG)

##### **Environment Overview**

###### **Step 4 - Environment setup complete**

Once the environment setup is complete, navigate to the Elastic Beanstalk dashboard to view the details.

![](/content/images/2022/03/8-2.PNG)

###### **Step 4.1 - Application**

Check the deployed application details to ensure it is running as expected.

![](/content/images/2022/03/16-1.PNG)

###### **Step 4.2 - Configuration**

Review and adjust the configuration settings for your environment.

![](/content/images/2022/03/17-1.PNG)

###### **Step 4.3 - Monitoring**

Monitor the health and performance of the application.

![](/content/images/2022/03/20.PNG)

###### **Step 4.4 - Events**

Review the event logs to track any issues or updates related to your environment.

![](/content/images/2022/03/23.PNG)

##### **Step 5 - Output**

###### **Step 5.1 - Web Page**

Verify that your web application is accessible by navigating to the provided URL.

![](/content/images/2022/03/10-1.PNG)

###### **Step 5.2 - API Endpoint**

Test the API endpoints to ensure they are functioning correctly.

![](/content/images/2022/03/9-1.PNG)

###### **Step 5.3 - API In Action**

Demonstrate the API in action by making sample requests and verifying the responses.

![](/content/images/2022/03/11-1.PNG)

##### **Step 6 - Cleanup**

###### **Step 6.1 - Terminate Environment**

To avoid incurring charges for resources you are no longer using, terminate the Elastic Beanstalk environment.

![](/content/images/2022/03/24.png)

###### **Step 6.2 - Confirm Environment Termination**

Confirm the environment termination to ensure all resources are properly cleaned up.

![](/content/images/2022/03/25.PNG)

#### Conclusion

Deploying a Spring Boot application on AWS Elastic Beanstalk and connecting it to an AWS RDS MySQL database streamlines the process of managing infrastructure and scaling applications. AWS provides a robust set of tools to monitor, manage, and maintain your application, ensuring high availability and reliability. Following this guide, you can leverage these services to deploy and manage your Spring Boot applications.
