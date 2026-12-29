---
title: "Spring Boot with Flyway version control for Relational Databases"
date: 2021-06-25
updated: 2022-03-07
description: "Use of Flyway for Relational Database version control."
tags: ["Java", "Spring Boot"]
image: "https://images.unsplash.com/photo-1494264274944-1ba7d9b73135?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDR8fGNvbnRyb2x8ZW58MHx8fHwxNjQ2NjI2MzE1&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Chris Leipelt", "url": "https://unsplash.com/@cleipelt?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly documents the usage of **Flyway** for Relational Database version control. Flyway supports some of the most popular DBs available today, the list of the same can found [here](https://flywaydb.org/documentation/database/aurora-mysql).

#### Introduction

Flyway is an open-source database migration tool. It strongly favors simplicity and convention over configuration.

#### Minimum Software Requirements

- Java
- [Flyway Core](https://mvnrepository.com/artifact/org.flywaydb/flyway-core) library (Maven/Gradle)
- [H2DB](https://mvnrepository.com/artifact/com.h2database/h2) library (Maven/Gradle) or any of the several other supported RDBMS.
- [Postman](https://www.postman.com/downloads/)

#### Sample Project

[Spring Boot Minimal Web App](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App) is the sample Spring Boot web application i've used to illustrate the usage of the aforementioned tool.

Navigate to <http://localhost:8080/> to discover the application URLs.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/pulls) on GitHub!*

#### Dependencies

This implementation has **spring-boot-starter-test** and **h2**. The **maven**/**gradle** dependencies of the same are mentioned below.

##### spring-boot-starter-test

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-test</artifactId>
	<scope>test</scope>
</dependency>
<dependency>
	<groupId>com.h2database</groupId>
	<artifactId>h2</artifactId>
	<scope>runtime</scope>
</dependency>	
```

or

```text
// https://mvnrepository.com/artifact/org.flywaydb/flyway-core
implementation group: 'org.flywaydb', name: 'flyway-core', version: '7.10.0'
```

#### Basic Usage

##### Application Configuration

In the **application.properties** file add the following properties.

*Data Migration Properties*

```text
# Whether to enable flyway.
spring.flyway.enabled=true
# Locations of migrations scripts. Can contain the special "{vendor}" placeholder to use vendor-specific locations.
spring.flyway.locations=classpath:/data/h2db/migrations
```

*Data Source Properties*

```text
# JDBC URL of the database.
spring.datasource.url=jdbc:h2:mem:sbmwa;MODE=MySQL;DB_CLOSE_ON_EXIT=FALSE
# Fully qualified name of the JDBC driver. Auto-detected based on the URL by default.
spring.datasource.driverClassName=org.h2.Driver
# Username of the database to execute DML scripts (if different).
spring.datasource.username=sa
# Password of the database to execute DML scripts (if different).
spring.datasource.password=
```

*JPA Properties (JpaBaseConfiguration, HibernateJpaAutoConfiguration)*

```text
# Name of the target database to operate on, auto-detected by default. Can be alternatively set using the "Database" enum.
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
# DDL mode. This is actually a shortcut for the "hibernate.hbm2ddl.auto" property. Defaults to "create-drop" when using an embedded database and no schema manager was detected. Otherwise, defaults to "none".
spring.jpa.hibernate.ddl-auto=none
```

*H2 Web Console (H2ConsoleProperties)* (Necessary only when using H2DB as database)

```text
# Whether to enable the console.
spring.h2.console.enabled=true
# Path at which the console is available.
spring.h2.console.path=/h2-console/
# Whether to enable trace output.
spring.h2.console.settings.trace=false
# Whether to enable remote access.
spring.h2.console.settings.web-allow-others=false
```

In the resources folder of the project create additional folders with the following hierarchy **data\h2db\migrations**.

Inside the **migration** folder for **h2db**, create multiple **.sql** files describing the table structure and the data to be populated in those tables.

*Note*: The names of these **.sql** files should be prefixed with **V0\_0\_i\_\_** where **i** represents numbers, the order in which the files are to be executed.

In this project there are two files, **V0\_0\_1\_\_SBMWA\_structure.sql** (First file to be executed) and **V0\_0\_2\_\_SBMWA\_data.sql** (Second file to be executed).

- **V0\_0\_1\_\_SBMWA\_structure.sql** describes the structure of the tables and is the first file to be executed since the file name contains the number **`1`**.
- **V0\_0\_2\_\_SBMWA\_data.sql** has the insert statements of the data that is to be loaded during initialization and is the second file to be executed since the file name contains the number **2**.

##### Application Execution

H2DB can be accessed via a web console at **<http://localhost:8080/h2-console>**

![](/content/images/2022/03/sbmwa-h2-console.PNG)

Upon execution of the program for the first, a table named **flyway\_schema\_history** will be created and it will maintain the history of database migrations.

![](/content/images/2022/03/sbmwa-h2-flyway_schema_history.PNG)

The actual tables and the necessary data to be populated into those tables as defined in the **.sql** files will also be available for use by the application.

![](/content/images/2022/03/sbmwa-h2-tabel-data.PNG)
