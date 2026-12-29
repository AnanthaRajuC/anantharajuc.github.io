---
title: "Unlocking Data Visualization Brilliance with Apache Superset"
date: 2022-11-13
updated: 2024-05-26
description: "Setting up Apache Superset with Docker, connecting it to a locally installed MySQL database and opening the web interface to explore data."
tags: ["Data"]
image: "https://images.unsplash.com/photo-1593806967876-4ad6cd0c5759?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fG1hbmRhbGF8ZW58MHx8fHwxNjY4MzQ4Nzk1&ixlib=rb-4.0.3&q=80&w=2000"
imageCredit: {"name": "Swati H. Das", "url": "https://unsplash.com/@swat_creations?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

### Introduction

In this guide, we'll embark on an exploration of [Apache Superset](https://superset.apache.org/), a cutting-edge platform for data exploration and visualization. By leveraging Apache Superset, we empower users to uncover insights and communicate data stories effectively through stunning visualizations.

"Data and information visualization is an interdisciplinary field that deals with the graphic representation of data and information. It is a particularly efficient way of communicating when the data or information is numerous as for example a time series."

### Minimum Software Requirements

Ensure you have the following components installed to kickstart your Apache Superset journey:

- [Docker](https://www.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [MySQL](https://www.mysql.com/)

### Getting Started

#### Setup

First, ensure Docker and Docker Compose are installed on your system by checking their versions:

```shell
docker version
docker-compose version
```

![](/content/images/2022/11/Screenshot-from-2022-02-10-13-25-55.png)

### Database Setup

In this post we will use docker to deploy Apache Superset, in order to allow Apache Superset to connect to locally installed MySQL database we will have to perform the following operations.

1. Enable MySQL to be able to listen for an external IP address where the server can be reached:

```shell
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

update **bind-address** directive to a wildcard IP address, either \*\*\*\*\*, **::**, or **0.0.0.0** to reference an external IP address.

By default, **bind-address** is set to **127.0.0.1**, meaning that the server will only look for local connections.

*Reference:* <https://www.digitalocean.com/community/tutorials/how-to-allow-remote-access-to-mysql>

---

2. Create MySQL users for Apache Superset:

```text
CREATE USER 'myuser'@'localhost' IDENTIFIED BY 'mypass';
CREATE USER 'myuser'@'%' IDENTIFIED BY 'mypass';
```

```text
GRANT ALL ON *.* TO 'myuser'@'localhost';
GRANT ALL ON *.* TO 'myuser'@'%';
```

```text
FLUSH PRIVILEGES;
```

Reference: <https://stackoverflow.com/a/55742963>

### Bringing up Apache Superset

Updating **docker-compose-non-dev.yml** to connect to localhost.

<script src="https://gist.github.com/AnanthaRajuC/ba602aada1311a007c228e1a1cbaafbc.js"></script>
<noscript><a href="https://gist.github.com/AnanthaRajuC/ba602aada1311a007c228e1a1cbaafbc">View the gist</a></noscript>

1. Clone the Apache Superset repository and navigate to the directory:

```shell
git clone https://github.com/apache/superset.git
cd superset/
```

2. Pull and start Apache Superset using Docker Compose:

```shell
docker-compose -f docker-compose-non-dev.yml pull
docker-compose -f docker-compose-non-dev.yml up
```

**Reference:** <https://superset.apache.org/docs/installation/installing-superset-using-docker-compose>

![](/content/images/2022/11/Screenshot-from-2022-02-10-13-30-26.png)

### Accessing Superset GUI

Navigate to <localhost:8088/login/> in your web browser to access the Apache Superset GUI.

![](/content/images/2022/11/Screenshot-from-2022-02-10-13-31-05.png)

![](/content/images/2022/11/Screenshot-from-2022-02-10-13-31-29.png)

![](/content/images/2022/11/Screenshot-from-2022-03-25-11-28-43.png)

### Connect to Database

To connect Apache Superset to your MySQL database, use the following connection details:

**Host**: `172.17.0.1`\
**Port**: `3306`\
**Database Name**: `mysqmpledb`\
**Username**: `root`\
**Password**: `root`\
**Display Name**: MySQL - LocalHost

![](/content/images/2023/12/1234.png)

With Apache Superset, you unlock a world of possibilities for data exploration and visualization. Harness its capabilities to transform your data into actionable insights and captivating visualizations that drive informed decision-making and empower data-driven storytelling.
