---
title: "grep - command-line utility for searching plain-text data sets for lines that match a regular expression."
date: 2022-08-07
description: "grep commands for searching files and folders."
tags: ["Linux"]
image: "https://images.unsplash.com/photo-1495344517868-8ebaf0a2044a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDJ8fHNlYXJjaHxlbnwwfHx8fDE2NTk4NzIzNTQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Warren Wong", "url": "https://unsplash.com/@wflwong?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

#### File

| Command | Description |
| --- | --- |
| `grep SEARCH_PHRASE FILE_NAME.FILE_FORMAT` | Search for a given phrase in a file. |
| `grep SEARCH_PHRASE FILE_1_NAME.FILE_FORMAT FILE_2_NAME.FILE_FORMAT` | Search for a given phrase across multiple files. |
| `grep "##" MARKDOWN_FILE_1.FILE_FORMAT MARKDOWN_FILE_2.FILE_FORMAT` | Search for sub-headings in across multiple markdown files. |
| `grep "##" *.md` | Search for sub-headings in across all markdown files via glob pattern. |

#### Folder

| Command | Description |
| --- | --- |
| `grep -r SEARCH_PHRASE .` | Search for a phrase recursively from a given directory and explore all files and sub folders and files within those sub folders. |
| `grep -r SEARCH_PHRASE example/path/to/folder` | Search for a phrase recursively from a given directory and explore all files and sub folders and files within those sub folders. |
