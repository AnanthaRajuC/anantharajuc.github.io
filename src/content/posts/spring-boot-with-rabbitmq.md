---
title: "Spring Boot with RabbitMQ (Producer)"
date: 2022-08-07
description: "A sample Spring Boot producer application for RabbitMQ, with the Docker command to run the broker and example requests."
tags: ["Spring Boot"]
image: "https://images.unsplash.com/photo-1628557960762-0d884fd31ea0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDN8fHF1ZXVlfGVufDB8fHx8MTY1OTI3NDc1OQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Zichao Zhang", "url": "https://unsplash.com/@shakusky?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the usage of **RabbitMQ** with **Spring Boot**.

#### Introduction

[RabbitMQ](https://www.rabbitmq.com/) is an open source message broker.

#### Minimum Software Requirements

- RabbitMQ
- Java

#### Sample Project

[spring-boot-rabbit-mq-producer](https://github.com/AnanthaRajuC/spring-boot-rabbit-mq-producer) is the sample Spring Boot web application i've used to illustrate the usage of the aforementioned tool.

Navigate to <http://localhost:8080/swagger-ui/index.html#/> to discover the application URLs.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/spring-boot-rabbit-mq-producer/issues) or a [PR](https://github.com/AnanthaRajuC/spring-boot-rabbit-mq-producer/pulls) on GitHub!*

#### Basic Usage

##### RabbitMQ

```shell
docker run -p 15672:15672 -p 5672:5672 --hostname my-rabbit --name rabbit-mq rabbitmq:3.7.1-management
```

- Username: **guest**
- Password: **guest**

![Screenshot-from-2022-08-07-09-41-13](/content/images/2022/08/Screenshot-from-2022-08-07-09-41-13.png)

##### Application Execution

API url's can be accessed at **<http://localhost:8080/swagger-ui/index.html#/>**

![swagger](/content/images/2022/08/swagger.png)

**Sample JSON body**

```json
{
	"name": "Jane",
	"username": "janejane",
	"address": {
		"street": "Jane Plains",
		"suite": "Suite 779",
		"city": "Wisokyburghh",
		"zipcode": "90565-7771",
		"geo": {
			"lat": "-43.9589",
			"lng": "-34.4628"
		}
	}
}
```

![exchanges](/content/images/2022/08/exchanges.png)

![queues](/content/images/2022/08/queues.png)

![graph](/content/images/2022/08/graph.png)
