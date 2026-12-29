---
title: "What load testing taught me, mostly that my first numbers were wrong"
date: 2026-12-04
description: "Battery power, closed loops, a fast path that never ran: how my load test numbers were wrong, and a checklist to run before you believe yours."
tags: ["PostgreSQL", "MySQL", "Python"]
image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDJ8fGV4ZXJjaXNlfGVufDB8fHx8MTY0NjYyMzk0MA&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Bruno Nascimento", "url": "https://unsplash.com/@bruno_nascimento?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

I load and stress tested an API that runs saved SQL queries. A request comes in, the server checks who is calling, runs
the query against PostgreSQL or MySQL, records the call and returns JSON. It is written in Python, with an optional
faster path in Rust for the common read.

I expected to learn how fast it was. I did, eventually. Mostly I learned how many ways there are to get that number
wrong. If you only want the advice, skip to the checklist at the end.

## What this rests on

**About 27 hours of test sessions and more than 360 million requests**, between 23 October and 16 November 2026:

| What was tested | Dates | Length | Requests |
|---|---|---|---|
| PostgreSQL: throughput, latency, scaling out | 23 and 24 October | 4 h 48 min | 12 million |
| MySQL: queries joining six databases | 24 October, into the night | 5 h 11 min | 9.7 million |
| Both again, after changes | 26 October | about 6 h | 14.5 million |
| The Rust path | 27 and 28 October | about 4 h 20 min | 59 million |
| The store that records every call | 28 and 29 October | about 3 h 40 min | 164 million |
| Container image, rate limits, live updates | 30 October to 16 November | about 3 h | 108 million |

This is not one continuous run but many short ones, and much of it is tiny lookups served tens of thousands of times a
second. It says the measurements were repeated, not that the system survived a month of traffic. Later tests, up to
4 December, are not in these totals, including the ones on a copy of a real database.

## Make the machine hold still

My first results said a simple lookup ran at 368 requests a second. Later, the same code measured 743.

The first run was on battery, in a power-saving profile, with nothing pinned to a CPU core and Docker's port proxy in
the request path. All of that changed at once, so I can't say what each was worth. Power was probably most of it: an
endpoint that never touches the database doubled too.

The laptop is an Intel i7-12700H, with six performance cores and eight slower efficiency cores. Left alone, the
operating system puts your server on whichever it likes. So I fixed it:

- AC power and the `performance` power profile.
- The server on four performance cores, the database on two others, the load generator on the efficiency cores. That
  is `taskset` for a process and `--cpuset-cpus` for a container.
- No proxy between the server and the database.
- A "floor" run before and after each block: ten seconds against an endpoint that does nothing but answer. It is the
  same work every time, so if it moves, the machine moved.

That last one earned its place. Both long sessions sagged about 10% in their final hour, after 90 minutes of load.

### Heat and clock speed

The test harness noted the processor's temperature at the end of each run. Across 2,466 readings the median was 76 °C
and the range 52 to 100 °C, the chip's limit. One reading in seven was 90 °C or more.

The clock speed wasn't constant either. This is the fastest server core while scaling from one worker process to eight:

![Clock speed of the fastest server core falls from about 3.7 GHz with one worker process to 2.5 GHz with eight, in both the PostgreSQL and MySQL tests](/content/images/2026/12/load-testing-1-clock.png)

At eight workers each core ran about a third slower than the single worker's core. So a scaling curve from a laptop
bends for two reasons at once: the software, and the chip slowing as more of it gets busy. It does that by design when
several cores are active, and also because of heat. My data can't separate the two.

## One run is an anecdote

To compare two builds, I ran them in turns and rotated the order each round (A B C, then B C A, then C A B), so no
build always went first or ran hottest. Then I applied one rule: **a difference counts only if the two ranges don't
overlap.**

The number of rounds matters more than it looks. If two builds are really identical, their ranges still come out
separate by luck:

| Rounds per build | Chance of a false difference |
|---|---|
| 3 | 10% |
| 5 | under 1% |

I learned this after several three-round comparisons, and had to rerun them all.

A single run can even point the wrong way. Comparing two write modes of a store, one run of each said the opposite of
what repeated runs said.

## Closed loops flatter you

A closed-loop load test keeps N callers busy: each sends its next request when the last one answers. It is good for
finding throughput and bad for latency. When the server stalls, the load generator politely waits too. The requests it
should have sent during the stall are never sent, so they never show up as slow. This is called *coordinated omission*.

An open-loop test sends requests on a fixed schedule whatever happens, and times each from the moment it was *due*.
This is one worker process, with capacity at about 730 requests a second:

![Latency against offered load: p50 stays near 2 ms while p99 rises from 3 to 23 ms and p99.9 to 28 ms at capacity](/content/images/2026/12/load-testing-2-latency.png)

| Offered load | p50 | p99 | p99.9 |
|---|---|---|---|
| 25% | 2.0 ms | 3.0 ms | 11.0 ms |
| 50% | 1.6 ms | 2.8 ms | 8.4 ms |
| 75% | 1.5 ms | 3.8 ms | 13.5 ms |
| 90% | 1.7 ms | 11.1 ms | 21.7 ms |
| 100% | 1.9 ms | 22.7 ms | 27.8 ms |
| 110% | 664 ms | 1,584 ms | 1,607 ms |

The p50 stays flat all the way to capacity and says nothing is wrong, while the p99 rises sevenfold. Ten percent past
the limit, a queue builds and everything takes seconds. I plan for 75%.

## Watch your load generator

For the realistic tests, my load generator was a Python script with 200 worker threads. At around 1,400 requests a
second, the average number of requests in flight (the rate multiplied by the average latency) passed 200. From there
on, some of the "server latency" was requests waiting for a free thread in my own test tool.

In the other tests I used a dedicated tool and recorded its CPU use, to show it wasn't the limit. If you don't measure
the thing doing the measuring, you don't know which one you're testing.

## Count the round trips

For a tiny query, the database did its part in 0.03 ms and the whole request took 1.4 ms. Where did the time go?

I turned on statement logging in PostgreSQL and counted. Each request waited for nine round trips. Five were reads of
the server's own configuration, three of them fetching the same saved query. The other four ran the query itself:
`BEGIN`, a timeout setting, the query and `ROLLBACK`.

On one machine, round trips are cheap and easy to ignore. To make them visible, I used Linux's `netem` to delay the
database's network by 0, 0.5, 1 and 2 ms. The slope of latency against delay is the number of round trips a request
waits for.

With MySQL, the log said two statements and the slope said three. The third was a ping: the driver checked the
connection every time the code asked for a new cursor, and my code asked on every query. A ping isn't a statement, so
the log never showed it.

**The log tells you what the database was asked to do. Only timing under delay tells you what the caller waited for.**

## More threads made it slower

Each worker process ran eight threads, a sensible-looking number for something that waits on a database.

| Threads | Requests a second | p99 |
|---|---|---|
| 1 | 788 | 51.7 ms |
| 2 | 843 | 47.5 ms |
| 4 | 777 | 51.0 ms |
| 8 | 735 | 54.5 ms |

When a query takes 0.03 ms, there is almost no waiting to share, and the threads just compete for Python's global
interpreter lock. Even one thread beat eight. For slow queries the answer flips, because now there is real waiting.
The right number depends on the query, and the only way I know to find it is to try.

## Synthetic data is polite. Real data is not.

My benchmarks used generated tables and primary-key lookups, which were consistent and good for comparing builds. Then
I ran a mix of realistic queries against a copy of a large real database, with tables of millions of rows. It found
things no synthetic test could have.

**A missing index.** One query filtered on a column that had no index. It took 16 to 23 seconds, and a quarter of its
calls hit the 30-second timeout. It was about 6% of the traffic and used almost half of all server time. With the
index: about 5 ms.

**A query plan that looked fine until it wasn't.** A "newest first, give me 11" query had every index it needed. For
one set of parameters, the database chose to walk the primary key backwards, newest to oldest, expecting to find 11
matches almost at once. The matches were old. It read **5 million rows** to return 11, in 15 seconds, having estimated
about 10,000.

My first check said this query was fine. I had run `EXPLAIN` on a simplified version, selecting only the ID and leaving
off the `LIMIT`, and it used a sensible index. Only `EXPLAIN ANALYZE` on the exact statement the server sent showed the
walk. **Explain the query you run, not the one you remember.**

**One slow query takes everyone down.** A few 30-second calls occupy a fixed pool of threads, and fast queries queue
behind them. Median latency for unrelated queries went from a few milliseconds to as much as 280 ms. The Rust path
doesn't hold a thread for each request while it waits. There the same query took 13 to 30 seconds again, and the median
for everything else stayed around 2 ms. That is not immunity, as the next problem shows.

**A few bad queries a second can saturate the database.** One filter was optional. When it was left out, no index
applied and the query scanned a table of about 10 million rows. At 200 requests a second overall, about 25 of those
scans were running at once and the disk saturated. The slowest 5% of calls took seconds for every kind of query,
including ones that never touched that table.

**The damage outlives the scan.** Straight afterwards, ordinary primary-key lookups were slow too: the scans had pushed
everything useful out of the database's memory cache.

None of these were problems in the application code. All of them would have been its users' problem.

### Reading a mixed load

**A small share of traffic can set the limit for all of it.** Three queries, about 15% of the calls in one mix, could
not use the Rust path and stayed on the Python server, which also had to record every call the Rust path served. Their
median was 11 ms at 1,000 requests a second, about 75 ms at 1,250 and 2.3 seconds at 1,300. The others held under
4 ms up to 1,250. At 1,300 they rose to about 300 ms too, probably because the load tool's threads were filling up with
stuck calls, though I did not prove it.

**Is it a slow query or a slow machine?** Look at which queries are affected. A bad query hurts itself first. In one
run at the limit, the p95 rose to between 1 and 2.5 seconds for every query alike, while the medians stayed under
30 ms. That looks like pauses in the whole machine, but I had not captured system readings, so it stayed a suspicion.
Capture them.

## Check that the work was done

A throughput number is only good if the work behind it happened.

**Half the records went missing.** Flat out, the Rust path served 27,500 requests a second, and only about half of
those calls ended up recorded. The recording side couldn't keep up. I now quote the lower rate at which everything was
recorded.

**The fast path was never running.** In one long session, a wrong encryption key meant the Rust process couldn't open
the database password. It quietly passed every request to the Python process. Every check passed, every response was a
correct `200`, and nothing was logged. I lost about an hour.

**Every request failed, and the tool reported 100% success.** One run used API keys left over from an earlier setup.
All 100,035 requests were rejected with `401`, at a healthy-looking 3,300 a second. The load tool counts any answer as
a success. I threw the run away.

Status codes are worth checking, and they are not enough. Check which code served the request, how many rows were
written, and whether anything was dropped.

## What only long runs show

Most of my runs lasted 20 or 30 seconds. Some things appeared only when the load kept going.

**A spike once a minute.** The p99.9 looked healthy. Plotting the slowest request in each second showed a bump of about
75 ms every 60 seconds, when a cached copy of the database schema expired and was rebuilt while requests waited. It
only showed at p99.99, and a 30-second run could easily have missed it or called it noise.

**A 30-minute soak at 20,000 calls a second.** Every one of 35,999,897 calls was recorded, with 99% of records stored
within 13 ms.

**Slow readers lost nothing.** In two later soaks, two clients followed the live event stream, disconnecting and
resuming every few seconds. They could not keep up and fell minutes behind. Across 22,088 reconnects they still
received 47.8 million events, with none missing and none repeated. Writing kept up with the load. Reading did not.

**The disk filled quietly.** Over the five-hour MySQL session, the log of past calls reached 10.6 million entries and
6 GB, about 570 bytes a call. At 500 calls a second it would settle around 25 GB, which is a number to plan a disk
around.

## Stress finds a different kind of bug

Unit tests passed. Under load, with several processes, a background thread writing history to SQLite held the
database's write lock for up to 6 seconds, because between each row it had to win back Python's interpreter lock. Other
processes gave up waiting and threw their data away.

My first fix made a single batch faster and the problem worse. I only know because I measured under load again.

## Test the traffic shape you have

A 30-second response cache with users chosen **uniformly** from 600,000 made throughput **8% worse**. Hardly anyone
came back in time, so it paid for storing answers nobody read.

With users drawn from a **Zipf** distribution, where a few accounts call far more than the rest, the same cache answered
59% of calls, raised throughput 23% and cut the database's statements by more than half.

Same code, same cache, opposite conclusion. The load test's choice of keys decided it.

## Test the thing you ship

The same code used about 30% more CPU inside my container image than directly on the laptop. The container wasn't the
cause: the Python interpreter in the official image was built differently. Had I only benchmarked on the host, I would
have published numbers no user of the image could reproduce.

## "It's multi-threaded" is not a result

I swapped Redis for Dragonfly, a multi-threaded server that speaks the same protocol, under a rate limiter.

| | Redis 7.4 | Dragonfly 2.1 |
|---|---|---|
| One counter per request | 22,265/s | 21,600/s |
| Two counters per request | 18,473/s | 13,566/s |

Each counter was one very busy key, and a single key lives on one thread, so there was nothing to spread. Redis was not
even saturated. A workload with many keys and far more load could come out the other way. I haven't tested that.

## When you can't explain it, say so

I also load tested [Blobasaur](https://github.com/iamd3vil/blobasaur), a Redis-protocol store backed by SQLite. My
throughput came out three to five times below the figures published by people running it in production. I ruled out the
load generator, the number of cores, the disk and the data. Heat accounted for some of it: the first round of each run,
on a cool machine, was about 35% faster than the median. The rest I could not explain.

The tempting move is to find a theory and present it. The useful one is to publish what was ruled out, so that someone
who knows better can say what I missed.

## The checklist

Before you believe a load test:

1. **Is the machine stable?** Power, profile, pinned cores, temperature, and a do-nothing baseline before and after.
2. **Did you run it more than once?** Five interleaved rounds, and compare ranges, not single numbers.
3. **Is latency measured open loop?** Time each request from when it should have been sent.
4. **Is the load generator the bottleneck?** Measure its CPU and its requests in flight.
5. **What did the database do, and what did the caller wait for?** Count statements, then add network delay.
6. **Did the work happen?** Rows written, records kept, the right code path, nothing silently dropped.
7. **Is the data realistic?** Table sizes, skewed keys, optional filters left out.
8. **Did you run it long enough** to include whatever happens once a minute?
9. **Did you test what you ship?** The image, not the source tree on your laptop.
10. **What did you not test?** Write it down.

## What these numbers don't tell you

All of this comes from laptops, with the server, database and load generator sharing one machine. The network delay was
simulated, without jitter or loss. The longest soak was 30 minutes, so nothing here shows what happens over days, and I
did little on failures such as losing the database mid-run.

So don't quote my requests per second. The methods travel much better than the numbers.
