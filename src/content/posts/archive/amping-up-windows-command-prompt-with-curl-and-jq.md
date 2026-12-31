---
title: "Amping-Up Windows Command Prompt with cURL and JQ"
date: 2018-10-09
updated: 2022-03-07
description: "Configure Windows Command Prompt with cURL and JQ."
tags: ["CLI"]
image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDJ8fGV4ZXJjaXNlfGVufDB8fHx8MTY0NjYyMzk0MA&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Bruno Nascimento", "url": "https://unsplash.com/@bruno_nascimento?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

> `curl` has been built into Windows since Windows 10 version 1803. For the current setup, see [Working with APIs from the command line](/working-with-apis-from-the-command-line/).

In this walkthrough post, i'll configure Windows Command Prompt with cURL and JQ.

#### Introduction

[**cURL**](https://curl.haxx.se/) stands for **Client URL**. It is a command-line tool for getting or sending files using URL syntax. cURL uses libcurl and supports a range of common Internet protocols, currently including HTTP, HTTPS, FTP, FTPS, SCP, SFTP, TFTP, LDAP, DAP, DICT, TELNET, FILE, IMAP, POP3, SMTP and RTSP.

[**jq**](https://stedolan.github.io/jq/) is a lightweight and flexible command-line JSON processor. It can be used to slice and filter and map and transform structured data. it is available for use on Linux, OS X, FreeBSD, Solaris and Windows OS platforms.

#### Goals

1. cURL Installation
2. jq Installation
3. Running cURL Commands
4. Running jq Commands

#### **cURL Installation**

- In the *Source Archives* section of the **[Download](https://curl.haxx.se/download.html)** page on the **[curl://](https://curl.haxx.se/)** website, click on the zip file to download the most recent version of the curl release.
- Extract the zip file and navigate to the **bin** folder and add this folder location to **Path** system variable

#### **jq Installation**

- jq can be installed on the Windows operating system platforma via [Choclatey](https://chocolatey.org/) package manager for Windows or by downloading the [executables](https://stedolan.github.io/jq/download/).

#### **Running cURL Commands**

- To test if the tool is configured correctly, open the command prompt and execute the command **`curl https://postman-echo.com/get?test=123`**
- Correct configuration of the tool will return the following response

![](/content/images/2022/03/curl-example.PNG)

- cURL can also be used with a web URL, **`curl www.example.com`**
- **-o** flag can be used to store the output in a file **`curl -o example.html www.example.com`**

#### **`Running jq Commands`**

- To pretty print the JSON response append  **`| jq`** to the command. Example **`curl https://postman-echo.com/get?test=123 | jq`**

![](/content/images/2022/03/curl-example-pretty-print.PNG)

```json
{
  "args": {
    "test": "123"
  },
  "headers": {
    "host": "postman-echo.com",
    "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
    "accept-encoding": "gzip, deflate, br",
    "accept-language": "en-US,en;q=0.9",
    "cookie": "sails.sid=s%3ADexAdKWXxr2RZM2U-6F9xyUQBvuZyaLo.3%2BnzoTpZ5FCrEtZAcAKIl1eU%2FbNW2BC0iajUmZNLFyU",
    "if-none-match": "W/\"22a-Q9lcTyXWV1v2NXWIuNgz34YwP7U\"",
    "referer": "https://anantharajuc.github.io/cURL-for-Windows/",
    "upgrade-insecure-requests": "1",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.100 Safari/537.36",
    "x-forwarded-port": "443",
    "x-forwarded-proto": "https"
  },
  "url": "https://postman-echo.com/get?test=123"
}
```

#### **Resources**

- [Everything curl](https://curl.haxx.se/book.html) - eBook - Web Version, PDF, Mobi, ePub.
- cURL source [code](https://github.com/curl/curl) on GitHub.
- A [playground](https://jqplay.org/) for jq, (written in Go) with examples and cheatsheet.
