---
title: "Diagrams that stay true"
date: 2026-09-17
description: "A diagram with no provenance is a rumour with arrows."
tags: ["CI/CD", "Documentation"]
image: "https://images.unsplash.com/photo-1721244654392-9c912a6eb236?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "Amsterdam City Archives", "url": "https://unsplash.com/@amsterdamcityarchives"}
---

Every infrastructure diagram starts honest. Someone draws what they believe on a whiteboard or in a drawing tool, exports a PNG, and attaches it to a wiki page. For about a week it is the best description of the system that exists.

Then a service moves, a route is added, a node is retired. The PNG doesn't change, because changing it means finding the original file, finding whoever has the licence, and re-exporting. So it decays — and the dangerous part is that it decays *invisibly*. Nothing about a confident box-and-arrow diagram tells you which boxes were verified, which were assumed, or when any of it was last true.

Here's the approach I've settled on: **derive the diagram from configuration, keep it as text in the repo, and make every box carry its evidence.**

Diagrams are one artifact in a larger set. For the rest of it, and the case for treating it all as real work, see [Documentation as an engineering deliverable](/documentation-as-a-deliverable/).

## Keep it as text, next to the docs

Mermaid in a Markdown file renders on GitHub and GitLab, in VS Code with an extension, and in most static site generators. That single property changes the economics:

- Updating a diagram is editing two lines in a text file, so it actually gets updated.
- A change shows up in a pull request as a **diff** — `NGINX -->|/newroute/| SERVICE_B` appearing in a review is an architecture change announcing itself.
- It lives in the same repo as the documents it summarises, so it moves with them.
- No licences, no "where's the source file", no export step.

```mermaid
flowchart TB
    Users(["Public users"]) -->|HTTPS 443| EDGE

    subgraph EDGE_HOST["edge host"]
        EDGE["reverse proxy<br/>(TLS termination)"]
        SPA["static frontend bundles"]
        EDGE --> SPA
    end

    subgraph POOL["gateway pool — least_conn"]
        GW1["gateway :8082"]
        GW2["gateway :8082"]
    end

    EDGE -->|"/gateway/*"| POOL
    EDGE -->|"/legacy/*"| LEGACY["legacy backend<br/>⚠ single node, no failover"]
    POOL -.registers with.-> REG["service registry"]
```

Rendered:

![The Mermaid source above, rendered: public users reach a reverse proxy on an edge host, which serves static frontend bundles and routes to a gateway pool or a single-node legacy backend; the pool registers with a service registry.](/content/images/2026/12/diagrams-request-flow.svg)

That is a readable architecture diagram and also a reviewable text file. It is not pretty in the way a hand-drawn one is. It is correct in a way a hand-drawn one cannot stay.

## Derive it from machine-readable sources

The actual rule: **if a box or an arrow cannot be traced to a file on a machine, it doesn't go in solid.**

Four sources carry most of an architecture, and between them they cover different blind spots:

| Source | What it proves |
| --- | --- |
| Reverse proxy config | Every public entry point, every route, every upstream pool and its members |
| Metrics scrape config | What the monitoring system believes exists, and on which ports |
| Compose files / unit files | What actually runs on each host, with its ports and mounts |
| Service startup config | What the services themselves connect to — the brokers, caches and stores that appear nowhere else |

The last one is the highest-yield and the least often read. Container names and proxy upstreams describe a system from the outside; the configuration services load at startup describes it from the inside, and routinely reveals components that no diagram drawn from the outside ever had.

## Generate the first pass

For the proxy layer specifically you can skip the typing. A short script turns upstream and location blocks into Mermaid nodes and edges:

```python
#!/usr/bin/env python3
"""Emit a Mermaid flowchart from nginx upstream + location blocks."""
import re, sys, pathlib

raw  = pathlib.Path(sys.argv[1]).read_text()
conf = re.sub(r"#.*", "", raw)          # drop comments, or disabled servers get counted

upstreams = {
    m.group(1): re.findall(r"server\s+([^\s;{]+)", m.group(2))
    for m in re.finditer(r"upstream\s+(\S+)\s*\{(.*?)\}", conf, re.S)
}
routes = [
    (m.group(1), m.group(2))
    for m in re.finditer(
        # skip the =, ^~ or ~ modifier so the path is captured, not the operator
        r"location\s+(?:(?:=|\^~|~\*?)\s+)?([^\s{]+)[^{]*\{[^}]*?proxy_pass\s+https?://([^;/]+)",
        conf, re.S)
]

print("flowchart TB")
print('    EDGE["reverse proxy"]')
for name, members in upstreams.items():
    label = f"{name}<br/>{len(members)} node" + ("s" if len(members) != 1 else "")
    if len(members) == 1:
        label += "<br/>⚠ no failover"
    print(f'    {name}["{label}"]')
for path, target in routes:
    node = target if target in upstreams else "n" + re.sub(r"\W", "_", target)
    if target not in upstreams:
        print(f'    {node}["{target}"]')
    print(f'    EDGE -->|"{path}"| {node}')
```

Three details in there are the difference between output you can trust and output that quietly lies. Members are matched as `[^\s;{]+` rather than an address pattern, because a pool whose servers are named by hostname otherwise reports zero nodes — and a single-server pool named that way loses its no-failover warning, which is the one thing you most wanted the script to tell you. The location pattern skips the `=`, `^~` and `~` modifiers, or an exact-match route is labelled with the operator instead of the path. And comments are stripped first, because once the member pattern is permissive enough to accept hostnames it also happily counts a commented-out `# server app-2:9000 down;` as a live node, which both inflates the count and suppresses the warning.

Even so, it is regex over a config file, not a parser, and it will mishandle anything exotic — it only sees proxied routes, so locations served from a `root` need a second pass, and an `include`d file is invisible to it. That's fine — its job is to produce a first pass that is *complete*, which is the part humans are bad at. You then read it, correct it, and add the structure a config file can't know: which boxes are a logical tier, which arrows are a fallback path, what each component is *for*.

The important property is that re-running it tells you whether reality has moved. Which leads to the next idea.

## Make the diagram a build artifact

If the diagram is generated, a CI job can regenerate it and fail when the committed version no longer matches the config it claims to describe.

```yaml
- name: Architecture diagram is current
  run: |
    ./tools/gen-diagram.py conf/proxy.conf > /tmp/generated.mmd
    diff -u diagrams/generated-routes.mmd /tmp/generated.mmd
```

This converts documentation drift from something nobody notices into a red build. Keep the generated portion in its own file and hand-maintain the rest; a check that fails for cosmetic reasons gets disabled within a month.

## Encode confidence in the notation

This is the part most diagrams skip, and it's the part that makes one trustworthy.

A diagram usually contains three kinds of claim mixed indistinguishably: things read from a config file, things inferred from strong signals, and things someone assumed. Give them different notation and say so in a legend:

> **Reading this diagram:** solid arrows are live request paths confirmed from a configuration file. Dotted arrows are inferred relationships — registration, scraping, transforms — not directly verified. Every path label is a real `location` block.

Then treat the dotted lines as a work queue: each one gets resolved into a solid line or deleted. Boxes work the same way — "likely a cache, name suggests Redis, unconfirmed" is an honest box, and far more useful than a box labelled "Redis" that turns out to be something else. Nobody is harmed by a diagram that admits what it doesn't know. People are badly misled by one that launders an inference into a certainty.

Where a measurement contradicts a box, change the box and **keep the fact that it changed**.

## One diagram per question

The instinct is to draw one diagram of everything. It produces something nobody can read, because it mixes relationship types that have nothing to do with each other.

Request flow is push, left to right, and answers "where does a user's request go". Metrics scraping is pull, and drawing it into the request diagram reverses half the arrows for reasons the reader has to hold in their head. Configuration architecture — who reads config from where, who registers with what — is a third shape entirely.

Three small diagrams, each answering one question, beat one diagram answering none. State at the top of each what question it answers.

## Date it, and keep a source log

Two short conventions do most of the work of keeping a diagram honest over time.

**Date it.** A diagram without an as-of date is a claim about *now* made by someone who was describing *then*. One line under the title: generated from these sources, on this date.

**Keep a source log** — a table recording each source you consulted, when, and what it told you:

| Date | Source | What it told us |
| --- | --- | --- |
| (date) | Proxy config + scrape config | First diagram |
| (date) | Container metrics dashboard | Added a cache tier and a CI service; corrected the log shipper's scope |
| (date) | Dashboard for the storage cluster | Added leader/follower roles — **this reading was later proved wrong, see below** |
| (date) | Live session on the storage nodes | **Corrected the topology**: one node is the sole master, the other is a volume server only |

The most valuable row in that table is the one that says a previous reading was wrong. It tells the next reader two things no clean diagram ever can: that this one is maintained by measurement rather than memory, and that dashboards can disagree with the thing they describe. A diagram whose history shows it being corrected is more trustworthy than one that has always looked certain.

## Link every box to the thing that proves it

The final move, and the one the title is about. Each box names a component; the prose document for that component is where ports, versions, config paths and caveats live. Link them.

```
    SW["object store<br/>master + volume + filer, single process"]
    click SW "../applications/storage.md" "Full detail"
```

Mermaid supports `click` for exactly this, and even where it doesn't render as a link, the diagram source carries the reference. A footer with the per-box links works as well.

Then state the hierarchy explicitly in the legend: **the source of truth for ports, paths and configuration is the linked documents, not this diagram. This is a map, not a spec.** That sentence prevents the most common failure of a good diagram — someone treating it as authoritative and acting on a detail it was never meant to carry.

## The test

One question decides whether a diagram is documentation or decoration:

> **Can a reader verify any box on it without asking me?**

If every box links to a document, every document names the file it was read from, and the diagram says when it was generated and which arrows are inferred, the answer is yes — and the diagram survives you leaving. If the answer is no, what you have is a picture of what someone believed on the day they drew it.

Which is where most infrastructure diagrams are. Not wrong, exactly. Just unfalsifiable, which is worse.
