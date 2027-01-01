---
title: "QueryAPIGate"
description: "A self-hosted gateway that turns saved SQL into REST endpoints for apps and tools for AI agents, with the same access checks on every call."
facts:
  - { label: "My role", text: "Designed, built and maintained by me" }
  - { label: "Status", text: "Beta, in active development (v0.61.0, January 2027)" }
  - { label: "Built with", text: "Python and Flask, a Rust data plane, a React and TypeScript console" }
  - { label: "License", text: "Apache-2.0" }
links:
  - { label: "Website", url: "https://queryapigate.com/" }
  - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/QueryAPIGate" }
  - { label: "Documentation", url: "https://AnanthaRajuC.github.io/QueryAPIGate/" }
---

## The problem

Useful SQL tends to be stuck where it was written: in reports, dashboards, ETL jobs and application code. Giving
another team that data usually means building and running a small backend service around one query.

AI agents make the same gap riskier. An agent that needs production data often gets a database connection, and with it
every table and every write the connection allows. The only limit is what its prompt tells it.

QueryAPIGate makes the query itself the API. You save the SQL, give its parameters types, and decide who may call it,
how often and what they may see. Apps call it over REST. Agents call it as a tool, over the Model Context Protocol
(MCP). The rules are enforced in the gateway, so an agent can't talk its way past them.

It doesn't replace an application backend. It is for when the requirement is "expose this query safely".

## Architecture

Every way in leads through the same checks, in the same order:

```text
Apps ─────── REST ────┐
AI agents ── MCP ─────┤
Dashboards ─ events ──┘
          │
          ▼
  1  Identify the caller      API key or signed token
  2  Apply limits             rate, concurrency, quota
  3  Check access             query, tables, parameters
  4  Run the query            read-only unless allowed
  5  Mask columns, cache
  6  Record the run
          │
          ▼
  PostgreSQL · MySQL · SQLite · DuckDB
  ClickHouse · MongoDB · Parquet and CSV files
```

- **The REST, MCP and events servers** are separate processes of one Python package. An agent's call is checked
  exactly as an app's is.
- **Its own state**, such as keys, saved queries and the audit log, lives in one SQLite or PostgreSQL database.
- **The rest is optional:** Redis to share limits and cached answers between instances, ClickHouse for run records at
  high volume, and a Rust process in front for speed.

A small installation is one process and one file. The other parts are added when they are needed.

## Decisions and trade-offs

The project has 43 written design records, each with the alternatives considered. These four shaped it most.

### Mask the source column, or refuse the query

Hiding a column called `email` in the result is easy to get around: `SELECT email AS e` is enough. So a masking rule
names the table column, and each output column is traced back through the SQL to where its data came from.

Replacing values was never the hard part. Knowing which output column holds what was. When a column can't be traced, the
request is refused rather than guessed at.

**The cost:** some harmless queries are refused, and have to be rewritten before a masked caller can use them.

### An agent's write waits for a person

A model can be steered by text it reads, so an agent deciding to write is a different risk from a program deciding to.
An MCP client can ask its user to confirm, but the server has no way to tell that anyone was asked.

So the approval happens in QueryAPIGate. The agent's call creates a request. A named administrator sees the SQL and the
exact values, and approves or rejects it. An approved write runs once, only with those values, and is rolled back if it
changes more rows than the query allows.

**The cost:** it is slower, on purpose. Queries that only insert a row can be marked to skip the wait.

### Python decides, Rust applies

After tuning, the gateway was still the limit, not the database, and no single hotspot explained it. I moved the busiest
path, reading a saved query, to a Rust process in front of the Python server.

The security rules did not move. Python works out what a caller may see and hands Rust a plan, and Rust stops using that
plan as soon as the key, the query or the connection changes. Anything Rust doesn't fully support, it forwards to
Python. A gap costs speed, not safety.

**The cost:** a second language to build, test and release, and writes that are slightly slower for the extra hop.
[The full story is in this post](/python-to-rust-hot-path/).

### A separate store for run records, only if you need it

Once Rust was answering calls, recording them became the limit: at peak, only about half were being saved. Run records
are written once, read newest first and deleted by age, which suits ClickHouse far better than the main database.

It is switched on by one setting, and never has a say in permissions. The
[table design and what 250 million records taught me](/storing-250-million-audit-records/) are in another post.

**The cost:** one more database to run, so small installations do without it.

## Security, performance and testing

### Security

- **Parameters are typed,** and checked before the query runs. Values written as `:name` are bound, not pasted into the
  SQL. An older `{name}` style, which does put text into the SQL, is still supported.
- **Queries are read-only by default.** PostgreSQL, MySQL, SQLite and ClickHouse are told to enforce that as well.
- **Keys are narrow:** limited to chosen queries, tables and IP addresses, with an expiry date.
- **The audit log is a signed chain,** so an edited entry shows. It can be streamed to another system for safekeeping.
- **A public [threat model](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/documentation/THREAT_MODEL.md)**
  says what each control stops, and what it doesn't.

### Performance

A simple lookup with 32 callers at once, in calls per second for each CPU core the gateway used:

| | Python | Rust in front | |
|---|---|---|---|
| PostgreSQL | 747 | 2,361 | **3.2x** |
| MySQL | 616 | 2,144 | **3.5x** |

On PostgreSQL the slowest 1% of calls went from 43 ms to 5 ms. These are from the prototype, on one laptop with the
database on the same machine, so the ratios mean more than the absolute numbers. The
[method and full results](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/documentation/PERFORMANCE_V5.md) are
published, including the cases where it didn't help.

### Testing and releases

- **Real services, not stand-ins,** where possible. CI runs against the actual databases, Redis, Keycloak and Vault, and
  those tests are not allowed to skip.
- **Python and Rust are compared call by call.** The same request goes to both, and any difference in the answer or the
  recorded history fails the build.
- **Upgrades are tested** from the previous release, and the suite also runs on the oldest dependency versions allowed.
- **Releases can be checked.** Images are signed, and images and packages carry a record of how they were built (SLSA
  Build Level 2). [How that works](/releases-people-can-verify/).

It runs from `pip`, a Docker image or a Helm chart.

## Status and limits

It is in beta and not yet 1.0. Breaking changes are rare, and always listed in the changelog. A feature stays marked
experimental until it is tested against the real thing, has had a security review if it guards access or data, and has
its limits written down.

**Still experimental:** H2, JDBC and Trino connections, live queries, webhooks, background jobs, semantic search and AWS
secrets, among others.

**Known limits:**

- **It is not a firewall.** It expects a proxy or private network in front, and a database account with only the access
  it needs.
- **Administrators can read everything** their connections can. Roles limit what most of them can change, not which
  rows they see.
- **An administrative change stands even if its audit entry can't be written.** The failure is logged loudly. A strict
  mode is designed but not built.
- **It can't stop an agent from being misled** by instructions hidden in data it is allowed to read. It limits what that
  agent can then do.
- **Without Redis, each instance counts limits on its own.**
- **The benchmarks are from one machine,** with data that fits in memory and no long-running test.

Next is the 1.0 release candidate, which freezes the API. Before 1.0 itself, I want other people to upgrade real
installations and report back.
