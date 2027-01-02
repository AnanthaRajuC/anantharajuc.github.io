---
title: "A reference observability stack for a self-hosted estate"
date: 2027-01-02
description: "A build for a mid-size estate with no cloud services: what each component does, where it runs, what it costs, and the order to add it in."
tags: ["Reliability", "Tools"]
image: "https://images.unsplash.com/photo-1721244654394-36a7bc2da288?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "Amsterdam City Archives", "url": "https://unsplash.com/@amsterdamcityarchives"}
---

Most write-ups of a monitoring stack either list the tools or argue about pillars. This one is a build: every component, what it does, where it runs, how the data moves between them, and what each piece costs, in enough detail to copy.

It is a reference design, and it is self-hosted and open-source for a reason. The constraints below remove most of the alternatives before any design work starts. If your stack runs on a managed cloud, several decisions in this post will look strange, and the next section is why.

## The constraints it is designed for

- **Self-hosted VMs with no managed services.** No hosted metrics, no managed database, no SaaS APM. Every component is something you run, patch, size and back up yourself.
- **Hosts with no outbound internet.** An agent that phones home is not an option. Neither is pulling an image during an incident — which also means *don't prune images*, because the copy on disk is the only rollback path.
- **Infrastructure that another team owns.** Disks arrive by request. Firewall and allowlist changes go through somebody else's change window. Nothing autoscales; capacity is a conversation, not an API call.
- **A fixed host count.** Adding a machine takes weeks, so the design assumes the fleet you have.

Those four together explain the shape of everything that follows: one central observability host rather than a clustered one, pull-based collection over static targets, open-source components chosen for "runs offline and stores its own data", and a bias toward checks that work from a shell on the host.

The examples use MySQL, ClickHouse, SeaweedFS, nginx, Java services and a nightly ETL chain. Swap in whatever you run; the design doesn't depend on them. Ports are the usual defaults or common choices.

## The topology

[![Agents on the hosts, with cAdvisor only where containers run: Prometheus pulls metrics from node_exporter, cAdvisor and the service exporters, Grafana Alloy pushes logs to Loki, and Glowroot agents report to Glowroot Central, which stores to Cassandra. Grafana reads from Prometheus and Loki. Prometheus sends firing alerts to Alertmanager and on to receivers. Separately, ETL steps insert events into the analytics store, which BI reads.](/content/images/2027/01/observability-topology.svg)](/content/images/2027/01/observability-topology.svg)

Arrow direction is worth reading carefully: **metrics are pulled** (Prometheus initiates), **logs are pushed** (the log shipper initiates), **profiling is reported** (the in-process agent initiates), and **job events are written by the job itself**. Four different directions of travel, four different things that break.

## How the data actually moves

### The metrics path, one scrape interval at a time

[![Sequence of the metrics path: every scrape interval Prometheus requests metrics from node_exporter and cAdvisor and appends the samples to its write-ahead log and head block; every two hours it compacts the head into a block and truncates the log; every evaluation interval it evaluates rules and posts firing alerts to Alertmanager; Grafana queries it for each panel.](/content/images/2027/01/observability-metrics-path.svg)](/content/images/2027/01/observability-metrics-path.svg)

In words, because the sequence matters more than the picture:

1. **`node_exporter` runs on every VM**, listening on `:9100`. It reads `/proc` and `/sys` on request — it holds no state and stores nothing. No scrape, no data.
2. **`cAdvisor` runs on every VM that runs containers**, reading cgroup accounting and the container runtime. Same model: a scrape endpoint, no storage.
3. **Per-service exporters sit beside the service they describe** — `mysqld_exporter` on `:9104`, ClickHouse's own endpoint on `:9363`, SeaweedFS's on `:9324`, a small translator for the nginx status module on `:9913`.
4. **Prometheus, on the observability host, initiates everything.** It reads its job list from config, issues an HTTP `GET /metrics` to each target on the scrape interval, and appends the samples to its write-ahead log and in-memory head block.
5. **Every block range (two hours by default) the head is compacted** into a persistent block on disk and the WAL is truncated. This is the step that quietly decides whether you have history.
6. **Prometheus evaluates alert rules itself**, on its own interval, and POSTs firing alerts to Alertmanager — which groups, deduplicates and routes them to receivers. Prometheus does not notify anyone; it only decides that something is firing.
7. **Grafana queries Prometheus** with PromQL over HTTP, once per panel, when a dashboard loads or refreshes. Grafana stores no metrics. A dashboard is a saved set of queries, nothing more.

That last point is the one worth internalising: **Grafana is a window, not a store.** Every panel is a live query. If Prometheus has no samples in the window the panel asks for, the panel has nothing to draw — which is not an error state anywhere in the chain.

### Where each arrow fails silently

| Step | Looks fine when | Detect with |
| --- | --- | --- |
| Exporter → Prometheus | The exporter died, but the target was removed from config too | Targets count against host inventory |
| Scrape → WAL append | **Scrape succeeds, the write fails** (full disk). Targets page is perfect | `scrape commit failed` in the log; blocks loaded |
| Head → block compaction | Blocks are written, then immediately deleted by size retention | `blocks_loaded`, size-vs-time retention counters |
| Prometheus → Alertmanager | Rules evaluate and fire into no configured route | Trace each rule to a receiver; a deadman |
| Prometheus → Grafana | The panel renders green with no data | A freshness tile; a no-value mapping |

### The log path

1. **Grafana Alloy runs on each host**, tailing container logs and — where configured — static file paths.
2. It records its read offsets in a **positions file**, which is the one piece of state in this path and therefore the one thing worth monitoring.
3. It batches and **POSTs to Loki's push API**. Loki writes chunks and an index.
4. **Grafana queries Loki with LogQL**, as a second datasource beside Prometheus.

Failure mode specific to this path: the shipper running, positions stale. Nothing arrives, nothing errors. A truncation can also strand a shipper on a deleted inode, at which point it holds a descriptor on a file that no longer exists and ships nothing, indefinitely.

> **If you still run Promtail:** it reached end of life on 2 March 2026, and Alloy is its replacement. The path works the same way, and `alloy convert --source-format=promtail` translates the config. Alloy keeps its positions file in a different place and names its own metrics differently, so update any check that watches them.

### The profiling path

1. A **Glowroot agent is loaded into each JVM** via `-javaagent` in the container's options.
2. Agents **report to Glowroot Central** over its collector port — the agent initiates, so no scrape config is involved and nothing in Prometheus knows this layer exists.
3. Central **persists to its own Cassandra instance** — a real database, with real disk and real backup implications.
4. It is viewed through **Glowroot's own UI**, not through Grafana.

This path is entirely parallel to the other two. That independence is a feature during an incident and a liability in a capacity plan, because nothing in the metrics stack watches its datastore unless you add it.

### Where the ETL sits — and why it is the hardest layer to place

A nightly ETL chain is the part of a stack like this that confuses everyone, because it typically appears in **four** places and is fully owned by none of them.

[![The nightly ETL chain uses host and database resources, which the metrics stack sees. Its event tables, failure notifications and run logs sit outside the stack by default; a refresh-status table is updated on success.](/content/images/2027/01/observability-etl-seams.svg)](/content/images/2027/01/observability-etl-seams.svg)

Read the dotted arrows. Each is a seam:

**1. As a resource consumer, it is visible.** Its effects show up in host-level metrics — CPU, memory, disk growth — and in the database exporters: query load, connections, part counts. When the nightly chain misbehaves, *the symptoms* are in Prometheus. **The cause is not.** You can see that something hammered the disk overnight; nothing in the metrics stack can tell you which step of which pipeline.

**2. As a job, it often instruments itself — into another store.** A well-built pipeline writes structured events into the database it already talks to: start, end, duration, row counts, severity, error text. It may also keep a refresh-status table with the last success per output table. That is good instrumentation, and it lives in the analytics database rather than the metrics database, so **no dashboard or alert reads it unless you deliberately point one at it.** "The ETL has no observability" and "nothing queries the events the ETL already writes" look identical from outside. Find out which one you have: the second needs a datasource and two queries, not a project.

**3. It may have its own alerting, on its own delivery path.** If failures are reported through the application's mailer, that is entirely separate from Alertmanager, with its own failure modes and its own recipient list. Two independent alerting systems, each of which can be broken while the other looks fine.

**4. Its logs can be a third silo.** Run logs are usually files on the host. A shipper configured only for container output never sends them to Loki, so they are not searchable, not aggregated, and not off-host.

So the answer to "where does the ETL come in" is: **it is the layer that answers the highest-value question in the [question hierarchy](/five-layers-of-observability/#the-question-hierarchy) — is the data fresh? — and by default it is structurally outside every other layer in the stack.** That isn't bad design. Each channel is the obvious choice at the time: jobs write to the database they already hold a connection to, and a pipeline that can send mail sends mail.

### Bridging it, which is the cheapest work in this whole post

Three changes turn the silo into a layer, and if the pipelines already record their events, none of them require touching the pipelines:

1. **Add the analytics store as a Grafana datasource** and build two panels over the existing tables: last run per pipeline, and error rows in the last run.
2. **Add two alert rules in Grafana** against those tables — *no successful run in 26 hours*, and *any error-severity row since the last run*. They belong in Grafana because Prometheus can only evaluate its own metrics; it cannot query ClickHouse. Forward them to the same Alertmanager as everything else, so there is one delivery path rather than two. If you would rather keep every rule in Prometheus, have a small exporter publish the last-success time as a metric.
3. **Ship the run logs**, with a file source in Alloy for the pipeline's log directory, and a rotation stanza for the same path in the same change.

One caution: **before building anything on those tables, read their actual schema.** A query written from memory, or from a runbook, can name a column that doesn't exist.

And one design note: a step whose exit code reflects whether it could *send its report* rather than whether the *data was good* will fail on every run once its mail path breaks. Check what the exit status actually means before you alert on it, or you will wire up a permanent false alarm and teach everyone to ignore the channel.

## Component by component

### Prometheus — the single pull server

One Prometheus instance scrapes every agent and exporter on a fixed interval. Pull rather than push, because the targets are static, addressable, and the scrape config doubles as an inventory of what exists.

Two configuration notes that are easy to miss:

- **Time retention and size retention interact badly with a stalled write-ahead log.** Size retention budgets the whole data directory, WAL included — so if WAL truncation stalls, size retention starts deleting every block as soon as it's written. Either rely on time retention alone, or set the size budget comfortably clear of your steady-state WAL.
- **Measure your WAL write rate.** It grows with your active series and scrape interval, and it sets both your disk sizing and your expectation for how long a replay takes.

### node_exporter — on every host

`node_exporter` on `:9100`, on every host, without exception. Cheap, stable, and the foundation everything else assumes.

The coverage lesson: if you deploy agents as containers, **hosts without a container runtime silently get no OS visibility at all** — and those tend to be the oldest, most important machines. Compare scrape targets against your host inventory, not against your dashboard list.

### cAdvisor — container metrics

`cAdvisor` on each host that runs containers. Two things worth knowing before you deploy it fleet-wide:

- **It is a genuine CPU consumer** — double-digit percentages on busy hosts, not a rounding error.
- **Its container health status is not its metrics health.** An agent can report "unhealthy" indefinitely while its metrics endpoint answers perfectly. Check the endpoint, not the status, before you go chasing it during an incident.

### Per-service exporters

One per technology, each exposing that service's own notion of health:

| Service | Exporter | Port |
| --- | --- | --- |
| MySQL | `mysqld_exporter`, performance-schema collectors enabled | `:9104` |
| ClickHouse | Built in — no sidecar needed | `:9363` |
| SeaweedFS | Built into the server process | `:9324` |
| nginx | The VTS status module, plus a small exporter to translate it | `:9913` |

That last row is the one to be careful with. A bespoke exporter is often the fastest way to get a missing metric, and it becomes a component you own: **put it under the init system**, not in a shell someone ran once, and keep its source somewhere other than the volume it's reporting on.

A related trap worth designing out: if the proxy's status module keys its counters by a high-cardinality value such as the request path, the shared memory zone fills and every request starts failing the metric write. **Bound the key; don't enlarge the zone.**

### Grafana — dashboards

One Grafana instance, with Prometheus and Loki as datasources. Two conventions do most of the work of keeping dashboards honest:

- **A freshness tile, top-left on every dashboard**, showing the age of the newest sample. It answers the question every other panel silently assumes.
- **A no-value appearance on every stat panel.** By default an empty query keeps its base colour, so a dead data source renders as a wall of green. Set it in the panel defaults and inherit, rather than clicking through dozens of panels.

### Loki and Alloy — logs

Loki on the observability host; Grafana Alloy on each host with logs worth keeping.

The seam to design out: a shipper pointed at container output only, which covers containerised services and nothing else. **Any service writing to a file path ships nothing — and is usually also outside the distro's rotation config, so it's the same blind spot twice.** The fix is two small changes in two places: a file source in the shipper, and a rotation stanza for the same path. Enumerate log sources from your service list, not from your container runtime.

Operational check for this layer: the shipper's **positions file**. Offsets that stop advancing, or that point at a deleted inode after a truncation, are how you detect a shipper that is running and delivering nothing.

### Glowroot Central — JVM profiling

Glowroot agents in the Java services, reporting to a Glowroot Central collector. The thing nobody tells you: **it brings its own database.** Glowroot Central persists to Cassandra, so a full deployment means another datastore on your disk, in your capacity plan and — if you're honest — in your backup scope. Budget for it as a service, not as an agent.

It also answers the most sophisticated question in the stack ("which code path, and why") and the least frequent one, which is why it belongs last in the build order.

### Job and data outcomes

This is the layer that matters most to users and that no product provides, because it's specific to your pipelines.

Have each ETL step write **structured events into the store it already talks to**: start, end, duration, row counts, severity, errors. Separately, keep a refresh-status table with the **last success per output table**. It is the single most useful observability object in this design, because it answers "is this report's data fresh?" directly, without inference.

Two rules go with this layer:

1. **Check what your jobs already record before building instrumentation.** The answer is often "more than you'd think", and reading existing events costs far less than adding new ones.
2. **Be careful what a check step's exit code means.** A data-quality step should fail because the data is bad, not because it could not send its report. Otherwise it carries no information about data quality, and carries it loudly on every run until everyone learns to ignore it.

### Alert rules and Alertmanager

Rule files loaded by Prometheus, with severity and owning-team labels, plus the few ETL rules that Grafana evaluates; Alertmanager handles grouping and routing for both. The design has three parts, and only the first is the interesting engineering:

1. **Rules mapped to named failure modes** — disk filling, host down, replication stopped, job not run in 26 hours, data not refreshed. Written from a list of "things that have actually gone wrong", not from whatever the default dashboard exposes.
2. **A delivery path** — a receiver, routes per severity, and somewhere a human actually looks.
3. **A deadman** — an always-firing rule routed to an external heartbeat service, so that silence becomes the alarm. It is the only check that covers the pipeline end to end, including the case where part of the pipeline doesn't exist. On an offline estate this needs one exception: the observability host must be allowed one outbound route, to the heartbeat service and nothing else. If even that is refused, run the heartbeat check on a separate host, with its own way of reaching a person.

Of those, (1) is where the judgement is and (2) is where the value is. A rule with no route is a rule that fires into a page nobody opens, and that state is easy to arrive at without noticing, because from the inside everything looks configured.

## What it costs

Per host, expect a small, steady CPU cost from the OS exporter, noticeably more from the container-metrics agent on busy hosts, and a few hundred megabytes of memory for the agent set. On the central host, the metrics server's memory tracks active series rather than WAL size, while disk tracks the WAL write rate, which is the number to size from. Measure both on a few of your own hosts before you commit to a size.

The non-obvious costs are the two datastores hiding in the stack: the profiler's database and the log store's chunks. Both grow, both need retention set deliberately, and neither appears in anyone's mental model of "monitoring" until a volume fills.

## What this design leaves out

- **No SaaS anything.** Not a philosophical position — the hosts cannot reach the internet.
- **No distributed tracing.** When services are largely synchronous behind one gateway, the profiler plus structured logs answer most of the questions tracing would. This is the decision to revisit first if the architecture becomes more asynchronous.
- **No per-host dashboards or local Grafana.** One place to look.
- **No service mesh.** Not for observability alone; the operational cost is larger than the visibility gain at this size.

## The order to build it in

1. **OS metrics agent everywhere, disk alert rules, a delivery path, and a deadman.** Disk is the most common cause of every other failure in this stack, and delivery plus deadman is what makes everything downstream real.
2. **Job-outcome and freshness tables**, written by the jobs themselves. Cheapest layer to build, highest answer value, and the jobs already know.
3. **Logs from every source** — enumerated from the service list — rotated in the same pass.
4. **Per-service exporters**, with rules mapped to failure modes.
5. **Dashboards**, with freshness tiles and no-value mappings from the start.
6. **Profiling last.**

The unusual choice is the second item. Most stacks leave job outcomes until last, if they get to them at all. The only item I'd treat as non-negotiable is the first one.

## Conventions that keep it maintainable

- **Configuration in version control.** Scrape config, rule files and compose files, with history.
- **Pinned image tags.** Tracking `latest` across a monitoring stack means you cannot reproduce what you're running, and you cannot pin retroactively without first finding out what you have.
- **Exporters supervised by the init system**, with their source stored off the volume they report on.
- **Per-node alerting, never cluster averages.** One node at 90% and one at 10% average to a comfortable 50%, which describes nothing that exists.
- **A freshness tile and a no-value mapping on every dashboard** — the two cheapest honesty mechanisms available.
