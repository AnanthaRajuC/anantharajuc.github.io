---
title: "One corrupt WAL segment can delete your entire Prometheus history"
date: 2026-11-06
description: "The process is up, scraping is fine, compaction succeeds — and nothing is being retained."
tags: ["Reliability", "Docker", "Linux"]
image: "https://images.unsplash.com/photo-1644365977963-e96e883a8e74?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "Etienne Girardet", "url": "https://unsplash.com/@etiennegirardet"}
---

This is a failure mode worth knowing about before you meet it, because every surface you'd normally check says the system is healthy. Prometheus is running. Targets are up. Dashboards render. Blocks are being written on schedule. And queries for anything older than about two hours return nothing at all, estate-wide.

The cause can be a single corrupt write-ahead-log segment. Here's the mechanism, how to detect it, how to date it, and how to decide between the two repairs — which are not equally expensive.

## The mechanism

Six steps, each one unremarkable, combining into something that isn't:

1. **One WAL segment is corrupt** — a record truncated mid-write, usually by the disk filling. Every subsequent checkpoint attempt logs the same thing, every compaction cycle:

   ```
   level=ERROR source=db.go:1219 msg="compaction failed" component=tsdb
     err="WAL truncation in Compact: create checkpoint: read segments:
          corruption in segment /prometheus/wal/00018902 at 81625635: unexpected full record"
   ```

2. **Checkpoint creation reads segments forward from the last good checkpoint**, hits the bad record, and fails.

3. **WAL truncation therefore never completes.** Truncation is what deletes old segments, and it only runs after a checkpoint succeeds. So the WAL grows without bound — in this case at a measured ~18 GiB/day, dead linear, which was simply that instance's normal write volume. The rate was never the problem; the absence of deletion was.

4. **`--storage.tsdb.retention.size` budgets the whole data directory** — blocks *plus* the head, and the head includes the WAL. A 15 GB size budget against a WAL already past 120 GiB means the database is permanently, massively over budget. (That figure keeps climbing — it was 157 GiB when the repair below was run two days later, which is exactly the 18 GiB/day rate carried forward.)

5. **So size retention deletes every new block as soon as it appears.** In the logs this reads as `write block completed` followed by `Deleting obsolete block` — *same block ID, about 30 milliseconds apart.*

6. **Nothing is retained.** `prometheus_tsdb_blocks_loaded` sits at 0. The only queryable data is the current head, which spans a couple of hours. Every dashboard looking at the last hour works perfectly. Every dashboard looking at last week is empty.

The reason this hides so well is step 5's timing relative to step 2: **the WAL-truncation phase of `Compact()` runs after the block write has already succeeded.** Block compaction is genuinely healthy — blocks are written in a few seconds every cycle. If you are watching block metrics, or watching whether Prometheus is up, you see a working system.

## Detecting it

Five checks. The first one is nearly conclusive on its own.

```bash
# Quote the URLs — in zsh the ? is a glob character and an unquoted URL
# dies with "no matches found" before curl ever runs.

# 1. Is anything retained at all?
curl -s 'localhost:9090/api/v1/query?query=prometheus_tsdb_blocks_loaded'

# 2. Which retention is firing — size or time?
curl -s 'localhost:9090/api/v1/query?query=prometheus_tsdb_size_retentions_total'
curl -s 'localhost:9090/api/v1/query?query=prometheus_tsdb_time_retentions_total'

# 3. How far back does the database claim to go?
curl -s 'localhost:9090/api/v1/query?query=prometheus_tsdb_lowest_timestamp'

# 4. WAL size against the configured size budget
du -sh /path/to/prometheus/wal
curl -s 'localhost:9090/api/v1/query?query=prometheus_tsdb_retention_limit_bytes'

# 5. The error itself
docker logs prometheus 2>&1 | grep -c 'corruption in segment'
```

What the broken state looks like: `blocks_loaded` **0**; size retentions climbing while time retentions stay at **0**; `lowest_timestamp` equal to the current head's own start time rather than anything historical (note a fresh head takes its `minTime` from its first appended sample, so a target shipping stale timestamps can skew this one); a WAL an order of magnitude larger than the size budget; and the corruption error repeating on a fixed cycle.

That combination — size retention firing hard while time retention has never fired once, with zero blocks loaded — is the signature. Worth an alert rule, since it is both cheap to express and invisible otherwise:

```yaml
- alert: PrometheusRetainsNoBlocks
  expr: prometheus_tsdb_blocks_loaded == 0
  for: 4h
```

**The `for:` duration matters here.** Head compaction fires when the head spans **1.5× the 2-hour block range**, so the first persistent block appears roughly *three* hours after a process starts — meaning `blocks_loaded == 0` is the correct, healthy state on a fresh install and for the first few hours after any repair. A one-hour `for:` fires on both. Four hours clears the first compaction with margin.

The same arithmetic applies when you verify a repair, and it's easy to get wrong in the other direction: before that first compaction, `prometheus_tsdb_checkpoint_creations_total` and `prometheus_tsdb_wal_truncations_total` are both **0**, so their `_failed_total` siblings are necessarily 0 too. Zero failures out of zero attempts is not a pass — it is an inconclusive reading. Wait for the attempt counters to move, then check the failure ones.

## What it isn't

Four plausible explanations will present themselves, and each costs time. Eliminate them with one check apiece:

| Hypothesis | Check | What it looked like here |
| --- | --- | --- |
| It's in a restart loop | `docker inspect --format '{{.State.StartedAt}} {{.RestartCount}}'` | Restart count was high and **historical** — the process had run unbroken for weeks |
| The head block has grown to span weeks | `/api/v1/status/tsdb` head min/max time | Head spanned 2.7 hours, entirely normal |
| High cardinality is bloating the WAL | `/api/v1/status/tsdb` top series by metric | ~197k series, top consumers ordinary exporter metrics — nothing anomalous |
| Retention isn't configured, or is too long | Read the flags; check `time_retentions_total` | Both flags set; the time limit had never fired, which is itself the clue |

Writing these down is worth the keystrokes, because every one of them will look guilty again the next time something is wrong with your TSDB.

## Where the corruption comes from, and why it recurs

A WAL write interrupted by `ENOSPC` leaves a segment truncated mid-record. So the usual origin is: **the disk filled up.**

Which produces an unpleasant property. The disk filling corrupts the WAL; the corrupt WAL stops truncation; the unbounded WAL fills the disk again. At 18 GiB/day it doesn't take long.

> **Each disk-full event seeds the next one.**

The control that breaks that loop is not better retention tuning or a bigger disk — it's **disk alerting**, which turns the first event into a page rather than the first link in a chain. If you take one operational action from this post, make it that one.

## Date it from the filesystem, not from the process

This matters more than it sounds, because the start date determines how much history you actually lost — and the obvious evidence is misleading. The container's `StartedAt` will tempt you into attributing the corruption to whatever happened that day. It's an inference, not an observation.

The WAL directory itself answers the question, five ways:

1. **The corrupt segment is short.** Compare its size against its neighbours — 84 MB against ~134 MB tells you it was cut off mid-write.
2. **Segment cadence brackets the time.** Neighbouring segments written 10–11 minutes apart mean the bad one should have closed within minutes of the one before it. A timestamp hours later is the moment writing resumed, not the moment it broke.
3. **The last successful checkpoint carries the same second** as that final touch — it was written as space came back.
4. **The oldest retained segment** marks the point beyond which nothing was ever truncated.
5. **Count the segments against the numbering span.** If `ls | wc -l` equals `newest − oldest + 1`, then *not one segment has been truncated* since the oldest one — which dates the breakage exactly.

Then confirm directly, rather than trusting the arithmetic:

```bash
docker logs --since <suspected-date>T00:00:00 --until <next-day>T00:00:00 prometheus 2>&1 \
  | grep -c 'corruption in segment'
```

A count of zero in the window you suspected is a clean refutation. In this case the five filesystem facts moved the start date by six weeks, which changed the estimated history loss by roughly 4× — and incidentally reconciled a retention counter that hadn't added up under the wrong assumption.

## Repair: delete or replay?

There are two options and the right one depends on a single measurement.

**Prometheus self-repairs on startup.** It detects WAL corruption during replay, truncates *from the bad record onward*, and continues. So the standard advice is "restart it in a maintenance window and let it fix itself".

That advice is sound but frequently dominated, and here's the test. Find where the corruption sits **relative to the last successful checkpoint**. If the bad segment is `00018902` and the last good checkpoint is `00018895`, then a replay reads six segments successfully and discards everything after — in this case roughly 1,325 of 1,331 segments.

> **The data outcome of replaying is identical to deleting.** The only difference is spending hours reading the whole 157 GiB to arrive at the same place.

So: if the corruption sits a long way *after* the checkpoint, replay. If it sits just after it — which is typical, because the checkpoint was written at the moment of the incident — delete.

### The procedure

Preserve the evidence first, because the fix destroys it:

```bash
cd /path/to/prometheus/wal
ls -l --time-style='+%F %T' 00018902                 # the short segment
ls -l --time-style='+%F %T' | head -4                # the oldest retained
ls | wc -l                                            # count vs numbering span
cp -a 00018902 /root/prom-wal-00018902.corrupt        # somewhere on another filesystem
```

Then:

```bash
docker compose stop prometheus
rm -rf /path/to/prometheus/wal/* /path/to/prometheus/chunks_head/*
docker compose start prometheus
```

**`chunks_head/` goes with `wal/`** — they are two halves of the same head block, and a head rebuilt from an empty WAL should not inherit orphaned chunks. The glob takes the checkpoint directory too, which is intended.

What this costs you is the current head: a couple of hours of samples. Against a database that has retained no blocks at all, that is nothing.

The result, for calibration:

```
10:51:09 UTC  msg="See you next time!"
10:51:38 UTC  msg="Starting Prometheus Server" version=3.10.0
10:51:39 UTC  msg="WAL segment loaded" segment=0 maxSegment=0 duration=3.742307ms
10:51:39 UTC  msg="WAL replay completed" total_replay_duration=3.902622ms
10:51:39 UTC  msg="Server is ready to receive web requests."
```

Thirty seconds of downtime, 3.8 milliseconds of replay — against the hours a full replay of all 157 GiB would have taken for the same end state.

## Afterwards: fix the retention interaction

Deleting the WAL clears the symptom. The configuration that turned a corrupt segment into total data loss is still there.

`retention.size` budgets blocks *plus* the head, and the head includes the WAL. So any size budget that your WAL can plausibly exceed will reproduce the deletion loop the moment WAL truncation stalls again. Either drop the size limit and rely on time-based retention, or set it comfortably clear of your steady-state WAL size — which you should measure rather than guess.

One practical note: **retention flags live in the process arguments, not the config file.** `--web.enable-lifecycle` reloads configuration, not flags, so changing them means recreating the container. That belongs in a planned window, not at the end of an emergency.

## One trap on the way to the fix

Before you point `rm -rf` at a container's data directory, resolve the path:

```bash
docker volume inspect <volume> --format '{{.Mountpoint}}'
# /var/lib/docker/volumes/<volume>/_data   ← may be a symlink to another mount
readlink -f /var/lib/docker/volumes/<volume>/_data
stat -c '%d %i' /var/lib/docker/volumes/<volume>/_data /path/you/think/it/is
```

Docker prints its own metadata path and resolves nothing, and `docker inspect` on the container repeats the same unresolved value. Matching device *and* inode means one directory reached by two names. Check before destroying, not after.

## Rules

1. **Alert on `prometheus_tsdb_blocks_loaded == 0`.** It is the cheapest possible detection for total retention failure, and nothing else surfaces it.
2. **Size retention counts the WAL.** A size budget your WAL can exceed is a block-deletion loop waiting for a stalled truncation.
3. **"Prometheus is up" and "Prometheus is retaining data" are different claims.** So are "compaction succeeded" and "compaction completed" — the WAL-truncation phase runs after the block write.
4. **Date the corruption from the WAL directory**, not from the container's start time: segment size, segment cadence, checkpoint timestamp, oldest retained segment, count versus numbering span.
5. **Locate the corruption relative to the last good checkpoint** before choosing repair. If it sits just past the checkpoint, replay buys you nothing that deletion doesn't.
6. **Preserve the bad segment before destroying the WAL**, on a different filesystem.
7. **Remove `chunks_head/` with `wal/`** — same head block, two halves.
8. **Disk alerting is what breaks the loop.** The disk filling causes the corruption; the corruption refills the disk.
