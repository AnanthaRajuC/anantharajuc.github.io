---
title: "MongoDB NoSQL Database Commands"
date: 2021-08-05
updated: 2022-03-07
description: "A non-exhaustive list of commonly used MongoDB Commands for quick reference."
tags: ["MongoDB"]
image: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fGxpbnV4fGVufDB8fHx8MTY0NjU3NzIwNA&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Gabriel Heinzer", "url": "https://unsplash.com/@6heinz3r?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

MongoDB is a source-available cross-platform document-oriented database program. Classified as a NoSQL database program, MongoDB uses JSON-like documents with optional schemas.

The following is a non-exhaustive list of commonly used MongoDB Commands for quick reference.

#### Commands

- **show dbs** or **show databases**\
  Print a list of all databases on the server.
- **`use <db>`**\
  Switch current database to `<db>`. If this database doesn’t exist, it will be newly created.
- **db**\
  View the current database.
- **show collections** or **db.getCollectionNames()**\
  Get the list of all collections in the current database.
- **db.dropDatabase()**\
  Drops the current database.
- **`db.<collection-name>.insertOne(<JSON>)`**\
  Insert JSON to the collection of the current DB.\
  *Example*: **db.student.insertOne( {x:1} )**

```text
db.<collection-name>.insert(  
[  
     { _id: 1, name: "Java Hut", description: "Coffee and cakes" },  
     { _id: 2, name: "Burger Buns", description: "Gourmet hamburgers" },  
     { _id: 3, name: "Coffee Shop", description: "Just coffee" },  
     { _id: 4, name: "Clothes Clothes Clothes", description: "Discount clothing" },  
     { _id: 5, name: "Java Shopping", description: "Indonesian goods" }  
   ]
)
```

Bulk insert (sample) data into a collection

- **`db.<collection-name>.find()`**\
  View the contents of a collection.\
  *Example*: **db.student.find()**
- **`db.<collection-name>.find().pretty()`**\
  View the contents of a collection nicely formatted.\
  *Example*: **db.student.find().pretty()**
- **`db.<collection-name>.createIndex( {field-name1:"text", field-name2:"text"} )`**\
  **Text Index**, to support text search queries on string content.\
  *Example*: **db.stores.createIndex( {name:"text", description:"text"} )**
- **`db.<collection-name>.find( { $text: { $search: "text to search"} } )`**\
  **$text Operator**, perform text searches on a collection with a text index.\
  *Example*: **db.stores.find( { $text: { $search: "java coffee shop" } } )**
