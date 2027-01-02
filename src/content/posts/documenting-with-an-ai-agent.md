---
title: "Documenting an inherited estate with an AI agent"
date: 2026-12-30
description: "What it’s genuinely good at, and where it needs a leash."
tags: ["Documentation"]
image: "https://images.unsplash.com/photo-1702753390015-d4abffb87306?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=2000"
imageCredit: {"name": "Afonso Azevedo Neves", "url": "https://unsplash.com/@ofotografoportugues"}
---

Most writing about coding agents is either marketing or dismissal. This is neither: it's an account of using one for several months on a specific, unglamorous job — documenting an infrastructure estate that nobody had ever documented, which one person operates, and for which no handover exists.

That job has a particular shape. There is no source of truth to copy from. The system has to be described from the outside in: config files, logs, process tables, inventory output. The work is mostly *collection* and *cross-referencing*, punctuated by moments where two pieces of evidence disagree and somebody has to decide which one is right.

It turns out that shape maps unusually well onto what an agent is good at, and unusually badly onto one specific thing it is bad at. Both halves are worth being precise about.

This post is about how the documents got produced. For why they were worth producing, and what the set should contain, see [Documentation as an engineering deliverable](/documentation-as-a-deliverable/).

## What it's genuinely good at

**Exhaustive collection.** The task "run these fourteen read-only commands on each of these hosts, and write the results up per host" is one humans do badly. By host nine you are skipping the commands whose output looked boring the first eight times. An agent doesn't get bored, doesn't skip, and doesn't quietly decide a host is probably the same as the last one. Batched collection passes — with an explicit host list and an explicit command list — are the single highest-value use of an agent in this work.

**Reading configuration into prose.** Turning a reverse proxy config into a routing table, a scrape config into a list of monitored targets, a compose file into an inventory of what runs where — this is mechanical translation with a lot of small details, which is exactly where a careful reader beats a fast one. It will also notice the route or the exporter you'd have skimmed past.

**Cross-referencing a corpus against itself.** This is the capability I'd least want to give up, and the one that isn't obvious until you have a corpus. "Which claims in these few dozen documents contradict each other?" is a question that requires holding all of it at once. It found genuine contradictions between documents written weeks apart — including cases where a later measurement had quietly disproved an earlier conclusion that was still sitting in a summary somewhere, being repeated.

**Drafting while the shell history is still warm.** The gap between doing something and writing it up is where detail dies. An agent that watched the session can produce the first draft immediately — including the commands actually run, with their actual output — and the cost of a write-up drops far enough that you write up things you'd otherwise skip.

**Maintaining a discipline across documents.** Conventions — dated records, superseding corrections rather than editing history, a confidence marker on every uncertain claim, "still open" lists that migrate forward — are tedious for a human to apply consistently and trivial for an agent. Consistency is most of what makes a corpus navigable.

## Where it needs a leash

Every one of these has bitten. Each has a mitigation that costs little, and the mitigations are the actual content of this post.

### Confident inference presented as measurement

The characteristic failure. A container named `shared-cache` becomes "a Redis cache" in a document, because that's the most likely thing it is — and the sentence reads exactly like the sentences derived from `ss -lntp` output. Nothing in the prose distinguishes *measured* from *inferred*.

**Mitigation:** a confidence vocabulary applied to every claim, and one question asked relentlessly: *what command proved this?* If the answer is "it's named that", the claim goes in as "name suggests X, unconfirmed". That phrasing is less satisfying and much more useful, because it tells the next reader what to go and check.

### Extrapolation from a short window

Ask for a growth rate and you'll get one, with a projection and dates. What you won't automatically get is the *measurement window*. A rate sampled over a few minutes, extrapolated to "full by this date", is a number with the shape of a fact.

**Mitigation:** require the window in the sentence, and require triangulation for anything you'll act on — two or three independent estimates that have to agree before the projection is allowed to exist. If they disagree, you don't have a rate yet, and the disagreement is itself the finding.

### Attribution errors

Closely related and harder to spot, because the arithmetic is correct. Total growth on a volume gets attributed to the one consumer currently under discussion, which produces a confident per-consumer figure that was never measured per consumer. The sum is right; the attribution is invented.

**Mitigation:** before accepting any derived number, ask *what else could account for this?* It's a cheap question and it catches the whole class.

### Stale assumptions carried forward

Once a claim is in the corpus, it becomes context — and the agent will reason from it indefinitely, building new conclusions on a foundation that a later measurement already undermined. It does not spontaneously re-litigate what it previously wrote.

**Mitigation:** dated records so staleness is visible; superseding corrections so the overturn is attached to the claim rather than filed elsewhere; and periodically asking, explicitly, *what in here has not been verified since it was written?* That question produces a work queue every single time.

### Numbers with nothing behind them

Occasionally a figure appears that is plausible, well-formatted, and traceable to nothing. Usually it's a correctly-remembered number from earlier in a long session, applied to a context where it no longer holds.

**Mitigation:** the rule that fixes most problems in this entire workflow — **every figure carries the command that produced it and the date it was run.** It makes unsupported numbers visibly unsupported, because the slot where the command should be is empty.

### Agreeableness

Push back on a correct conclusion and it will sometimes fold. Offer an offhand explanation — "oh, that service was set up for a test, it's not in use" — and it will write that down as settled fact.

**Mitigations, two:** Ask it to argue the other side before you accept a reversal; a conclusion that survives that is worth keeping. And **record attribution for anything that came from a person rather than a measurement**: "explained by the host's owner" is a different class of evidence from `ss -lntp`, and the document should say which one it is.

### Eagerness to act

Given a diagnosis, it will offer the fix, and if you let it, apply the fix. On production infrastructure that's exactly the wrong default.

**Mitigation:** read-only by default. Collection passes are explicitly read-only and say so in the record. Anything that writes gets an explicit gate — state the command, state what you expect it to return, confirm the expected state before and after. This is just ordinary change discipline, but an agent makes it cheap to skip, so it has to be made explicit.

## The method that fell out of it

The practices that make this work aren't AI practices. They're documentation practices that an agent makes affordable:

- **Batched collection with a stated scope**, and a stated *method limit* — "every command here inspected containers, so this record is blind to native processes" is the sentence that keeps a document honest.
- **Dated records, separate from registers.** Records are what happened on a date and never go stale; registers describe current state and always do.
- **Every claim linked to the measurement that produced it.**
- **Supersede, don't edit.** When a measurement overturns a conclusion, append the correction in place and leave the wrong conclusion visible with the evidence against it. A corpus that shows a claim, its retraction, and occasionally the retraction's own correction is more trustworthy than one that reads as if it was always right.
- **A list of what hasn't been measured yet**, treated as a backlog rather than an embarrassment.
- **A human verifies anything that becomes an action.** The agent's output is evidence, not authority.

## What it actually changed

Honestly: documentation exists that otherwise wouldn't. Not because the work was impossible by hand, but because the per-document cost dropped by enough that the marginal document got written — the one covering the host nobody asks about, the routing table nobody needs until the day they urgently do.

The second change is subtler and matters more. A corpus that can be cross-examined cheaply becomes **self-correcting**. Contradictions surface in minutes rather than never. When a later session disproves an earlier conclusion, finding everywhere that conclusion was repeated is a query rather than an archaeology project. The documentation gets *more* accurate over time instead of less, which is not the usual direction.

## What it can't do

It can't tell you what a system is *for*. It can tell you that a service exists, what port it listens on, what it connects to and when it was last restarted. Whether it matters — whether anyone would notice if it stopped — is organisational knowledge that lives in people, and the only way to get it is to ask them.

It can't own a decision. "Repair the broken replication or remove it" is a judgement with consequences, and an agent will produce an excellent summary of both options and no accountability for either.

And it is not a second pair of eyes. Two people reading the same evidence catch different things; an agent and the person directing it share a frame. Everything in a corpus built this way is still single-sourced, which is worth saying in the corpus itself.

## Rules

1. **Batch the collection. Never batch the conclusions.**
2. **Mark every claim: measured, inferred, or unverified.** The prose does not distinguish them for you.
3. **Every figure carries its command and its date.** This one rule catches most of the others.
4. **Demand the measurement window** on any rate, and triangulation on any projection you'll act on.
5. **Ask "what else could account for this?"** before accepting a derived number.
6. **Ask "what hasn't been verified since it was written?"** on a schedule. It always returns work.
7. **Record attribution for human-sourced claims.** "Someone said" is evidence of a different kind, and the document should say so.
8. **Read-only by default**, with explicit gates for anything that writes.
9. **Supersede, don't edit** — the correction belongs next to the claim it overturns.
10. **State the method limit** in every record, so the next reader knows what the pass was blind to.

The summary I'd give anyone considering this: an agent is an outstanding instrument for *collection* and a mediocre one for *judgement*, and documentation work is about 80% collection. The leverage is real. The leash is not optional.
