---
title: "Installing Confluent Kafka on Ubuntu WSL running on Windows 10 OS"
date: 2021-09-06
updated: 2022-03-11
description: "Installing Confluent Kafka community edition on Ubuntu WSL."
tags: ["Apache Kafka", "Windows Subsystem for Linux"]
image: "https://images.unsplash.com/photo-1527689638836-411945a2b57c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDd8fGNvbnN0cnVjdHxlbnwwfHx8fDE2NDY5NjQ4NzY&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Kelly Sikkema", "url": "https://unsplash.com/@kellysikkema?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post documents the process of installing Confluent Kafka community edition on Ubuntu WSL running on Windows 10 OS.

#### Introduction

**Confluent Kafka** is mainly a data streaming platform consisting of most of the Kafka features and a few other things. Its main objective is not limited to provide a pub-sub platform only but also to provide data storage and processing capabilities.

#### Goals

1. Downlod Confluent Kafka
2. Copy Confluent Kafka from Windows OS to Linux
3. Unzip Confluent Kafka TAR file
4. Set CONFLUENT\_HOME and PATH values
5. UPDATE Confluent Kafka server.properties file
6. Kafka Management (Start, Stop)
7. Cleanup (Remove)

#### Minimum Requirements

- Windows 10 Operating System with WSL enabled/installed.

**Note**: *To enable/install WSL on Windows 10, refer to the following posts.*

- [Enabling Windows Subsystem for Linux on Windows 10 with Ubuntu via CLI](/enabling-windows-subsystem-for-linux-on-windows-10-with-ubuntu-via-cli/)
- [Enabling Windows Subsystem for Linux on Windows 10 with Ubuntu via Settings GUI](/enabling-windows-subsystem-for-linux-on-windows-10-with-ubuntu-via-settings-gui/)

##### Downlod Confluent Kafka TAR file

From a browser on your Windows 10 OS, navigate to <https://www.confluent.io/get-started?product=software>, provide the necessary details.

![](/content/images/2022/03/15.png)

you will now be re-directed to <https://www.confluent.io/installation> page. Click on the **TAR** download button to save the software on your Windows 10 OS file system. The size of the file is approximately **1.4 GB**.

![](/content/images/2022/03/16.png)

##### Copy Confluent Kafka from Windows OS to Linux

From your Ubuntu WSL command prompt enter `ll /mnt/` to view the Windows 10 OS hard disk partions.

![](/content/images/2022/03/17-3.PNG)

Copy the confluent software from the download location in Windows 10 OS to the present working directory in WSL (Ubuntu).

`cp /mnt/YOUR_DOWNLOAD_LOCATION_HERE/DOWNLOAD_FILE_NAME.tar .`

![](/content/images/2022/03/18-1.PNG)

To check if the file has been moved successfully, issue the `ll` command.

![](/content/images/2022/03/19-1.PNG)

##### Unzip Confluent Kafka TAR file

Now that the file is present in the WSL, let's unzip the file name. `tar -zxvf DOWNLOAD_FILE_NAME.tar`

![](/content/images/2022/03/20-2.PNG)

To check if the file has been unzipped successfully into a folder, issue the `ll` command again.

![](/content/images/2022/03/21-1.PNG)

##### Set CONFLUENT\_HOME and PATH values

Issue `nano .profile` command, or use any other editor to edit the **.profile** file.

![](/content/images/2022/03/22-1.PNG)

Add **CONFLUENT\_HOME** and also set **PATH** to include the kafka `/bin` folder.

![](/content/images/2022/03/23-2.PNG)

To check if **CONFLUENT\_HOME** has been successfully set or not, issue `echo $CONFLUENT_HOME` command.

![](/content/images/2022/03/24.PNG)

##### UPDATE Confluent Kafka server.properties file

Edit **listeners**, **advertised.listeners** values and uncomment **listener.security.protocol.map** in Kafka `server.properties` file with the following values by issuing the following command `nano /YOUR_UNZIPPED_CONFLUENT_KAFKA_FOLDER/etc/kafka/server.properties`.

Example: `nano /home/anantharajuc/confluent-6.2.0/etc/kafka/server.properties`

![](/content/images/2022/03/25-1.PNG)

##### Start Confluent Kafka

Now, start the confluent services by issuing the `Start Confluent Kafka Server` command.

![](/content/images/2022/03/26.PNG)

In a web browser on your Windows 10 OS, navigate to **<http://localhost:9021/>** to view the Confluent Kafka web portal.

![](/content/images/2022/03/27.png)

##### Stop Confluent Kafka

To stop the Confluent Kafka services issue the `confluent local services stop` command.

![](/content/images/2022/03/28.PNG)
