---
title: "SeaweedFS capacity is not a disk-usage problem"
date: 2026-12-18
description: "Why df tells you almost nothing about whether your object store can still accept a write."
tags: ["Data", "Linux"]
image: "https://images.unsplash.com/photo-1634735717992-9359fb05f916?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDN8fHNpbG98ZW58MHx8fHwxNjYwNDY2NDgw&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "David Ireland", "url": "https://unsplash.com/@davidirelandmagnetic?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

SeaweedFS is an excellent fit for a particular shape of workload: millions of small objects, written once, read occasionally, with an S3 interface in front. It is also unusual enough in its capacity model that the instincts you bring from a filesystem or from S3 will mislead you — in a specific direction, and usually at the worst moment.

The short version: **writes stop when SeaweedFS says a node has no writable headroom, which is not the same as the disk being full, and which no `df` output will tell you.** Everything else here follows from that.

## Read the right number

A volume server exposes four capacity values, and only one of them answers "can this still take a write":

| Metric | What it is |
| --- | --- |
| `all` | Total filesystem size |
| `free` | What `df` calls *available* — already excludes the filesystem's root reserve |
| `used` | `all − free`, so it *includes* the root reserve and reads higher than `df`'s used column |
| **`avail`** | **`free − (minFreeSpacePercent × all)`** — the real writable headroom |

That last line is the one to put on a dashboard. With a 7% free-space floor on a ~490 GiB filesystem, 47 GiB of apparent free space is **12.8 GiB** of writable headroom. At a couple of gigabytes a day, that's a week, not a month.

Two traps come with this:

**`used` legitimately disagrees with `df`.** It includes the root reserve, so it can read ~25 GiB higher on a large ext4 filesystem. That is expected, not a bug, and chasing the discrepancy wastes an afternoon.

**The cluster-wide tile lies by averaging.** A "Cluster Disk Used %" of 51.8% can mean one node at 90% and another at 13%. Capacity in this system is **per node**, because a given volume lives on a given node; an average across nodes describes nothing that exists. Alert per node, on `avail`.

While you're at it, check your units. Many dashboards report base-10 GB and most documentation uses GiB; 528 GB and 491 GiB are the same volume, and several apparent discrepancies dissolve once that's accounted for.

## The provisioning arithmetic nobody does

Each volume server runs with a maximum volume count, and the master sets a size limit per volume. Multiply them:

```
volume.max × volumeSizeLimitMB = allocatable bytes on that node
```

Compare that against the actual filesystem size. If the product exceeds the disk, the node is **oversubscribed**: its volumes can never all reach their size limit, because the free-space floor trips first.

That is not a theoretical problem. A node configured for 28 volumes at 30 GB each is claiming 840 GB of a ~528 GB disk — 1.6× oversubscribed. The correct value is 16, and the difference between 28 and 16 is the difference between a store that fills predictably and one that surprises you.

Do this arithmetic on every node, on day one. It takes a minute and it is the single highest-value check in this post.

## Write placement follows writable volumes, not free space

Here's the behaviour that catches people, and it is worth understanding properly because it explains an entire class of "why is one node full while the other is empty".

SeaweedFS round-robins writes across **writable volumes**. Not across nodes, and not weighted by free space. So if one node holds eight actively-writable volumes for a collection and another holds one, incoming data lands in roughly an 8:1 ratio — and measured growth will match that ratio almost exactly. That match is how you confirm the mechanism rather than guessing at it.

The follow-on is the part that makes it persist: **the master only allocates new volumes when existing ones reach the size limit.** Until then, a node can hold a steady volume count for months while its disk grows by a hundred gigabytes, and a near-empty sibling node never receives a fair share, because the only path to placing volumes there is new-volume allocation and that never triggers.

So "we added a second node" does not mean "the load is shared". Count writable volumes per node per collection — volumes modified within the last few minutes — and you have the actual write distribution.

## Read-only is the first symptom you'll see

When the free-space floor is reached, volumes flip to read-only. You can get into a state where **every volume on a node is marked `ReadOnly: true`** — the node has stopped accepting writes entirely — while the disk still shows several percent free and nothing has crashed.

This is a good design: it protects the data rather than failing mid-write. It is also quiet. Clients see write errors, logs show nothing dramatic, and dashboards built on disk percentage show a node that looks merely busy.

`volume.list` is the authoritative check. If you monitor one thing beyond `avail`, monitor the count of read-only volumes per node.

## Moving a volume

Rebalancing is done per volume, through the admin shell, and there are two things that will stop you before you start.

**The shell needs an explicit lock.** Any mutating command fails with `need to run "lock" first to continue`. Take the lock once, do a batch, release it. It excludes other admin shells only — client reads and writes continue throughout.

**Peer addressing is the real trap.** SeaweedFS derives a peer's gRPC port as HTTP + 10000 by default. Deployments that set ports explicitly may well be running HTTP + 1000, in which case a move fails with a connection refused against a port where nothing listens:

```
error: copy volume N from <src>:18080 to <dst>:18080: rpc error: code = Unavailable
desc = ... dial tcp <src>:28080: connect: connection refused
```

The fix is the explicit `host:httpPort.grpcPort` form — the same notation the shell prints at you when it connects (`redirected to leader <host>:9333.19333`), which is a hint worth reading:

```
lock
volume.move -source <src>:18080.19080 -target <dst>:18080.19080 -volumeId <ID>
volume.list
unlock
```

**Both ends need the suffix**, and the same applies to `volume.balance` and any other peer-to-peer operation.

**Move frozen volumes, not live ones.** The first step of a move marks the source read-only. For a volume that has had no writes in three months that is a no-op; for one actively taking writes it is an outage you chose. Sort by last-modified and move the cold ones.

**Expect roughly 385 MiB/s.** A 31 GB volume takes about 90 seconds — 78 seconds of copy, a short tail-and-drain, a couple of seconds to delete the source. Transfers are *not* governed by the compaction throttle, which applies only to compaction.

### Verify after each move

1. The volume appears on the target with **byte-identical** size, file count, delete count and deleted-byte count.
2. Cluster topology totals are **unchanged** — nothing created, nothing lost.
3. Free-slot counts are arithmetically right on both nodes (`max − volumes`).
4. Deleted-file totals still sum to the same cluster-wide figure, just split differently.

One cosmetic artifact worth knowing in advance: each move decrements the cluster's *active* volume count by two while the total drops by one — the source decrements when the volume flips read-only and again on delete, and the target doesn't increment it. It's harmless, placement doesn't use that counter, and it resyncs when a volume server reconnects. But **stop immediately** if `active` drops by more than two in a single move, or if any volume disappears from the listing.

## A move rebalances. It does not create capacity.

This is the sentence to say out loud before anyone celebrates.

Moving volumes from a full node to an empty one restores writability and buys time. It does not add a byte of capacity to the cluster. If the collection's total write runway was thirty days before the move, it is thirty days after it. What changed is that half the cluster is no longer read-only.

Related, and a trap I'd flag to anyone auditing a cluster: **volume IDs are the evidence, not volume counts.** A node that has gone from three volumes to twelve looks exactly like a completed migration. Check the IDs — sequential new ones mean the master *created* them, which tells you the moves you thought happened never did.

## Things that look like fixes and aren't

| Option | Verdict |
| --- | --- |
| `volume.vacuum` | Only reclaims space held by deleted files. Measure the cluster's deleted-byte total first — if it's a few megabytes, vacuum returns a few megabytes. |
| Extending the logical volume | Only if the volume group has free extents. A fully-allocated VG needs a new physical disk attached first, which is a hypervisor change, not a shell command. |
| Releasing the filesystem's root reserve (`tune2fs -m 1`) | Genuinely viable: on a large ext4 filesystem the 5% reserve can be ~25 GiB that the storage user cannot touch. Online, instant, reversible, and it can triple `avail`. Keep it as an emergency lever — and note it is *not* needed for volume moves, which free space on the source by copying to the target. |

## What to check on a cluster you've inherited

```
weed shell -master=<master>:9333
> volume.list          # volumes per node, sizes, read-only flags, last-modified
> s3.bucket.list       # buckets, object counts, total bytes
> cluster.check        # connectivity between the pieces
```

Then read the process arguments, because in SeaweedFS the architecture is the command line:

- **`-defaultReplication`** — `000` means exactly one copy of every byte. That may be a deliberate choice; make sure it is one, and that someone knows the backup story either way.
- **`-volume.max` per node** against disk size, as above.
- **`-volumeSizeLimitMB`** on the master — the figure in the arithmetic, and the threshold that triggers new-volume allocation.
- **`-volume.minFreeSpacePercent`** — the floor that determines `avail`, and therefore when writes stop.
- **Whether master, volume server, filer and S3 gateway are one process.** Running them combined is legitimate and common, and it means one restart takes everything down together, with no master redundancy. Worth knowing before you plan maintenance, not during it.
- **The gRPC port convention**, from the listeners (`ss -lntp`), not from the docs.
- **Which write paths exist.** S3 buckets are the obvious one; volumes in the unnamed default collection mean something is writing through the filer directly, and that producer is worth identifying.
- **Retention.** If objects never expire, your capacity plan is a straight line with no ceiling.

## Rules

1. **Monitor `avail` per node, never cluster-average disk percentage.** Writes stop at `avail = 0`, not at 100% full.
2. **Do the arithmetic**: `volume.max × volumeSizeLimitMB` against disk size, on every node.
3. **Count writable volumes per node** to know your actual write distribution — placement follows volume count, not free space.
4. **Watch for read-only volumes.** They are the first symptom, and they're quiet.
5. **Take the lock, use the `host:http.grpc` address form, and move cold volumes only.**
6. **Verify byte-identical counts and unchanged topology totals** after every move.
7. **Volume IDs are the evidence, not volume counts.**
8. **Say "this rebalances, it does not add capacity"** before anyone treats the incident as closed.
9. **Read the daemon's arguments** — replication, limits and floors are all on the command line, and they are the architecture.
