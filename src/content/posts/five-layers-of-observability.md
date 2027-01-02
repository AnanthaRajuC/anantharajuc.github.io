---
title: "Five layers of observability, and the seams between them"
date: 2027-01-02
description: "You don't inherit an observability stack. You inherit five, each added to answer a question the last one couldn't, and nothing ever retired."
tags: ["Reliability"]
image: "https://images.unsplash.com/photo-1685666586493-622c826886d5?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "Phillip Flores", "url": "https://unsplash.com/@pflores"}
---

Every article about observability starts from the three pillars and a greenfield. This one starts from what you actually find when you take over a running estate: a metrics system, a log system, an application profiler, a set of job-outcome tables, and — surprisingly often — a second, older telemetry system that nobody mentions and that turns out to be the only thing watching two of your machines.

None of that is a failure of discipline. It's the natural result of each layer being added, correctly, to answer a question the existing layers couldn't. The problem isn't the layers. **It's the seams between them**, which is where every silent failure I've chased has lived.

This post is the map: what each layer answers, what it structurally cannot, and where the joins leak.

## The layers

| | Layer | Answers | Collection | Structurally blind to |
| --- | --- | --- | --- | --- |
| **L1** | Host and container metrics | Is the machine alive? CPU, memory, disk, container state | Pull, per-host agent | Anything inside the application |
| **L2** | Service metrics | Is this database/proxy/store healthy by its own measures? | Pull, per-technology exporter | Services with no exporter deployed |
| **L3** | Logs | What did it say when it happened? | Push, per-host shipper | Any log source the shipper isn't pointed at |
| **L4** | Application profiling / traces | Which code path is slow, and why? | In-process agent + its own datastore | Everything outside instrumented applications |
| **L5** | Job and data outcomes | Did last night's run succeed? Is the data fresh? | The application writes its own events | Whatever the application chose not to record |

Two things about this table matter more than its contents.

First, **the layers have different collection models** — pull, push, and self-written — and therefore different failure modes. A layer can be completely healthy by its own reckoning and delivering nothing.

Second, **the layers were acquired in roughly that order, and business relevance runs in the opposite direction.** Which brings us to the organising idea.

## The question hierarchy

Rank the questions an observability stack gets asked, by how much anybody outside the engineering team cares:

| Question | Layer | Typical coverage |
| --- | --- | --- |
| Is it up? | L1 | Excellent |
| Is it serving requests? | L2 | Good |
| Why is it slow? | L4 | Patchy |
| **Did the job succeed?** | **L5** | **Usually nothing** |
| **Is the data fresh and correct?** | **L5** | **Usually nothing** |

> Most stacks answer the first two beautifully and the last two not at all — and the last two are the ones users actually experience.

Nobody files a ticket because CPU is at 80%. They file a ticket because yesterday's numbers are missing from a report. The layer that answers *that* is the one that no vendor ships, no exporter provides, and no default dashboard contains, because it is specific to your jobs and your data.

That asymmetry is the single most useful thing I know about observability on a working estate. If you are deciding where to spend the next week, it is almost never at the top of that table.

## The seams, with four examples

### Seam 1 — the shipper covers one source class

Log shipping is usually configured against the obvious source: container stdout. That covers every containerised service and nothing else.

So a reverse proxy writing access and error logs to a file path ships nothing. And the same blind spot appears twice over, because **the same path is usually also outside the distro's log-rotation config** — packaged rotation covers the package's own directory, not wherever someone configured the service to write. The result is a log that is neither searchable nor bounded: unaggregated, unrotated, and growing, on whichever volume it happens to sit.

In one case that was the volume the metrics system ran on. **The monitoring stack's own blind spot is what broke the monitoring stack.**

*Check:* list every service that writes logs, and for each one answer two questions — is it shipped, and is it rotated? Not one question. Two.

### Seam 2 — coverage follows the deployment mechanism, not the importance

If agents are deployed as containers, then a host without a container runtime gets no OS-level visibility at all. That is a perfectly reasonable mechanism with an unreasonable consequence: **the hosts that don't fit the mechanism are invisible, and they are frequently the important ones.** The database host that was provisioned before containers existed is the one with no memory metrics.

*Check:* compare your scrape targets against your host inventory, not against your dashboards. Dashboards show you the hosts you're watching; the inventory shows you the hosts you have.

### Seam 3 — the metric exists and nobody asked the question

A replication channel can be broken for years while the exporter faithfully reports it: threads stopped, lag null, error codes populated. The data was scraped the whole time. The dashboard panel rendered it. No rule ever asked.

This is the cheapest class of gap to close and the easiest to miss, because every audit of "what do we monitor" answers *what is collected* rather than *what is evaluated*. Those are different inventories, and the second is always shorter.

*Check:* for each critical failure mode you can name, find the rule. Not the metric — the rule.

### Seam 4 — "no observability" versus "no surfacing"

An ETL chain can look completely unobserved from outside while writing structured per-step events — start, end, duration, row counts, errors — into a database table the whole time. No dashboard reads it. Nothing alerts on error rows. The runbook query that answers "did last night succeed?" is four lines of SQL that nobody had written.

That distinction changes the work entirely. "We need observability for the ETL" is a project. "We need a dashboard over the events the ETL already writes" is an afternoon.

*Check:* before building instrumentation, grep the job's code for what it already records. On an estate with in-house pipelines, the answer is frequently "more than you'd think".

## Every layer needs a liveness question asked of itself

This is the discipline that holds the stack together, and it has to be asked per layer, because each fails in its own way.

| Layer | Who watches it | The specific check |
| --- | --- | --- |
| L1/L2 metrics | A deadman alert | An always-firing rule routed to an external heartbeat service; silence is the alarm |
| Metrics retention | The TSDB itself | Blocks loaded, and whether size retention is firing while time retention never has |
| L3 shipper | Its positions file | Offsets that stop advancing, or point at a deleted inode |
| Exporters | An init system | A supervised service, not a process someone started once — and not a copy that exists only on the full disk |
| L4 profiler | Capacity and backup scope | It ships its own datastore; that's a real database on your disk, in nobody's backup plan |
| L5 job events | Last-success-per-entity | And beware a check step whose exit code reflects whether it could *report*, not whether the data was good |

The second and last rows are the two people skip, and they're the two that produce the most confident wrong answers. A metrics system that is up, scraping, and retaining nothing will render "No data" on every panel while every target shows healthy. A data-quality check that exits non-zero because its notification channel is broken carries no information about data quality at all — and carries it loudly, every run, until everyone learns to ignore it.

## Three collection models, three failure modes

| Model | Used by | Fails as |
| --- | --- | --- |
| **Pull** | Metrics | Target healthy, scrape succeeds, sample discarded on write. The targets page looks perfect. |
| **Push** | Log shipping | Agent running, positions stale. Nothing arrives and nothing errors. |
| **Self-written** | Job and data events | The application decides what success means, and sometimes it's wrong. |

Detection differs accordingly: for pull, check retention not reachability; for push, check the agent's own state file; for self-written, read the code that decides the exit status.

## Rules existing is not alerts arriving

One more seam, and the most common one: alert rules loaded and evaluating, with no delivery path configured. They appear on the rules page, they transition to firing, and they reach nobody.

The audit is an hour: for each rule, trace the route to a human. The fix is usually a config block and a receiver. And the check that catches it permanently is the deadman — an always-firing alert whose *absence* pages you, which is the only test that covers the whole pipeline end to end, including the part where the pipeline doesn't exist.

## What I'd build, in order

Starting over, I'd keep host metrics first and move job outcomes from last to second:

1. **Host metrics, disk alerts, a delivery path, and a deadman.** Disk filling is the most common cause of every other failure on this list, and delivery-plus-deadman is what makes the rest real.
2. **A job-outcome table with last-success-per-entity**, written by the jobs themselves. This answers the questions users actually ask, and it's the cheapest layer to build because the jobs already know.
3. **Logs from every source**, enumerated from the service list rather than from the container runtime — and rotated in the same pass.
4. **Service exporters** for the technologies you run, with rules mapped to named failure modes rather than to whatever the default dashboard shows.
5. **Profiling last.** It answers the most sophisticated question and the least frequent one, and it brings its own datastore to look after.

Most stacks leave job outcomes until last, if they get to them at all. The estate is better served in the order above.
