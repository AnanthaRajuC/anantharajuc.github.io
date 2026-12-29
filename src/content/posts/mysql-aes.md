---
title: "MySQL Data Encryption with AES_ENCRYPT() and Decryption in Java"
date: 2022-04-25
updated: 2024-06-29
description: "Encrypting data with MySQL's AES_ENCRYPT() function, decrypting it in SQL and in Java, and the related MySQL settings."
tags: ["MySQL", "Spring Boot"]
image: "https://images.unsplash.com/photo-1633265486064-086b219458ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDJ8fGVuY3J5cHRpb258ZW58MHx8fHwxNjUwODU2ODQ5&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Towfiqu barbhuiya", "url": "https://unsplash.com/@towfiqu999999?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

In today's digital age, data security is paramount. Whether you're handling sensitive user information or protecting critical business data, encryption plays a crucial role in safeguarding information from unauthorized access. In this blog post, we'll explore how to encrypt data using MySQL's [AES\_ENCRYPT()](https://dev.mysql.com/doc/refman/8.0/en/encryption-functions.html#function_aes-encrypt) function and subsequently decrypt it using Java.

### Introduction

**MySQL** is an open-source relational database management system (RDBMS). A relational database organizes data into one or more data tables in which data types may be related to each other; these relations help structure the data. SQL is a language programmers use to create, modify and extract data from the relational database, as well as control user access to the database.

The **AES** (Advanced Encryption Standard), also known by its original name Rijndael, is a specification for the encryption of electronic data established by the U.S. National Institute of Standards and Technology in 2001.

### Goals of This Tutorial

1. **Encrypting Data:** Utilize MySQL's AES\_ENCRYPT() function to encrypt sensitive data before storing it in the database.
2. **Decrypting Data:** Retrieve and decrypt encrypted data using a Java application, ensuring secure data handling within your application.

### Minimum Software Requirements

Before diving into the project, ensure you have the following prerequisites installed:

- Java Development Kit (JDK)
- Apache Maven
- MySQL Database Server
- MySQL Workbench (optional, for database management)

### Sample Project Overview

To illustrate these concepts, we'll use a sample Spring Boot application named [aes-mysql-java](https://github.com/AnanthaRajuC/aes-mysql-java).

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/issues) or a [PR](https://github.com/AnanthaRajuC/Spring-Boot-Minimal-Web-App/pulls) on GitHub!*

### Basic Usage

Assuming you have a user table:

```sql
CREATE TABLE user (
    first_name BLOB,
    last_name VARCHAR(255),
    address VARCHAR(255)
);
```

**your\_secret\_key**: *dsfdfdsfsdfdfsfs*

Reference: <https://www.javainuse.com/bytesize> - Online Text(String) Size Calculator Tool (In Bytes)

Replace `your_secret_key` with your encryption key for secure data storage.

##### Encrypting Data in MySQL

Let's start by encrypting data using MySQL's AES\_ENCRYPT() function. Here’s an example of encrypting a user's first name before inserting it into the database:

```sql
INSERT INTO user(first_name, last_name, address) VALUES (to_base64(AES_ENCRYPT('Jane','your_secret_key'))  ,'Doe','UK');
```

##### Decrypting data in MySQL

To decrypt encrypted data stored in MySQL, use the following SQL query:

```sql
SELECT AES_DECRYPT(from_base64(first_name) , 'your_secret_key'), last_name from user;
```

This query retrieves the decrypted `first_name` and last\_name from the `user` table, using the `AES_DECRYPT()` function along with the `FROM_BASE64()` function to decode and decrypt the encrypted data.

###### Additional MySQL Encryption Settings

For additional MySQL encryption settings, you can use the following SQL commands:

```sql
SHOW VARIABLES LIKE '%encryption%';
```

This command displays MySQL server variables related to encryption settings, providing insights into the current encryption configurations.

```sql
SET block_encryption_mode = 'aes-128-ecb';
```

This command sets the block encryption mode to 'aes-128-ecb', ensuring consistency in encryption practices across your MySQL databases.

---

##### Decrypting Data Using Java

Next, let's decrypt the encrypted data using a Java application. Below is a simplified Java code snippet that connects to the MySQL database, retrieves the encrypted data, and decrypts it locally:

<script src="https://gist.github.com/AnanthaRajuC/b234bd58797dd8ac3f36b465a90f6881.js"></script>
<noscript><a href="https://gist.github.com/AnanthaRajuC/b234bd58797dd8ac3f36b465a90f6881">View the gist</a></noscript>

### Conclusion

Implementing AES encryption in MySQL provides a reliable method to secure sensitive data within your database. By leveraging AES\_ENCRYPT() and AES\_DECRYPT() functions, you can ensure data confidentiality while still maintaining query capabilities. Integrating this with a Java application allows for secure data retrieval and manipulation, enhancing overall data protection in your applications.
