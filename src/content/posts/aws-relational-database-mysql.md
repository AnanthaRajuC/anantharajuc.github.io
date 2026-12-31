---
title: "AWS Relational Database: MySQL"
date: 2021-07-08
updated: 2024-06-30
description: "Creating MySQL Database via the AWS RDS service."
tags: ["AWS", "MySQL"]
image: "https://images.unsplash.com/photo-1624008915317-cb3ad69b16ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDIxfHxzdG9yYWdlJTIwYm94fGVufDB8fHx8MTY0Njg4MDkyNw&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Jake Nebov", "url": "https://unsplash.com/@jaken?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the process of creating **MySQL** Database via the AWS **RDS** service.

#### Introduction

**Amazon Relational Database Service (RDS)** is a distributed relational database service by Amazon Web Services. It is a web service running "in the cloud" designed to simplify the setup, operation, and scaling of a relational database for use in applications.

**MySQL** is an open-source relational database management system (RDBMS). A relational database organizes data into one or more data tables in which data types may be related to each other; these relations help structure the data. SQL is a language programmers use to create, modify and extract data from the relational database, as well as control user access to the database.

#### Goals

1. **Database Configuration**\
   1.1 Database Configuration\
   1.2 Templates\
   1.3 Settings, Credentials Settings\
   1.4 Connectivity\
   1.5 Database authentication\
   1.6 Additional Configuration
2. **Connectivity and security**\
   2.1 Connectivity and security Configuration\
   2.2 Security Groups\
   2.3 Edit inbound rules\
   2.4 Add rules\
   2.5 Inbound rules
3. **Accessing the Database via MySQL Workbench**\
   3.1 Setup new connection\
   3.2 MySQL connection result\
   3.3 MySQL Workbench

#### **Minimum Requirements**

- Access to [AWS Management Console](https://aws.amazon.com/console/)

#### **Database Configuration**

- From the services drop down from the Navigation bar, select the **`RDS`** service from the Database section.

![](/content/images/2022/03/1.png)

![](/content/images/2022/03/2-3.PNG)

- In the following page, configure the database settings.

##### **Database Creation**

- **Database creation method** : **Standard create**
- **Engine Type** : **MySQL**
- **Edition** : **MySQL Community**
- **Version** : **MySQL 8.0.23** *(or whatever is the latest avaialable version)*

![](/content/images/2022/03/3-3.PNG)

![](/content/images/2022/03/4-3.PNG)

##### **Templates**

- **Templates** : **Free Tier**

![](/content/images/2022/03/5-3.PNG)

##### **Settings, Credentials Settings**

- **DB instance identifier** : **some\_identifier** *(ex: sbmwa)*
- **Master Username** : **some\_username** *(ex: sbmwa\_aws\_user)*
- **Master Password** : **some\_password** *(ex: sbmwa\_aws\_pwd)*
- **Confirm Password** : **some\_password** *(ex: sbmwa\_aws\_pwd)*

![](/content/images/2022/03/6-3.PNG)

##### **Connectivity**

- **Virtual private cloud** : **Default VPC**
- **Subnet group** : **default**
- **Public access** : **Yes**
- **VPC security group** : **Choose existing**

![](/content/images/2022/03/9-3.PNG)

##### **Database authentication**

- **Database Authentication** : **Password authentication**

![](/content/images/2022/03/11-2.PNG)

##### **Additional Configuration**

- **Initial database name** : **Schema name** *(ex: sbmwa\_aws)*

![](/content/images/2022/03/12-2.PNG)

- Finally, at the end of the page click on the **Create database** button.

![](/content/images/2022/03/13-1.PNG)

#### **Connectivity and security**

##### **Connectivity and security Configuration**

![](/content/images/2022/03/15-1.PNG)

##### **Security Groups**

![](/content/images/2022/03/16-2.PNG)

##### **Edit inbound rules**

![](/content/images/2022/03/17-2.PNG)

##### **Add rules**

![](/content/images/2022/03/19.PNG)

##### **Inbound rules**

![](/content/images/2022/03/20-1.PNG)

#### **Accessing the Database via MySQL Workbench**

##### **Setup new connection**

- Open MySQL Workbench.
- Navigate to **Database** &gt; **Manage Connections**.
- Click on **New** to setup a new connection.
- Enter the connection details:
  - `Connection Name`: Enter a name for your connection.
  - `Hostname`: Enter the endpoint of your RDS instance.
  - `Port`: The default port for MySQL is **3306**.
  - `Username`: Enter the master username.
  - `Password`: Enter the master password or store it in the vault.

![](/content/images/2022/03/21.PNG)

##### **MySQL connection result**

Click on **Test Connection** to ensure that your settings are correct and you can connect to the database.

![](/content/images/2022/03/22.PNG)

##### **MySQL Workbench**

Once connected, you can query the database to validate that it has been created and configured correctly.

![](/content/images/2022/03/23-1.PNG)

### Conclusion

Setting up a MySQL database using AWS RDS simplifies the process of database management and scaling, providing a reliable and scalable solution for your applications. This guide walked you through each step, from initial database creation to security configurations and connecting via MySQL Workbench. By leveraging AWS RDS, you can focus on your application's development and performance without worrying about the underlying infrastructure.

Following the steps outlined in this guide ensures a smooth setup process, allowing you to manage and scale your MySQL databases efficiently. AWS RDS provides numerous benefits, including automated backups, software patching, and seamless scaling, making it an ideal choice for developers and businesses alike.
