---
title: "MySQL Relational Database Management System Commands"
date: 2020-10-17
updated: 2022-03-06
description: "MySQL Relational Database Management System Commands"
tags: ["Database"]
image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fGRhdGFiYXNlfGVufDB8fHx8MTY0NjU3Nzc3OQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Jan Antonin Kolar", "url": "https://unsplash.com/@jankolar?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

The following post captures a non-exhaustive list of some of the most commonly used MySQL Commands as a source of quick reference.

**MySQL** is an open-source relational database management system (RDBMS). A relational database organizes data into one or more data tables in which data types may be related to each other; these relations help structure the data.

**SQL** is a language programmers use to create, modify and extract data from the relational database, as well as control user access to the database.

#### Description

The following are the logical groups in SQL.

- **DDL** - *Data Definition or Data Description Language is a syntax for creating and modifying database objects such as tables, indices, and users.*\
  **`CREATE`**, **`ALTER`**, **`DROP`**, **`TRUNCATE`**, **`RENAME`**
- **DML** - *Data Manipulation Language is a computer programming language used for adding (inserting), deleting, and modifying (updating) data in a database.*\
  **`INSERT`**, **`UPDATE`**, **`DELETE`**
- **DCL** - *Data Control Language is a syntax similar to a computer programming language used to control access to data stored in a database (Authorization).*\
  **`GRANT`**, **`REVOKE`**
- **DQL** - Data Query Language\
  **`SELECT`**
- **DTL/TCL** - Data Transition/Transition Control Language\
  **`COMMIT`**, **`ROLLBACK`**, **`SAVE POINT`**

#### Meta

- **SELECT user,authentication\_string,plugin,host FROM mysql.user;**
- **SELECT \* FROM mysql.user;**\
  List all users
- **SHOW TABLES;**\
  Show tables in a schema
- **DESCRIBE [table\_name];**\
  Displays names of the columns in your table or what types they have
- **SELECT VERSION();**\
  Retrieve MySQL Version
- **SHOW VARIABLES LIKE "%version%";**\
  Retrieve MySQL Version & other details
- **SHOW STATUS WHERE `variable_name`='Threads\_connected';**\
  Display number of active connections
- **SHOW GLOBAL STATUS;**\
  Aggregate values over all connections
- **SHOW SESSION STATUS;**\
  Aggregate values for the current connection
- **SHOW PROCESSLIST;**\
  Show processlist

Server Status Variables -- <https://dev.mysql.com/doc/refman/8.0/en/server-status-variables.html>

#### Time

- **SELECT NOW() FROM DUAL;**\
  2006-07-01 10:02:41
- **SELECT SYSDATE() FROM DUAL;**\
  2006-07-01 10:03:21
- **SELECT CURRENT\_TIMESTAMP() FROM DUAL;**\
  2006-07-01 10:04:03
- **SELECT LOCALTIME() FROM DUAL;**\
  2006-07-01 10:07:37
- **SELECT LOCALTIMESTAMP() FROM DUAL;**\
  2006-07-01 10:08:08
- **SELECT UTC\_TIMESTAMP() FROM DUAL;**\
  2006-07-01 14:09:49
- **SELECT UTC\_TIME() FROM DUAL;**\
  14:09:22
- **SELECT CURRENT\_TIME() FROM DUAL;**\
  10:02:58

#### Create Schema and User with Permissions

- **DROP SCHEMA IF EXISTS [schema\_name];**\
  Drop schema
- **CREATE SCHEMA [schema\_name];**\
  Create schema
- **USE [schema\_name];**\
  Use schema
- **Create user 'USERNAME'@'IPADDRESS' identified by 'PASSWORD';**\
  Create user
- **Grant all privileges on *.* to 'USERNAME'@'IPADDRESS' with grant option;**\
  Grant privileges to user

#### DQL - Column Operations

- **SELECT MAX(column\_name) FROM [schema.table\_name];**\
  select largest value of a column
- **SELECT MIN(column\_name) FROM [schema.table\_name];**\
  select smallest value of a column
- **SELECT AVG(column\_name) FROM [schema.table\_name];**\
  Find the average value of a column
- **SELECT DISTINCT [column\_name] FROM [schema.table\_name];**\
  Select distinct values of a column from a table
- **SELECT COUNT(DISTINCT [column\_name]) FROM [schema.table\_name];**\
  Get count of distinct values of a column from a table

#### DQL - Table Operations

- **SELECT [column\_name] FROM [schema.table\_name] WHERE [column\_name] IS NULL;**\
  select records from table where columns contain null
- **SELECT [column\_name] FROM [schema.table\_name] WHERE [column\_name] IS NOT NULL;**\
  select records from table where columns does not contain null

#### DQL - Search

- **SELECT [column\_name] FROM [schema.table\_name] WHERE [column\_name] NOT LIKE "%substring%";**\
  search for rows not containing a sub-string
- **SELECT \* FROM [schema.table\_name] WHERE [column\_name] LIKE "%substring%";**\
  search for rows containing a sub-string
- **WHERE [column\_name] LIKE 'a%'**\
  Finds any values that starts with "a"
- **WHERE [column\_name] LIKE '%a'**\
  Finds any values that ends with "a"
- **WHERE [column\_name] LIKE '%or%'**\
  Finds any values that have "or" in any position
- **WHERE [column\_name] LIKE '\_r%'**\
  Finds any values that have "r" in the second position
- **WHERE [column\_name] LIKE 'a\_%\_%'**\
  Finds any values that starts with "a" and are at least 3 characters in length
- **WHERE [column\_name] LIKE 'a%o'**\
  Finds any values that starts with "a" and ends with "o"

#### DDL - Create

- **CREATE TABLE [new\_table\_new] AS SELECT \* FROM [existing\_table\_name];**\
  copy/clone just an entire table structure and data
- **CREATE TABLE [new\_table\_new] AS SELECT [column\_one, column\_two] FROM [existing\_table\_name];**\
  copy/clone select columns of a table structure and data
- **CREATE TABLE [new\_table\_new] LIKE [schema.table\_name];**\
  copy/clone table without data

#### DDL - ALTER and Drop

- **ALTER TABLE [schema.table\_name] RENAME COLUMN [column\_name] TO [column\_name];**\
  Rename a column
- **ALTER TABLE [schema.table\_name] DROP (column\_name);**\
  Delete a column
- **ALTER TABLE [schema.table\_name] DROP (column1,column2,.....,columnN);**\
  Delete multiple columns
- **DROP TABLE [schema.table\_name];**\
  Delete an existing table in a database
- **DROP DATABASE [database\_name];**\
  Delete an existing SQL database

#### DML - Insert

- **INSERT INTO [existing\_table] SELECT \* FROM [schema.table\_name];**\
  copy all data from one table to another

#### DML - Update

- **UPDATE [schema.table\_name] SET [column\_one] = 'value\_one', [column\_two] = 'value\_two' WHERE [condition];**\
  Update records
- **UPDATE [schema.table\_name] SET [column\_name] = REPLACE(column\_name, 'original\_text\_part', 'new\_text\_part');**\
  Update a column value, replacing part of a string
