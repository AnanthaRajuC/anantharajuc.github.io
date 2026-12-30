---
title: "Deploying without a registry"
date: 2026-12-17
description: "How to get container images onto hosts that cannot reach the internet — and how to work out that egress is what you’re missing."
tags: ["Docker", "Linux"]
image: "https://images.unsplash.com/photo-1601631547344-1b6948ea55c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDE2fHxsb2FkaW5nfGVufDB8fHx8MTY0Njc0NDgyMw&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Bernd Dittrich", "url": "https://unsplash.com/@hdbernd?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

A deployment I did recently started as a routine version bump and turned into an afternoon of network forensics, two self-inflicted outages, and a `docker save | ssh | docker load` pipeline. The useful part was not the deployment. It was discovering that a fleet I had been pulling images to for months had quietly lost its outbound internet, and that nothing in the stack was built to notice.

This post is the diagnosis ladder, the transfer mechanics, and the handful of rules that follow from them.

## The symptom lied, and the timing was cruel

The platform team had moved the container registry to a new hostname that week. `docker login` was timing out against the new one. Everyone's first theory was obvious and wrong: *the registry move broke something*.

It was not a registry problem. The host had **no outbound internet at all**. The rename was real and entirely coincidental — the old hostname would have failed from that host just as completely.

What made this genuinely hard to see is the detail worth taking away:

> **DNS worked perfectly.**

`/etc/resolv.conf` pointed at a local stub resolver, which forwarded to internal uplink resolvers that were reachable. So every name resolved, instantly, to the correct public address. A host that resolves names feels online. Every symptom then looks service-specific: *this registry is down, this TLS handshake is failing, this login is broken.* You go and debug the service.

Name resolution and packet delivery are separate systems. In a network with internal resolvers they fail independently, and resolution failing is the loud one. The quiet one is the one that bites.

## The ladder

Each step isolates one layer, and they are ordered deliberately. Run them top to bottom on any host that cannot pull.

```bash
H=registry.example.internal; IP=203.0.113.10

getent hosts $H                                                  # 1. DNS
timeout 8 bash -c "</dev/tcp/$IP/443"                            # 2. TCP, bypassing DNS
curl -s -o /dev/null -m 15 -w "%{http_code}\n" https://$H/v2/    # 3. HTTPS to the registry
curl -s -o /dev/null -m 10 -w "%{http_code}\n" https://1.1.1.1/   # 4. any egress at all?
env | grep -i proxy                                              # 5. shell proxy
systemctl show docker --property=Environment                     # 6. daemon proxy (separate!)
ip route get $IP                                                 # 7. route
```

On the host in question: DNS returned the correct address, TCP did not connect, HTTPS returned `000` after twenty seconds, **`1.1.1.1` also returned `000`**, there was no proxy in either place, and the route existed and pointed at the gateway.

Two of those steps did all the work.

**Step 4 is the one that matters.** `curl https://1.1.1.1/` is a single line that separates "this service is unreachable" from "nothing is reachable". Everything I did before running it was wasted effort, and I ran it fourth instead of first because the story I had been handed was about a registry. If you remember one thing from this post: when a pull fails, prove you have internet before you debug the thing you were trying to reach.

**Step 6 is the one people miss.** The Docker daemon has its own proxy environment, set through a systemd drop-in, completely independent of your shell. A host can have a working proxy for `curl` and none for `docker pull`, or the reverse. Check both, always; they are different configuration surfaces that produce identical symptoms.

Then, to rule out the two remaining plausible theories:

```bash
# Is it an IP allowlist that the new registry simply isn't on yet?
for ip in <old-registry-ip> <new-registry-ip> 1.1.1.1; do
  timeout 8 bash -c "</dev/tcp/$ip/443" && echo "$ip ok" || echo "$ip no connect"
done

# Is it this host's own firewall?
iptables -S OUTPUT        # -P OUTPUT ACCEPT
nft list ruleset          # empty
ufw status                # inactive

# Is it a port policy, or everything?
dig +short @8.8.8.8 example.com     # UDP/53 out: timed out
ping <gateway>                      # 0.4 ms — internal networking is fine
traceroute -n -T -p 443 -m 8 <registry-ip>
#   1  <gateway>  0.633 ms
#   2  * * *        (and every hop after)
```

The old registry's address failed too, which killed the allowlist theory outright. UDP to a public resolver failed as well as TCP/443, which killed the port-policy theory. Packets reached the first hop and died there.

Conclusion: outbound filtering at or beyond the gateway, the host's own firewall wide open, no proxy anywhere, internal networking healthy. And since the same host had pulled images two months earlier, this was a **regression** somebody introduced, not a design.

That distinction is worth stating explicitly in whatever you write up, because it changes who owns the fix.

## The deploy script turned a network problem into two outages

Both outages that day came from four lines:

```sh
docker login <registry>
docker compose down          # <-- container destroyed here
sleep 1
docker compose up -d         # <-- needs a pull; fails
```

The first time, the compose file had been bumped to a tag that had never been pulled to that host. `down` removed the running container; `up` tried to fetch an image from a registry the host cannot reach. The service stayed down until the tag was reverted to the older one still on disk.

The second time, with the new image loaded locally but tagged under the *new* registry hostname, the same script ran against a compose file still naming the *old* hostname. Same tag, same digest, different reference string — and a reference that exists nowhere locally is a pull. Down again.

Two things make this worse than it sounds:

- **`restart: unless-stopped` does not save you.** The container was not stopped, it was *removed*. There is nothing for the restart policy to act on.
- **`down` was never necessary.** `docker compose up -d` recreates a container by itself when the image line changes. The `down` exists only to create the window.

> **Pull first. Only touch the running container once the image is in hand.**

That is the whole rule, and it costs nothing to follow even when you do have egress. A failed pull should leave you running the old version, not running nothing.

## Getting the image there

With no egress, something that *can* reach both sides has to bridge. Usually that's a laptop on a VPN — which, if it's the only machine in the picture that can reach both the registry and the hosts, is a liability worth fixing separately. It still works.

**On the bridge machine:**

```bash
docker pull  registry.example.internal/app-service:1.4.29
docker save  registry.example.internal/app-service:1.4.29 | gzip > app-1.4.29.tar.gz
sha256sum    app-1.4.29.tar.gz
rsync -avP   app-1.4.29.tar.gz root@<host>:/tmp/
```

**Use `rsync -avP`, not `scp`.** A dropped transfer resumes instead of restarting. On the slow link I was on, the first `scp` attempt died at 2% after several minutes; the rsync run moved 375 MB in six. This is the single highest-value substitution in the whole procedure.

**On the target host:**

```bash
sha256sum /tmp/app-1.4.29.tar.gz            # must match the bridge
gunzip -c /tmp/app-1.4.29.tar.gz | docker load
docker images | grep 1.4.29                 # compare the image ID
rm /tmp/app-1.4.29.tar.gz
```

**Host to host, once one of them has the image,** is much faster and needs no temp file. Note the direction — run this *on the host that needs the image*:

```bash
ssh root@<host-that-has-it> 'docker save registry.example.internal/app-service:1.4.29' | docker load
```

Two things I got wrong before I got them right:

- **Don't gzip on a LAN.** Compressing 620 MB costs more CPU time than the local link saves. Compress for the slow hop, never for the fast one.
- **Don't pipe gzip and expect resumability.** A broken pipe starts over from zero. Streaming and resumable are mutually exclusive choices; pick based on how much you trust the link.

### Verify the right thing

`docker save` / `docker load` does **not** carry the registry's `RepoDigest` across. On the destination there is no digest to compare, and if you go looking for one you'll conclude something is wrong.

Compare the **image ID**, and the tarball's **sha256** on both ends. Record both, plus the image size and its build time, in whatever you write up — an hour-old build behaving oddly is a different investigation from a six-month-old one.

And say it out loud when you do this: **sideloading bypasses your normal supply chain.** No signature verification, no admission policy, no pull audit trail. It is the right call when the alternative is a service staying down, and it is worth a line in the record and a note to whoever owns the registry.

## The pattern that would have avoided all of it

The best thing I've taken from this is a script I wrote for a different, deliberately-isolated host — one with a scheduled, time-boxed internet window:

```bash
# Run during the internet window. Pull every image the stack needs, then save
# tarballs so a second window is never required if an image is lost.
for i in $IMAGES; do docker pull "$REGISTRY/$i"; done
for i in $IMAGES; do
  f="$OUT/$(echo "$i" | tr ':/' '__').tar.gz"
  [ -f "$f" ] && continue
  docker save "$REGISTRY/$i" | gzip > "$f" || rm -f "$f"
done
```

Two details that matter more than the code: it refuses to run unless the hostname matches the intended host, and it skips any tarball it has already written so it can be re-run safely.

Treat egress as a resource that may not be there next time. If a host has it now, use it to build the local cache you'll need when it doesn't.

## Rules that fell out of this

1. **Prove you have internet before debugging the thing you couldn't reach.** One `curl` to a public address, first, every time.
2. **DNS working tells you nothing about reachability.** With internal resolvers they fail independently.
3. **Check the daemon's proxy config, not just your shell's.** Two surfaces, identical symptoms.
4. **Pull before you destroy.** `up -d` recreates on an image change; `down` only opens a window.
5. **Don't prune images while egress is down.** The old tag sitting on disk is your only rollback path, on every host. Run `docker image prune` that week and you have converted a degraded deployment into an unrecoverable one.
6. **Rollback should need nothing from the network.** If the previous image is local, rollback is a one-line edit and an `up -d`. Verify that's true *before* you need it.
7. **Never copy one host's compose file to another.** The three hosts I deployed to differed in container name, port, memory limit, JVM options, mounted volumes, compose directory *and* which config directory they bind-mount. One of them mounted a directory belonging to a differently-named service. Read each host's files.
8. **Read `.env`, not the application's defaults.** I health-checked a port taken from a framework config's `${SERVER_PORT:8086}` default when the host actually used a value set in `.env`. I read the resulting `000` as a dead service and **stopped a healthy container**. Defaults describe intent; `.env` describes reality.
9. **Deploy one host at a time, behind the load balancer, verifying each.** Obvious, and the reason there was never a moment without a serving node despite everything above.
10. **Sweep for stale registry references after a rename.** Running containers keep running on images tagged with the old hostname, so nothing breaks today. But every compose file still naming the dead registry is a service that cannot be recreated — a latent outage, waiting for the next restart. `grep -rl 'old-registry-hostname' /path/to/deployments/` and change them deliberately.

The last one is the real lesson. None of this was caused by the network losing egress. It was caused by a deployment process that assumed the network would always be there — and the network not being there is a normal Tuesday.
