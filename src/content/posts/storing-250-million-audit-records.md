---
title: "Storing 250 million audit records"
date: 2026-10-29
description: "When recording API calls couldn’t keep up, I moved audit records to ClickHouse. The table design, the reads that failed, and how to plan for deletion."
tags: ["ClickHouse", "Data"]
image: "https://images.unsplash.com/photo-1494264274944-1ba7d9b73135?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDR8fGNvbnRyb2x8ZW58MHx8fHwxNjQ2NjI2MzE1&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Chris Leipelt", "url": "https://unsplash.com/@cleipelt?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

I built an API gateway that records every call: who made it, which query ran, when, how many rows came back, and what
was refused. For something that sits in front of a database, that record is half the point.

Then I made the request path much faster, and the record couldn't keep up. At peak the server answered about 34,000
calls a second and stored **52% of them**. The rest were counted as dropped. The records lived in the same relational
database as the configuration, at a few hundred bytes a row with indexes.

This is what I changed, and what 250 million records taught me.

## Look at how the data behaves first

Audit records are unlike most application data. They are written once and never changed, read mostly newest first,
counted in bulk, and thrown away by age. At 20,000 calls a second that is **1.7 billion records a day**.

That describes a column store. I used ClickHouse, and left everything that decides *who may do what* in the relational
database, so the new store never has a say in permissions.

## One insert, several shapes

The same record is read in different ways: a live stream wants it by ID, a history page by customer and time, a usage
report as totals. Rather than write it several times from the application, write once and let materialized views fan it
out. Simplified:

```sql
CREATE TABLE events
(
    id          UInt64 CODEC(Delta, ZSTD(1)),
    occurred_at DateTime,
    tenant      LowCardinality(String),
    caller      LowCardinality(String),
    action      LowCardinality(String),
    status      LowCardinality(String),
    entry       String CODEC(ZSTD(3))        -- the whole record, as JSON
)
ENGINE = MergeTree
PARTITION BY toStartOfHour(occurred_at)
ORDER BY id                                  -- for "everything after this ID"
TTL occurred_at + INTERVAL 24 HOUR
SETTINGS ttl_only_drop_parts = 1;

CREATE TABLE history AS events
ENGINE = MergeTree
PARTITION BY toYYYYMMDD(occurred_at)
ORDER BY (tenant, occurred_at, id)           -- for "one tenant's newest"
TTL occurred_at + INTERVAL 30 DAY;

CREATE MATERIALIZED VIEW history_mv TO history AS SELECT * FROM events;
```

Three choices do most of the work:

- **The sort key is the read.** Each table is ordered for the question it answers.
- **Retention is dropping partitions.** No nightly `DELETE` competing with inserts.
- **The writer needs one permission.** It can insert into `events` and nothing else. It cannot read a thing.

**Batch hard.** Inserting 500 rows at a time, 40 times a second, ClickHouse spent 1.6 CPU cores just merging the small
pieces. With one large insert per flush it spent 0.2.

And never let recording slow the call being recorded. The writer has a bounded queue. When it is full, records are
dropped and **counted**, so a gap is something you can see.

## The size

| At 250 million records | |
|---|---|
| One record in `events`, compressed | 13.8 bytes |
| One record in `history`, compressed | 13.7 bytes |
| Raw entries, both tables | 134 GB |
| On disk | 6.9 GB |

At 20,000 a second, that is about 24 GB a day for each copy kept.

Do your own measurement. An early test on generated records gave 24 bytes, almost twice as much. Compression depends
on how repetitive your data really is.

## The reads, and the ones that failed first

My targets were 100 ms for a page and 500 ms for a report, at the 95th percentile. Three reads missed badly on the
first attempt, at 72 million records. All three were found in ClickHouse's query log. The figures after each fix were
taken at 108 million.

**A usage report took 5 seconds.** It parsed the JSON of every record to get a few fields. Those fields became columns,
and whole minutes now come from a table of per-minute totals. Only the partial minutes at each end are counted from
individual records, so the figures stay exact. It now takes about 17 ms.

**A list of run counts took 723 ms.** It scanned a query's entire history to count it. A small table of daily counts,
filled by another materialized view, brought it to 7 ms.

**Replaying one query's events took 41 seconds.** It read the large `entry` column almost everywhere, to find one match
in 2,400 rows. Finding the matching IDs first, from the narrow columns, and then reading only those rows took it to
8.8 seconds.

At 250 million records:

| Read | p95 |
|---|---|
| Newest page of history | 12.5 ms |
| One caller's newest page | 73.6 ms |
| Usage report over 24 hours | 66.7 ms |

The second row is worth a look. History is read in widening windows: the last minute, then an hour, a day, then
everything. A busy caller is found in the first window. This test's caller had no recent records, so the query had to
widen, and it was about five times slower than at 108 million, when the same caller had recent ones.

## One more miss at full size

A client that reconnects can ask for everything it missed. Replaying all of one caller's events had a target of 10
seconds, and took 11.8.

It looked up IDs a page of 1,000 at a time. At this size each lookup cost 0.1 to 0.2 seconds of planning and index
work **whatever it found**. All 35,000 IDs came back from a single query in half a second. Fetching up to 100,000 IDs
at once cut the replay to 6.2 seconds.

A fixed cost per query is invisible on a small table. A similar replay had met the target at 108 million.

## Plan for deleting before you need it

"Audit record" sounds like something you never delete. Then somebody asks you to erase a person, and their name is in
every table.

- **Some optimisations forbid deletion.** ClickHouse's projections would have made one read much cheaper. Version 24.8
  refuses a lightweight `DELETE` on a table that has one. I did without them.
- **Summaries keep what they copy.** A security review found that free-text SQL statements had reached my hourly
  totals, which are kept for 400 days, far beyond the retention set for the records themselves. They store a hash now.

Check every table that derives from the records, not only the records.

## What these numbers rest on

- **Not 250 million real calls.** A 30-minute load test at 20,000 calls a second made the server write 36 million
  records. The rest are copies of them, shifted back in ID and time and loaded through the same views. Bytes per record
  stayed about the same as at 72 million. Load-test traffic is also more uniform than real traffic, which helps
  compression.
- **One laptop and one ClickHouse server,** not a replicated cluster.
- **Reads were timed one at a time,** 20 of each. This says nothing about many people running reports at once.
- **The load test itself lost nothing:** every call it made was recorded.

## If you are about to build one

1. Write down how the data is written, read and expired before choosing a store.
2. Order each table for the question it answers.
3. Insert in large batches, and count what you drop.
4. Test reads at the size you expect, not the size you have.
5. Decide how you will erase one person from every copy.
