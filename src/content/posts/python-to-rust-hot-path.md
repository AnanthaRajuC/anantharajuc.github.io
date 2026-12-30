---
title: "Moving a hot path from Python to Rust without changing behaviour"
date: 2026-12-06
description: "Putting a Rust data plane in front of a Python server without changing its answers: forward when in doubt, keep security rules in one place, and compare."
tags: ["Python", "Rust"]
image: "https://images.unsplash.com/photo-1633419983774-c140f6f425b0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDI5fHxidWxsZXQlMjB0cmFpbnxlbnwwfHx8fDE2NTAxMjA2ODU&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "logojackmowo Yao", "url": "https://unsplash.com/@logojackmowo?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

I maintain [QueryAPIGate](https://github.com/AnanthaRajuC/QueryAPIGate), a gateway that turns saved SQL into REST
endpoints. It is written in Python. On every call it checks the API key and what that key may do, runs the query on
PostgreSQL or MySQL, masks columns the caller shouldn't see, records the run and returns JSON.

After some tuning, the gateway was still the limit, not the database. Serving a simple lookup, one Python process used
about 1.2 CPU cores while MySQL used between 0.07 and 0.52. And there was no single hotspot to fix:

| Share of one worker's CPU | |
|---|---|
| Looking up the key, the query and the connection | 23% |
| Running the query (driver and pool) | 20% |
| Logging | 15% |
| Web server and HTTP | 14% |
| Framework, SQL checks, JSON, history | the rest |

The cost was running a request through Python at all. So I moved the whole hot path to Rust, with one rule:

> A faster path that answers differently from the old one, **including refusing differently**, is a regression.

## Don't replace the server. Stand in front of it

The Rust process, the *data plane*, listens on the public port, with the Python server behind it. It serves only the
calls it fully supports and forwards everything else unchanged: the web console, the management API, other databases,
writes, and any call using a feature it doesn't know.

```text
                      ┌── fully supported ──> Rust serves it ──> database
caller ──> data plane ┤
                      └── anything else ────> Python, as before
```

**When in doubt, forward.** Every check that decides whether Rust takes a call fails towards Python. A gap then costs
speed, not correctness. It also meant the first version could be small, and each thing it learned to serve was a
separate change with its own tests.

## Don't rewrite the security rules

The risky part of QueryAPIGate is deciding what a caller may see: which tables a query touches, and which columns must
be masked. Writing that twice would mean two implementations of the most sensitive code, forever trying to agree.

So it was written once. **Python decides, Rust applies.** When Python serves a call that Rust could have served, it
attaches a *plan* to the response in an internal header: the statement to run, how to bind the parameters, and which
columns to mask. The data plane strips the header, keeps the plan in memory, and uses it for the next such call.

A cached security decision is dangerous if the facts change. So each plan carries a SHA-256 digest of the exact rows it
was computed from: the key, the saved query and the connection. On every call Rust reads those three rows again and uses
the plan only if they digest the same. Change a grant, publish a new query version or edit a connection, and every plan
built from the old rows stops being used. There is no invalidation message to lose. Masking also depends on the
database's columns, which those rows don't show, so a plan that masks expires within a minute.

The first call of its kind pays for Python. The rest don't.

## Test the two against each other

Unit tests check what I thought of. What I needed to know was whether two programs behave the same, so the main test
asks exactly that: send the same generated call to Python directly and through the data plane, and compare the status,
the body byte for byte, the headers that matter, and the history each call leaves behind.

The calls are made to be awkward:

```python
HOSTILE = ["O'Brien", "' OR '1'='1", '\\', "\\'", '%', '_', '%s', ':id', '{id}', '--', '/*', 'é😀', '汉字', '',
           ' ', 'NULL', chr(0xbf) + "'", 'x' * 300, '1; DROP TABLE customer', '‮', '\x00', '1e400', 'nan']
```

Keys are plain, masked, restricted to some tables or to some IP addresses, rotated, expired and revoked. Partway
through a run, grants change and a query gets a new version. A failure prints the random seed and the call, so it can be
replayed exactly. Any difference fails the run, a different refusal included.
[The test is in the repository](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/dataplane/tests/test_differential.py).

One part deserved special care. Python's database drivers put parameter values into the SQL text on the client side, as
quoted literals. To behave the same, Rust has to do it too, which makes the quoting code the boundary against SQL
injection. That is what most of those hostile strings are for.

## What matching found

Matching a system exactly means learning what it really does.

- **A bug in the original.** Masking with `hash` on a PostgreSQL binary column was hashing a Python object's memory
  address instead of the value, so equal values got different codes. I found it while building test data to compare the
  two sides. There was nothing sensible for Rust to copy.
- **Hosts the web framework refuses.** A `Host` header with an empty label, such as `a..b`, gets a 400 from Python's
  framework. The data plane served it.
- **Trust that moved.** Behind the data plane, every request reached the Python server from the local machine, and
  gunicorn, which runs it, trusts local callers to say what scheme and path a request had. A client's own headers got
  that trust.

## What it didn't find

The differential test passed, and a later security review of the data plane still found real holes. Two are worth
knowing about, both fixed in 0.57.0:

- **A cached answer ignored a table restriction.** A key limited to certain tables could be served another key's cached
  result from a table it was not allowed. Python had the bug, and Rust copied it faithfully. **Two implementations
  agreeing proves they agree, not that they are right.**
- **A weaker database connection.** If a certificate file named by a connection was visible to Python but not to the
  data plane, Rust connected without verifying the server. The test environment never set things up that way.

A differential test is the best tool I know for "did I change behaviour?". It doesn't answer "was the behaviour
right?", and it only covers the configurations you build.

## The result

Decided in advance: ship only if the data plane served at least three times the calls per CPU core, with no worse
99th percentile latency and no differences. Below one and a half times, stop.

| Simple lookup, 32 callers | Python | Rust in front |
|---|---|---|
| PostgreSQL, calls per second per core | 747 | 2,361 (**3.2x**) |
| ... with metadata caching on both | 925 | 6,734 (**7.3x**)* |
| MySQL, calls per second per core | 616 | 2,144 (**3.5x**) |
| ... with metadata caching on both | 769 | 3,253 (**4.2x**) |

\* Measured at a fixed 20,000 calls a second.

The core counts include the Python processes still behind it. With the database on the same machine, the 99th
percentile was 5 to 20 times lower. There were no differences in any response or history entry over 13,500 compared
calls.

It was not faster at everything. **Writes, which are forwarded, came out at 0.8x** per core, because the extra hop
costs something and Python still does the work. And flat out, Rust served calls faster than Python could record them:
about half of the runs were lost until a
[separate store for run records](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/documentation/adr/0029-clickhouse-run-store.md)
fixed that. Speeding up one part moves the limit to the next.

The data plane shipped as experimental and became stable in 0.58.0. The numbers above are from the prototype, on one
laptop. The [design record](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/documentation/adr/0028-rust-data-plane-prototype.md)
and [full results](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/documentation/PERFORMANCE_V5.md) are in the
repository.

## If you are about to do this

1. Profile first. Port a function if one dominates, and a path if none does.
2. Put the new code in front, and forward whatever it doesn't handle.
3. Keep security decisions in one implementation.
4. Compare the two on the same requests, refusals and side effects included.
5. Decide the number that would make you stop, before you build.
6. Review it anyway. Agreement is not correctness.
