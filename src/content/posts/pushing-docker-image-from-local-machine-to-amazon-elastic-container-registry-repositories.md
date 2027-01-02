---
title: "Pushing Docker Image from local machine to Amazon Elastic Container Registry Repositories"
date: 2021-09-21
updated: 2022-03-10
description: "Pushing a Docker Image from local machine to AWS ECR."
tags: ["AWS", "Docker"]
image: "https://images.unsplash.com/photo-1567708415513-6ba3822eaec1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDExfHxsb2FkaW5nfGVufDB8fHx8MTY0Njg3OTk1OQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Massimo Adami", "url": "https://unsplash.com/@massimo_adami?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the process of pushing a Docker Image of a Spring Boot based Web App from local machine to [Amazon Elastic Container Registry Repositories](https://aws.amazon.com/ecr/).

#### Introduction

**Docker** is a set of platform as a service products that use OS-level virtualization to deliver software in packages called containers. Containers are isolated from one another and bundle their own software, libraries and configuration files; they can communicate with each other through well-defined channels.

**Amazon Elastic Container Registry (Amazon ECR)** is a fully managed container registry that makes it easy to store, manage, share, and deploy your container images and artifacts anywhere.

#### Goals

1. Select Elastic Container Service
2. Create Repository
3. Configure Repository Settings
4. View Docker Push Commands
5. Push the Docker Image
6. View the pushed image & its details

#### Minimum Software Requirements

- [Docker](https://www.docker.com/)
- Access to [AWS Management Console](https://aws.amazon.com/console/)

##### Getting Started

#### Setup

Start your local Docker Instance if necessary.

![](/content/images/2022/03/1-3.PNG)

Navigate to your project folder where **Dockerfile** is present and build a Docker image of the project using the following command.

**docker build -t YOUR\_PROJECT\_NAME .**

#### **Step 1 - Select Elastic Container Service**

From the AWS Services, select the **Elastic Container Service** from the **Containers** section

![](/content/images/2022/03/1-4.PNG)

#### **Step 2 - Create Repository**

On the left side navigation menu, in the **Amazon ECR** section, click on the **Repositories** option.

![](/content/images/2022/03/2-2.PNG)

On the next page, click on the **Create repository** button.

![](/content/images/2022/03/3-2.PNG)

#### **Step 3 - Configure Repository Settings**

In the **General Settings** section, choose the visibility settings for the repository to be **Private** or **Public** as per the need.

Give the repository a suitable **Name**

Click on the **Create repository** button.

![](/content/images/2022/03/4-2.PNG)

#### **Step 4 - View Docker Push Commands**

Once, the repository is created. Click on the **View Push Commands** button made available on the top banner.

![](/content/images/2022/03/5-2.PNG)

As per your Operating System, copy the commands.

![](/content/images/2022/03/6-2.PNG)

#### **Step 5 - Push the Docker Image**

execute the commands copied in the previous step in a sequential order to push the Docker image fom your local machine to **AWS ECR**.

![](/content/images/2022/03/7-2.PNG)

#### **Step 6 - View the pushed image & its details**

![](/content/images/2022/03/8-3.PNG)

![](/content/images/2022/03/9-2.PNG)
