---
title: "Unlocking Data Transformation Magic with dbt-core, ClickHouse, and Dagster"
date: 2023-12-25
updated: 2024-06-09
description: "This post briefly captures the usage of dbt-core and it's integration with Dagster."
tags: ["Data", "ClickHouse", "dbt", "Dagster"]
image: "https://images.unsplash.com/photo-1591164811435-2b8a547039de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc3M3wwfDF8c2VhcmNofDEyfHx0cmFuc2Zvcm1lcnN8ZW58MHx8fHwxNzAzNDkwNDYxfDA&ixlib=rb-4.0.3&q=80&w=2000"
imageCredit: {"name": "Iqram-O-dowla Shawon", "url": "https://unsplash.com/@iqram_shawon?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

In this blog post, we embark on a journey to explore the seamless integration of dbt-core with Dagster, complemented by the powerful analytics capabilities of ClickHouse. Let's dive in and witness the synergy of these tools in action.

### Introduction

At the heart of our data transformation endeavors lies [**dbt Core**](https://github.com/dbt-labs/dbt-core), a versatile tool that empowers data teams to wield analytics engineering best practices with ease. Coupled with [**dagster**](https://github.com/dagster-io/dagster), an orchestration platform tailored for data asset development and observation, and [**ClickHouse**](https://clickhouse.com/), an open-source column-oriented database management system.

### Minimum Software Requirements

Ensure you have the following components installed to get started.

- [Dagster](https://github.com/dagster-io/dagster)
- [dbt-core](https://github.com/dbt-labs/dbt-core)
- [ClickHouse](https://clickhouse.com/)
- [Python](https://www.python.org/)
- [dbt ClickHouse plugin](https://github.com/ClickHouse/dbt-clickhouse)
- [dagster-dbt](https://docs.dagster.io/integrations/dbt/using-dbt-with-dagster)

### Installations

Install the dbt ClickHouse plugin.

```shell
pip install dbt-clickhouse
```

Install the **dagster-dbt** library.

```shell
pip install dagster-dbt dagster-webserver
```

### Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

Initialize the dbt project and configure it to interface with ClickHouse.

```shell
dbt init dbt_data_practitioner
```

![dbt1-1](/content/images/2023/12/dbt1-1.png)

Navigate to Your dbt Project Directory

```shell
cd dbt_data_practitioner
```

```shell
touch profiles.yml
```

Add ClickHouse configuration details to `profiles.yml`. Make sure all dependencies are correctly set up in your `profiles.yml` file for your database connections.

```yml
dbt_data_practitioner:
  target: dev
  outputs:
    dev:
      type: clickhouse
      schema: sakila_db
      host: localhost
      port: 8123
      user: default
      password: root
      secure: False
```

Running `dbt debug` provides valuable insights into your dbt project's configuration and environment, ensuring everything is set up correctly before diving into data transformations. When you run dbt debug, it performs a series of checks and validations, including: Configuration Validation, Connection Testing, Adapter Information, Environment Information.

By running `dbt debug` as part of your setup process, you can catch any configuration errors or connectivity issues early on, ensuring a smoother experience when running dbt commands and executing data transformations.

```shell
dbt debug
```

![dbt2](/content/images/2023/12/dbt2.png)

After executing this command, carefully review the output to ensure that everything is configured correctly and that dbt can successfully connect to your ClickHouse instance.

### dbt docs

Generate documentation for the dbt project:

```shell
dbt docs generate
```

This command generates the documentation artifacts for your project. It creates a `manifest.json` and `catalog.json` file in the target directory.

![dbt3](/content/images/2023/12/dbt3.png)

To view the documentation, you need to serve it locally using the following command:

```shell
dbt docs serve
```

![dbt4](/content/images/2023/12/dbt4.png)

By default, this will start a local server at <http://localhost:8080> where you can view the documentation.

![2525](/content/images/2023/12/2525.png)

### models

Create models and define transformations:

```shell
cd models  
mkdir sakila_db  
cd sakila_db
```

```shell
touch actor_film_actor_join.sql
touch point_of_interest_1.sql
```

<script src="https://gist.github.com/AnanthaRajuC/4346dd1c6df08418b43778056bfb5e10.js"></script>
<noscript><a href="https://gist.github.com/AnanthaRajuC/4346dd1c6df08418b43778056bfb5e10">View the gist</a></noscript>

Delete the **examples** folder present inside the models folder.

```shell
cd ..
cd ..
```

### Build the project:

The following command runs a series of tasks to build your models, including running models, tests, and snapshots. This command essentially combines the functionality of `dbt run`, `dbt test`, and `dbt snapshot`.

The dbt build command will perform the following tasks:

1. **Run Models**: Executes SQL scripts to create views or tables based on your model definitions.
2. **Run Tests**: Executes tests defined in your project to validate data quality and integrity.
3. **Run Snapshots**: Executes snapshot scripts to capture and store historical data.

```shell
dbt build
```

![dbt5](/content/images/2023/12/dbt5.png)

The tables and views defined are now generated in ClickHouse DB.

```shell
dbt docs generate
```

```shell
dbt docs serve
```

Lineage Graph and other details.

![25252](/content/images/2023/12/25252.png)

### Dagster Integration

Now, let's integrate Dagster into our data transformation pipeline:

```shell
cd dbt_data_practitioner
```

```shell
dagster-dbt project scaffold --project-name dagster_data_practitioner
```

![dag1](/content/images/2023/12/dag1.png)

```shell
cd dagster_data_practitioner
```

```shell
DAGSTER_DBT_PARSE_PROJECT_ON_LOAD=1 dagster dev
```

![dag2-1](/content/images/2023/12/dag2-1.png)

To access the Dagster UI from your browser, navigate to: <http://127.0.0.1:3000>

#### Dagster UI

![dag3](/content/images/2023/12/dag3.png)

Click on the black "**Materialize all**" button to materialize the transformations.

![dag4](/content/images/2023/12/dag4.png)

![dag5](/content/images/2023/12/dag5.png)

#### Sample Project

[DataPractitioner](https://github.com/AnanthaRajuC/DataPractitioner) is the sample project i've used to illustrate the usage of the aforementioned tools.

*Noticed an issue with this Sample Project? Open an [issue](https://github.com/AnanthaRajuC/DataPractitioner/issues) or a [PR](https://github.com/AnanthaRajuC/DataPractitioner/pulls) on GitHub!*
