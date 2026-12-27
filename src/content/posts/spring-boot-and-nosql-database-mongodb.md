---
title: "Spring Boot and NoSQL Database MongoDB"
date: 2021-06-26
updated: 2022-03-07
description: "Use MongoDB, a general purpose, document-based, distributed database with Spring Boot."
tags: ["Java", "MongoDB", "Spring Boot"]
image: "https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDEyfHxkb2N1bWVudHN8ZW58MHx8fHwxNjQ2NjI3NjAy&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Annie Spratt", "url": "https://unsplash.com/@anniespratt?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the usage of **MongoDB**, a general purpose, document-based, distributed database with Spring Boot.

#### Minimum Software Requirements

- Java
- [MongoDB](https://docs.mongodb.com/manual/installation/) Community Edition Server
- [Postman](https://www.postman.com/downloads/)

##### MongoDB Installation

On Windows platform, create a folder titled **data** inside another folder named **db**, in **C:** drive. (*C:\data\db*)

For other platforms, check the installation guide by **MongoDB**.

Start the **mongod** server from the **\bin** folder of the MongoDB installation location (*C:\Program Files\MongoDB\Server\4.0\bin*).

![](/content/images/2022/03/start-mongod-server.PNG)

#### Sample Project

[Star](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB)\
[Fork](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB/fork)\
[Download](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB/archive/HEAD.zip)\
[![Last Commit](https://img.shields.io/github/last-commit/anantharajuc/Spring-Boot-MongoDB)](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB/commits/master)

[Spring Boot MongoDB](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB) is the sample **CRUD** Spring Boot web application i've used to illustrate the usage of MongoDB.

Navigate to <http://localhost:8080/> to discover the application URLs.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-MongoDB/pulls) on GitHub!*

##### ER Diagram

![](/content/images/2022/03/database-er-diagram.PNG)

##### Sample Valid JSON Request Body for PUT and POST requests.

```javascript
{
    "name": "John Doe",
    "email": "example@domain.com",
    "department": {
        "departmentName": "computer science",
        "location": "Dystopia"
    },
    "subjects": [
        {
            "subjectName": "Java",
            "marksObtained": 80
        },
        {
            "subjectName": "Chemistry",
            "marksObtained": 90
        }
    ],
    "demographics": {
        "country": "usa",
        "age": 50
    },
    "hobbies": [
        {
            "hobbyName": "music",
            "interestLevel": 4
        },
        {
            "hobbyName": "sports",
            "interestLevel": 3
        }
    ]
}
```

#### Dependencies

This implementation has one dependency, **spring-boot-starter-data-mongodb**. The **maven**/**gradle** dependencies of the same is mentioned below.

##### MongoDB

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-data-mongodb</artifactId>
</dependency>
```

or

```text
implementation 'org.springframework.boot:spring-boot-starter-data-mongodb'
```

#### Basic Usage

##### Application Configuration

In the **application.properties** file configure the following properties.

*Data Properties*

```text
# Mongo server host. Cannot be set with URI.
spring.data.mongodb.host=localhost
# Mongo server port. Cannot be set with URI.
spring.data.mongodb.port=27017
# Database name.
spring.data.mongodb.database=spring
```

---

##### Application Execution

Build and run the application via an IDE or by issuing the following command:

```shell
mvnw spring-boot:run
```
