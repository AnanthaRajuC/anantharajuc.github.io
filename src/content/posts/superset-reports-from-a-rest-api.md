---
title: "Superset reports from a REST API"
date: 2026-12-15
description: "Charts, dashboards and emailed reports in Apache Superset from published APIs only, using DuckDB in the middle, plus the traps that give wrong totals."
tags: ["Data", "PostgreSQL"]
image: "https://images.unsplash.com/photo-1593806967876-4ad6cd0c5759?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fG1hbmRhbGF8ZW58MHx8fHwxNjY4MzQ4Nzk1&ixlib=rb-4.0.3&q=80&w=2000"
imageCredit: {"name": "Swati H. Das", "url": "https://unsplash.com/@swat_creations?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

I maintain [QueryAPIGate](https://github.com/AnanthaRajuC/QueryAPIGate), a gateway that turns saved SQL into REST
endpoints. The point is that a caller gets the queries you published and nothing else, with no database password.

A reporting tool is a caller too. Connected straight to the database, it can read whatever its database user can. I
wanted Apache Superset to build charts, dashboards and emailed reports from the published APIs only.

The catch: Superset talks to databases, not to REST APIs.

## The obvious route gave wrong totals

Superset comes with Shillelagh, a connector for web APIs. It read one page of the answer: 10 rows by default, 1,000 at
most. A chart then totalled those rows and showed the number with **no warning at all**. It also cached answers by
address alone, so one key could be shown what another key had fetched.

## Put DuckDB in the middle

```text
Superset ──SQL──> DuckDB ──HTTP──> QueryAPIGate ──saved query──> PostgreSQL
                     <───────────── Parquet ──
```

DuckDB is a database Superset already understands, and it can read a Parquet file over HTTP. So a dataset is one line:

```sql
SELECT * FROM read_parquet('http://queryapigate:5000/q/revenue_by_month?stream=true&format=parquet')
```

Superset sends DuckDB its chart query, DuckDB fetches the whole result and works out the totals. Parquet keeps the
types, so dates arrive as dates and money as exact decimals. Nothing had to change in QueryAPIGate.

**`stream=true` matters.** It asks for every row. Without it the API sends one page, and you are back to wrong totals.

## Publish the queries first

The data here is a PostgreSQL table of 50,000 orders. In QueryAPIGate's Console, you first add the database. The
password is a reference to a variable on the server, so it is never typed into a form.

![The New connection form, filled in for the shop database, with a successful connection test](/content/images/2026/12/superset-01-new-connection.png)

Then save a query. Each `:name` in it becomes a parameter of the API.

![The new query form with the SQL of orders_report and its three parameters](/content/images/2026/12/superset-02-new-query.png)

Give the parameters types and limits. A value that doesn't fit is refused before the query runs.

![The parameters of orders_report: two dates with a pattern, and a region from a fixed list](/content/images/2026/12/superset-03-query-parameters.png)

The second query, `revenue_by_month`, lets PostgreSQL do the totals. Both go in a collection called `reports`. The
Console then writes the line Superset needs, with the address you give it:

![The Apache Superset card in the Console, showing the read_parquet line](/content/images/2026/12/superset-05-console-superset-snippet.png)

## Connect Superset

In Superset, add a DuckDB database with the URI `duckdb:///:memory:`. There is no address or key to type: Superset's
configuration gives both to DuckDB.

![Superset's Connect a database dialog with the DuckDB URI](/content/images/2026/12/superset-06-superset-database.png)

SQL Lab now reads the API like a table:

![SQL Lab running read_parquet against revenue_by_month and showing 136 rows](/content/images/2026/12/superset-07-sql-lab.png)

Save that as a dataset and it charts like any other:

![A stacked bar chart of revenue per month and category](/content/images/2026/12/superset-08-chart.png)

## Dashboard filters as API parameters

Superset lets a dataset's SQL use templates, so a dashboard's date range and region can become parameters of the API:

```sql
...&since={{ (from_dttm or "2026-01-01")[:10] }}&until={{ (to_dttm or "2026-12-31")[:10] }}
{% set regions = filter_values("region") %}
{% if regions | length == 1 %}&region={{ regions[0] | urlencode }}{% endif %}
```

(The end of the address, wrapped here to fit. In the dataset it is one line.)

With no filter, the dashboard fetches all 50,000 orders:

![The dashboard with no filter: revenue by month, and orders by region](/content/images/2026/12/superset-09-dashboard.png)

With West picked, the API sends 6,250. With West and March, it sends 823:

![The dashboard filtered to West and March: 797 orders](/content/images/2026/12/superset-10-dashboard-filtered.png)

The table says 797, and that is right. Superset's end date leaves 1 April out, but the API's `until` includes it, so
those orders come along. Superset still applies its own filter to what arrives and drops them. The parameters only save
work, and the totals matched PostgreSQL.

**Do not leave out `| urlencode`.** Superset puts the value straight into the SQL. A value with a quote in it can then
add SQL of its own. Encoded, it reaches the API as plain text and is refused.

## The part that surprised me

Adding DuckDB adds a database that can read things. With an ordinary connection, this worked from Superset's SQL editor:

```sql
SELECT * FROM read_text('/etc/passwd')
```

It printed the file from the Superset server. So DuckDB is locked down each time Superset opens it:

```python
f"SET allowed_directories = [{_text(_URL + '/q/')}]",
'SET enable_external_access = false',
'SET lock_configuration = true',
```

Now it can read the published APIs and nothing else: no local files, no other addresses, and SQL can't switch the
settings back.

![SQL Lab refusing to read /etc/passwd with a permission error](/content/images/2026/12/superset-11-file-read-refused.png)

One problem remains. DuckDB holds the API key so it can send it, and someone who writes SQL can get DuckDB to show it.
Superset can block functions by name, which stops the plain ways of asking, but not every way. So **treat the key as
known to anyone with SQL access to this database**, and make a copied key useless:

```bash
curl -X POST https://api.example.com/api/v1/api-keys -H 'X-API-Key: <admin key>' -H 'Content-Type: application/json' \
    -d '{"name": "superset", "connections": [], "collections": ["reports"], "allowed_ips": ["10.0.4.0/28"]}'
```

This key may call one collection of report APIs, send no SQL of its own, and only from Superset's own addresses. The
Console has the same fields. Here the allowed range is the Docker network Superset runs on:

![The new API key form: no connections, the reports collection, and an allowed IP range](/content/images/2026/12/superset-04-api-key.png)

## More ways to get a wrong number

A short answer is worse than an error, because a chart adds up whatever it gets.

- **A row limit on the key cuts the answer short.** With a limit of 1,000 rows, 50,000 orders counted as 1,000. Give
  this key none.
- **So does the server's limit on streamed rows,** if you have set one.
- **A rate limit needs room.** DuckDB makes two calls for each chart, a `HEAD` and a `GET`.

## Is it fast enough?

On one laptop, a chart over all 50,000 orders took 0.5 seconds, and one over a query that had already totalled them by
month, 136 rows, took 0.2. Total in the database when you can, and keep Superset's chart cache on.

Charts, a filtered dashboard and emailed CSV and text reports all worked, with Superset 6.1.0. I did not try PNG or PDF
reports, which need a browser in the worker.

A scheduled text report, as it arrived in a test mailbox:

![An emailed report with the orders and revenue of each region](/content/images/2026/12/superset-12-report-email.png)

This is for reports on data you chose to publish. Analysts who explore freely need the database itself, and millions of
rows per chart are better delivered as files overnight.

You can run the whole thing with Docker:
[the guide](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/how-to/72-build-reports-in-superset.md) and
[the example](https://github.com/AnanthaRajuC/QueryAPIGate/tree/main/deploy/superset).

## What I'd take to the next integration

1. Check the totals against the source, not just that a chart appears.
2. Find every place an answer can be cut short without an error.
3. A component you add to translate brings its own powers. Turn off what you don't need.
4. If a secret has to sit somewhere people can write code, limit where it works.
