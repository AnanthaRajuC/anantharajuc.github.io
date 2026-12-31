---
title: "PostgreSQL, pgAdmin on Docker"
date: 2022-08-14
description: "Running PostgreSQL and pgAdmin in Docker containers, connecting through pgAdmin and the terminal, and cleaning up afterwards."
tags: ["PostgreSQL", "Docker"]
image: "https://images.unsplash.com/photo-1634735717992-9359fb05f916?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDN8fHNpbG98ZW58MHx8fHwxNjYwNDY2NDgw&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "David Ireland", "url": "https://unsplash.com/@davidirelandmagnetic?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the process of using Postgres, pgAdmin via Docker container.

#### Introduction

PostgreSQL, also known as Postgres, is a free and open-source relational database management system emphasizing extensibility and SQL compliance.

pgAdmin is the most popular and feature rich Open Source administration and development platform for PostgreSQL

#### Goals

1. Pull Docker Images from Docker Hub
2. Run the downloaded Postgres, pgAdmin Docker Image
3. Connect to the Database via pgAdmin
4. Interact with the MySQL Database via pgAdmin
5. Container Management (Stop, Restart, Stats)
6. Cleanup (Remove)

#### Minimum Software Requirements

- [Docker](https://www.docker.com/)

##### Getting Started

#### Setup

<script src="https://gist.github.com/AnanthaRajuC/adff45b298635d024abd2d49c26e30df.js"></script>
<noscript><a href="https://gist.github.com/AnanthaRajuC/adff45b298635d024abd2d49c26e30df">View the gist</a></noscript>

![](/content/images/2022/08/docker-ps.png)

#### Connect to Database via pgAdmin

<http://localhost:5050/>

![login](/content/images/2022/08/login.png)

**Email Address** : *[root@admin.com](mailto:root@admin.com)*\
**Password** : *root*

![](/content/images/2022/08/1-1.png)

![](/content/images/2022/08/2.png)

![](/content/images/2022/08/3.png)

![](/content/images/2022/08/5.png)

![](/content/images/2022/08/6.png)

```sql
CREATE TABLE accounts (
	user_id serial PRIMARY KEY,
	username VARCHAR ( 50 ) UNIQUE NOT NULL,
	password VARCHAR ( 50 ) NOT NULL,
	email VARCHAR ( 255 ) UNIQUE NOT NULL,
	created_on TIMESTAMP NOT NULL DEFAULT now()
);

INSERT INTO accounts(username,password,email) VALUES('John Doe','mySecret','example@domain.com');

SELECT * FROM accounts;
```

#### Connect to DB via Terminal

![8](/content/images/2022/08/8.png)

```shell
docker exec -it postgres-latest /bin/sh

psql -U admin -d sample_db -W

Password: admin

sample_db=# \l

sample_db=# \dt

sample_db=# SELECT * FROM accounts;

sample_db=# exit

# exit
```

#### Cleanup (Remove)

```shell
docker-compose down
```

![](/content/images/2022/08/10.png)
