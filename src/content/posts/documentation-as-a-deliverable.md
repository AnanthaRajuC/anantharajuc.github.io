---
title: "Documentation as an engineering deliverable, not an afterthought"
date: 2027-01-01
description: "What it takes to make it one: the artifact set, the conventions, and what it cost on an estate with a bus factor of one."
tags: ["Documentation"]
image: "https://images.unsplash.com/photo-1769147339214-076740872485?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "EnCata PD", "url": "https://unsplash.com/@encatapd"}
---

Most teams treat documentation the way they treat stretching: universally endorsed, privately skipped, and only regretted at the point of injury. The usual diagnosis is discipline — people *should* write things down. I think that's wrong, and unhelpfully so. Documentation doesn't get written because it is never scoped, never reviewed, never given acceptance criteria, and never owned. It is the only output of an engineering team that is expected to appear without being planned.

This is an account of treating it as a deliverable instead, on an estate where one person held all the operational knowledge and no handover existed. What the deliverable actually consists of, what conventions make it hold its value, what it returns, and what it costs.

## 1. State the risk in terms someone can fund

"We should document more" is not a risk statement, and it does not compete for time against a feature. This does:

> If the one person who operates this estate is unavailable for two weeks, which operations can nobody perform, and what is the recovery time for each?

That question has answers, they can be enumerated, and the enumeration is uncomfortable in a productive way. It converts a vague unease into a list with owners and durations — which is the form in which risks get prioritised against everything else.

Three framings that worked better than appeals to good practice:

- **Blast radius, not inconvenience.** "Nobody else can restore this database" is a recovery-time statement about a production system, not a complaint about onboarding.
- **The cost of the control, stated.** A runbook for a given subsystem is a day of work. Compare it against the recovery time it removes. Senior people decline things with unbounded cost; they fund things with a price tag.
- **Name what is not known.** The most alarming finding in a documentation exercise is usually not a mistake, it is an absence — components nobody could account for, hosts in no inventory, jobs whose owner is unknown. An unknown you can name is a risk; an unknown you cannot is an accident waiting for a date.

## 2. What the deliverable actually contains

"Documentation" as a single word is why it never gets scoped. It is nine artifacts with different audiences, lifetimes and acceptance criteria:

| Artifact | Answers | Lifetime |
| --- | --- | --- |
| **Runbook** | "Something is broken and I have five minutes" | Living; ordered by urgency |
| **Datasheets** | "What is this machine, and what runs on it" | Living; one per host or service |
| **Registers** | "What exists across the estate" — capacity, software, addressing | Living, and **stale fast** |
| **Dated records** | "What happened on this date, and what it proved" | Permanent; never goes stale |
| **[Diagrams](/diagrams-that-stay-true/)** | "How do the pieces connect" | Generated from config, not drawn |
| **Backlog of the unmeasured** | "What do we still not know" | Living; shrinks |
| **Orientation brief** | "What must I know before I read anything else" | Living; short by design |
| **Decision log** | "Why is it like this, and what else was considered" | Permanent; append-only |
| **Known noise** | "What is permanently broken and harmless" | Living |

Separating **registers** from **records** is the structural decision that matters most. A register describes current state, so it decays the moment reality moves. A record describes what was measured on a date, so it is true forever. Mixing them produces a corpus where nothing can be trusted, because the reader can't tell which kind of claim they're looking at.

The runbook deserves one specific property: **order it by urgency, not by topic.** The first thing in the file is what you need in the first five minutes. Everything else is reference you consult *from* it. A runbook organised like a textbook is a textbook.

### The orientation brief is the highest-read, lowest-cost artifact

The last three of those artifacts are the ones I'd add to any corpus first, and the orientation brief is the one that returns the most per line written.

It is a short list — ten items, not fifty — of the **non-obvious facts that change how you read everything else**. Not an introduction, not a summary. The things that are true about this system and are *surprising*:

- every public request enters through one host, so if it is down everything is down;
- this database is refreshed nightly by dump-and-restore, not replication, whatever its hostname says;
- the app is offline-first, so there are no per-record write endpoints — a batched envelope is the only write path;
- an accepted response means queued, not applied;
- these timestamps are in one timezone and those in another.

Every one of those is a sentence. Each of them, missing, costs somebody half a day. We ended up with a version of this list at the top of the runbook, another at the top of the API reference, and a third as "behaviours worth knowing before you test this" — and those three sections are, by a distance, the most-read pages in the corpus.

The discipline is to keep it **short and surprising**. The moment it grows to forty items it becomes a reference document and stops being read at all. If an item isn't counterintuitive, it belongs in the datasheet, not here.

### The decision log answers the question documentation usually can't

"Why is it like this?" is the question a new person actually asks, and it is the one no amount of descriptive documentation answers. A state description tells you two database engines share a disk. It does not tell you that the alternative was considered, that I/O isolation was deliberately traded for capacity headroom, and that the trade was recorded *before* the work so whoever debugs contention later knows it was a choice.

One short entry per decision — context, options, decision, consequences — costs fifteen minutes and prevents two failure modes: someone "fixing" a deliberate trade-off, and someone relitigating a settled question because the reasoning was never written down. The same applies to deliberate *non*-actions: declining a large data reload, keeping a workaround, scoping a module out of testing. A decision not taken is still a decision, and it is the kind most likely to be mistaken for an oversight.

### Known noise saves the first twenty minutes of every incident

Every mature estate has components that report unhealthy, log errors continuously, or look broken while being entirely harmless. An agent whose container health check has failed for months while its metrics endpoint answers perfectly. An error flood from an experiment nobody uses.

Undocumented, each of those is a suspect in every future incident — and the thing that was already broken always looks guilty first. A single page listing *known-broken-and-harmless, with the evidence that it is harmless* is perhaps twenty lines and pays for itself the first time something real breaks.

## 3. Four conventions that make it hold value

Any of these is cheap on its own. Together they're the difference between a corpus that gets more accurate over time and one that rots.

**Every claim carries the measurement that produced it.** A number without the command and the date that produced it is an opinion with decimal places. This is the single highest-value convention, because it makes unsupported claims *visibly* unsupported — the slot where the evidence should be is empty.

**Supersede; don't edit.** When a later measurement overturns an earlier conclusion, append the correction next to the claim and leave the original visible with the evidence against it. This feels wrong the first time — surely you want the document to be *right*? But a corpus that shows a claim, its retraction, and occasionally the retraction's own correction tells the reader something no clean document can: that it is maintained by measurement rather than memory. I'd trust a document with a visible reversal over a confident one every time.

**State the method limit up front.** "Every command in this record inspected containers, so this pass is blind to native processes" is one sentence that prevents a category of wrong conclusion. Every collection method has a blind spot; naming it is what lets the next person cover it.

**Mark confidence.** Measured, inferred, unverified. Prose does not distinguish these on its own — a sentence derived from a process listing reads exactly like a sentence derived from a plausible guess. Three markers used consistently across a repo is a small vocabulary with a large effect.

## 4. How it gets produced without a dedicated project

The reason documentation loses to features is that it is imagined as a project. It works better as a by-product with a convention attached. Much of the collection here was done with an AI agent, which I cover in [Documenting an inherited estate with an AI agent](/documenting-with-an-ai-agent/).

**Collect in batches, read-only, with an explicit scope.** "These commands, on these hosts, this afternoon" produces a dated record and updates several registers at once. Batching is what makes it affordable; the alternative — documenting whatever you happened to touch — leaves exactly the gaps you'd expect.

**Write it up while the shell history is warm.** The gap between doing something and recording it is where detail dies, and the cost of a write-up rises sharply with that gap. Same-session write-ups include the commands actually run and their actual output, which is most of what makes a record useful later.

**Define "done" for operational work as including the record.** Not a separate ticket, not a follow-up — the same ticket. A change that was made and not recorded is unfinished in the same way code without tests is unfinished.

**Keep a backlog of what hasn't been measured.** An explicit "not yet collected, batched by host" list converts an unknown estate into a finite queue. It also stops the corpus from pretending to completeness it doesn't have.

**Review it like code.** Documentation in a repository, changed by pull request, means a second person reads it and the diff is the changelog. That alone promotes it from note-taking to engineering output.

## 5. The acceptance criterion

A deliverable needs a test. For this one it is:

> **Can someone who has never logged into this environment act on this?**

Not "is it comprehensive" — comprehensiveness is unmeasurable and infinite. Can a competent engineer who was not there perform the operation?

And then: **actually test it.** Hand the runbook to someone else and watch them use it, without helping. Every piece of context you find yourself wanting to supply out loud is a defect in the document. This is uncomfortable and it is the only honest measure of the whole exercise.

A corollary worth building in: mark what a second person has not verified. "Unverified by anyone but the author" is a legitimate state for a document to be in, provided it says so. The failure mode is not uncertainty; it's uncertainty presented as fact.

## 6. What it returns

Three things, in increasing order of surprise.

**The obvious one: continuity.** Operations that previously required one person's memory can be performed from a document. That is what was paid for.

**The less obvious one: the corpus finds its own errors.** Once claims are written down with their evidence, they can be cross-examined — against each other and against reality. In this estate that process overturned conclusions that had been recorded as settled, including one that had been marked *resolved* and was the opposite of true. None of those corrections required new fieldwork; they required a corpus that could be queried against itself.

**The genuinely surprising one: it finds the unknown unknowns.** Systematic collection turned up components that appeared in no inventory, no monitoring configuration and no document — including hosts nothing was watching. You cannot discover those by thinking carefully; you discover them by enumerating exhaustively, which is precisely the work a documentation pass consists of.

That third category is the argument I'd lead with next time. A documentation exercise is also an *audit*, and it finds things that no amount of architectural reasoning will.

Worth naming one more audience, because it changes what you write: some documentation goes **outward**. A defect handed to another team is a document too, and it has its own acceptance criterion — can they act on it without asking you a question? In practice that meant shipping findings as a bundle rather than a paragraph: what was sent, what came back, what the screen looked like, and the exact command that reproduces it. The same rule as everything above — the claim travels with its evidence — applied to an audience that does not share your context and cannot ask you follow-ups.

## 7. The objections, answered

**"Documentation always goes stale."** Registers do. Records don't, because they never claim to describe the present. Separate them, date everything, and treat any figure without a "measured on" date as unusable. Staleness is a property of a document *type*, not of documentation.

**"The code is the documentation."** Code describes what the system does when it runs. It does not describe which of eighteen machines it runs on, what the disk is doing, which scheduled job depends on it, what the undocumented workaround in the proxy is for, or why the replica is configured and stopped. On an operational estate, most of the state that matters is in no repository at all.

**"We don't have time."** This is usually true and usually about the wrong unit. The expensive thing is a documentation *project*. A record written in the same session as the work, from a template, with conventions already decided, is twenty minutes — and the conventions are what make it twenty minutes rather than two hours.

**"It'll be out of date before anyone reads it."** Then date it and say what it was measured from, and it remains useful as a *historical* claim. A dated record of what was true in November is evidence; an undated page claiming to describe the present is a liability.

## 8. What it costs

Honestly: more than one person's spare time, less than a project. The per-document cost falls sharply once the conventions exist, which means the real investment is deciding them — the artifact types, the markers, the supersession rule, the template. After that, the marginal document gets written, and the marginal document is where the value is. It's the page covering the host nobody asks about, and the routing table nobody needs until the day they urgently do.

The cost that is easy to miss is **review**. Documentation written and never read by a second person is half a deliverable: it's continuity for the author's future self, not for the organisation. If you can only afford one improvement, make it the review, not more pages.

## 9. If you lead a team

Eight policies, none of which require a documentation project:

1. **"Done" for operational work includes the record.** Same ticket, not a follow-up.
2. **Documentation lives in a repository and changes by pull request.** Reviewed like code, diffed like code.
3. **Separate registers from records**, and date everything in both.
4. **Every claim carries its measurement.** Make the absence of evidence visible.
5. **Test the runbook on someone who wasn't there**, and treat every verbal clarification as a defect.
6. **Keep the backlog of the unmeasured visible**, because an estate's unknowns are a risk register in disguise.
7. **Write the orientation brief first.** Ten surprising facts is a morning's work and the highest-read page you will produce.
8. **Log decisions, including the decisions not to act** — one entry, context to consequences, before the work rather than after.

The underlying shift is small and it is the whole thing: stop treating documentation as a virtue that people should display, and start treating it as an output that gets scoped, reviewed, owned and tested. Virtues are unevenly distributed. Deliverables get done.
