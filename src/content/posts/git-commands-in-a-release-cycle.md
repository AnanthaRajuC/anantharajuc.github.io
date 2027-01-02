---
title: "The Git commands I use in a release cycle"
date: 2026-12-29
description: "The Git commands behind one real release of QueryAPIGate, on a protected main branch: the feature, the release, the tag and the follow-up."
tags: ["Git"]
image: "https://images.unsplash.com/photo-1517976487492-5750f3195933?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=2000"
imageCredit: {"name": "SpaceX", "url": "https://unsplash.com/@spacex"}
---

These are the commands I use to release [QueryAPIGate](/projects/queryapigate/), my open-source gateway that turns saved
SQL into REST endpoints and tools for AI agents. It is a Python package on PyPI with a Docker image, and I maintain it
on my own, so the routine has to be short and hard to get wrong.

Its `main` branch is protected, so nothing is committed to it directly. Every change goes through a branch and a
squash-merged pull request. A release takes three of these: the feature, the release itself, and a follow-up.

## The example: version 0.60.0

The commands below use the names from a real release, [0.60.0](https://github.com/AnanthaRajuC/QueryAPIGate/releases/tag/v0.60.0),
which went out on 15 December 2026. You can open each pull request and see what it changed:

| Step | Branch | Pull request | What it changed |
| --- | --- | --- | --- |
| Feature | `feat/steps-column-types` | [#293](https://github.com/AnanthaRajuC/QueryAPIGate/pull/293) | 22 files: typed result columns for query steps |
| Release | `release/0.60.0` | [#299](https://github.com/AnanthaRajuC/QueryAPIGate/pull/299) | 13 files: the version number, the changelog and the backlog |
| Follow-up | `ci/fixtures-0.60.0` | [#300](https://github.com/AnanthaRajuC/QueryAPIGate/pull/300) | 8 files: test data made with 0.60.0 |

This is how the three branches fit together:

<figure class="branch-map">
<div tabindex="0" role="group" aria-label="Diagram of the branches, scrolls sideways on a small screen">
<svg viewBox="0 0 780 610" role="img" aria-labelledby="branch-map-title"><title id="branch-map-title">Time runs from top to bottom, with one lane for each branch. The feature, release and follow-up branches leave main one after another, and each comes back as a single squash-merged commit: #293, #299 and #300. Each is merged on GitHub, then pulled into the local main. The tag v0.60.0 goes on the release commit, and the follow-up branch starts from it.</title>
<defs><marker id="branch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs>
<path class="lane" d="M92 68V600"/><text class="step" x="92" y="28">1. Feature</text><text class="name" x="92" y="50">feat/steps-column-types</text>
<path class="lane" d="M252 68V600"/><text class="step" x="252" y="28">2. Release</text><text class="name" x="252" y="50">release/0.60.0</text>
<path class="lane" d="M394 68V600"/><text class="step" x="394" y="28">3. Follow-up</text><text class="name" x="394" y="50">ci/fixtures-0.60.0</text>
<path class="lane" d="M512 68V600"/><text class="step" x="512" y="28">main</text>
<path class="line" marker-end="url(#branch-arrow)" d="M512.0 106.0L512.0 292.0"/><path class="line" marker-end="url(#branch-arrow)" d="M512.0 316.0L512.0 402.0"/><path class="line" marker-end="url(#branch-arrow)" d="M512.0 426.0L512.0 547.0"/><path class="line" marker-end="url(#branch-arrow)" d="M512.0 571.0L512.0 600.0"/><path class="line" marker-end="url(#branch-arrow)" d="M92.0 146.0L92.0 162.0"/><path class="line" marker-end="url(#branch-arrow)" d="M92.0 186.0L92.0 202.0"/><path class="line" marker-end="url(#branch-arrow)" d="M92.0 226.0L92.0 242.0"/><path class="line" marker-end="url(#branch-arrow)" d="M501.0 96.0L104.9 133.8"/><path class="line squash" marker-end="url(#branch-arrow)" d="M102.9 256.3L499.1 303.5"/><path class="line" marker-end="url(#branch-arrow)" d="M501.2 307.3L264.7 357.3"/><path class="line squash" marker-end="url(#branch-arrow)" d="M262.8 362.3L499.3 412.3"/><path class="line" marker-end="url(#branch-arrow)" d="M502.7 420.9L405.0 483.0"/><path class="line squash" marker-end="url(#branch-arrow)" d="M403.5 495.6L500.8 553.4"/>
<circle class="commit feature" cx="92" cy="135" r="9"/><circle class="commit feature" cx="92" cy="175" r="9"/><circle class="commit feature" cx="92" cy="215" r="9"/><circle class="commit feature" cx="92" cy="255" r="9"/>
<circle class="commit release" cx="252" cy="360" r="9"/>
<circle class="commit follow" cx="394" cy="490" r="9"/>
<circle class="commit main" cx="512" cy="95" r="9"/><circle class="commit main" cx="512" cy="305" r="9"/><circle class="commit main" cx="512" cy="415" r="9"/><circle class="commit main" cx="512" cy="560" r="9"/>
<rect class="note" x="132" y="172" width="166" height="46" rx="8"/><path class="note" d="M133 188L105 195L133 202"/><text x="215" y="191">as many commits</text><text x="215" y="209">as the feature needs</text>
<rect class="note" x="20" y="337" width="188" height="46" rx="8"/><path class="note" d="M207 353L239 360L207 367"/><text x="114" y="356">version number,</text><text x="114" y="374">changelog and backlog</text>
<rect class="note" x="160" y="467" width="184" height="46" rx="8"/><path class="note" d="M343 483L381 490L343 497"/><text x="252" y="486">test data made</text><text x="252" y="504">with the new version</text>
<rect class="note" x="552" y="277" width="222" height="56" rx="8"/><path class="note" d="M553 298L525 305L553 312"/><text class="pr" x="663" y="299">#293 merged on GitHub</text><text class="name" x="663" y="319">git pull</text>
<rect class="note" x="552" y="387" width="222" height="112" rx="8"/><path class="note" d="M553 408L525 415L553 422"/><text class="pr" x="663" y="409">#299 merged on GitHub</text><text class="name" x="663" y="429">git pull</text><rect class="tag" x="619" y="439" width="88" height="25" rx="12.5"/><text class="tag-name" x="663" y="456">v0.60.0</text><text x="663" y="485">pushing this tag publishes it</text>
<rect class="note" x="552" y="532" width="222" height="56" rx="8"/><path class="note" d="M553 553L525 560L553 567"/><text class="pr" x="663" y="554">#300 merged on GitHub</text><text class="name" x="663" y="574">git pull</text></svg>
</div>
<figcaption>Time runs from top to bottom. A dashed line is a squash merge: however many commits the branch has, <code>main</code> gets one. The merge happens on GitHub, so <code>git pull</code> brings it into your local <code>main</code> before the next step.</figcaption>
</figure>

A release usually collects several features. This was the last one to go into 0.60.0. To use the commands in your own
project, change the branch names, the messages and the version.

Each command has a comment above it. In zsh, pasting one may print `command not found: #`. The commands still run, and
[one setting stops the message](/zsh-comment-hang/).

## 1. The feature branch

```bash
# Start from an up-to-date main
git checkout main && git pull

# Create the feature branch and switch to it
git checkout -b feat/steps-column-types

# See what has changed before staging it
git status

# Stage every change, including new and deleted files
git add -A

# Record the staged changes as one commit
git commit -m "feat: query steps - typed result columns"

# Push the branch to GitHub and remember where it goes
git push -u origin HEAD

# Open a pull request from this branch into main
gh pr create --base main
```

Once the checks pass and the pull request is squash-merged:

```bash
# Bring the merged change into the local main
git checkout main && git pull

# Delete the local branch, now that its work is in main
git branch -d feat/steps-column-types
```

## 2. The release branch

This one holds only the version bump and the notes that go with it. Start with the branch:

```bash
# Start from a main that has every merged feature
git checkout main && git pull

# Create the release branch, named after the version
git checkout -b release/0.60.0
```

Then update the version. The list hardly changes: almost every QueryAPIGate release edits the same 13 files.

| What | Files | What changes |
| --- | --- | --- |
| The package | `queryapigate/__init__.py` | `__version__` |
| The Rust data plane | `dataplane/Cargo.toml`<br>`dataplane/Cargo.lock` | `version` |
| Deployment files | `deploy/helm/queryapigate/Chart.yaml`<br>`deploy/kubernetes/queryapigate.yaml`<br>`deploy/scale-out/docker-compose.yml`<br>`deploy/scale-out/.env.example` | The chart's versions, and the image tag |
| How-to guides | `how-to/30-schedule-an-export.md`<br>`how-to/32-deploy-with-docker.md`<br>`how-to/34-upgrade-safely.md`<br>`how-to/64-try-the-rust-data-plane.md` | The version in the examples |
| Release notes | `CHANGELOG.md` | The unreleased notes become a dated section, with a summary |
| Plan | `BACKLOG.md` | What shipped is marked as done |

In the first eleven, the version number is the only thing that changes:

```diff
-__version__ = "0.59.0"
+__version__ = "0.60.0"
```

Only the changelog and the backlog need any writing. The package, the data plane and the chart must all have the same
version, and a test fails if they don't, so a missed one is caught before the merge.

With the files updated, commit them and open the pull request:

```bash
# Stage the version bump and the changelog
git add -A

# Commit them with the version in the message
git commit -m "release: 0.60.0"

# Push the release branch to GitHub
git push -u origin HEAD

# Open the release pull request into main
gh pr create --base main
```

After the merge, tag the merged commit:

```bash
# Get the merged release commit
git checkout main && git pull

# Show the latest commit, to be sure it is the release
git log --oneline -1

# Put the tag on that commit
git tag v0.60.0

# Push the tag by name, which starts the release workflow
git push origin v0.60.0

# Ask GitHub whether the tag arrived
git ls-remote --tags origin v0.60.0
```

The two checks should name the same commit. For this release, `git log` shows the squash-merged pull request:

```text
ad978c42 release: 0.60.0 (#299)
```

And `git ls-remote` shows that the tag reached GitHub, pointing at that commit:

```text
ad978c426e1c5fc2a87526d568ea92f3135ff877	refs/tags/v0.60.0
```

The tag push does the rest. The release workflow started at 05:18 UTC and had published the package to PyPI and created
the GitHub release within two minutes. The Docker image took about fifteen.

## 3. The follow-up branch

The release is out, but one job can only be done now: making sure the *next* version can open what this one wrote.

People who upgrade QueryAPIGate keep their data store, with its connections, saved queries, roles and API keys. If a new
version can't read an old store, the upgrade breaks. So each release leaves behind an **upgrade fixture**: a small store
created by that release, kept in the repository, which every later version has to open in the tests.

### Why it can't be part of the release

The fixture has to come from the package people actually install, and that exists only after the tag has published it.
One made from the source tree would test what I meant to release, not what I did release.

### Making the fixture

Start with a branch, as for a feature:

```bash
# Start from the main that was just released
git checkout main && git pull

# Create the follow-up branch, named after the released version
git checkout -b ci/fixtures-0.60.0
```

Then install the published version on its own and point the generator at it:

```bash
# Create a clean environment for the released version
python -m venv /tmp/qag-0.60.0

# Install that exact version from PyPI
/tmp/qag-0.60.0/bin/pip install "queryapigate[server,postgres]==0.60.0"

# Start it, create the sample data through its API and pack the store
python tests/fixtures/stores/generate.py /tmp/qag-0.60.0/bin/queryapigate
```

The script starts 0.60.0 on an empty store and uses its API to create a connection, a saved query with two versions, a
run of that query, a role and an API key. Then it stops the server and saves two files: the store, and a list of what
should be in it. Shortened, the list looks like this:

```json
{
  "version": "0.60.0",
  "created": {
    "connection": true,
    "query v1": true,
    "query v2": true,
    "run": true,
    "role": true,
    "key": true
  },
  "skipped": []
}
```

QueryAPIGate can also keep its data in PostgreSQL and its run history in ClickHouse, so the script runs once more for
each of those.

### What the branch changes

As with the release, the list is short:

| What | Files | What changes |
| --- | --- | --- |
| The fixtures | Six files in `tests/fixtures/stores/` | A store and its list, for SQLite, PostgreSQL and ClickHouse |
| The CI settings | `.github/workflows/ci.yml` | `PREVIOUS_RELEASE` becomes `0.60.0` |
| Release notes | `CHANGELOG.md` | A line under the unreleased changes |

`PREVIOUS_RELEASE` is used by two more tests. One runs the old and new versions side by side on the same store, as
happens during a rolling upgrade. The other upgrades the Helm chart on a real cluster.

Then commit it like any other change:

```bash
# Stage the fixtures, the CI setting and the changelog
git add -A

# Commit them, naming the release they came from
git commit -m "ci: upgrade fixtures from 0.60.0"

# Push the follow-up branch to GitHub
git push -u origin HEAD

# Open the last pull request of the release
gh pr create --base main
```

For 0.60.0, this was merged 47 minutes after the tag was pushed. From then on, every change to `main` is tested against
a store that 0.60.0 really wrote.

### The step that is easy to forget

Nothing looks wrong if you skip this one: the release is out and the tests are green. I found that nine older releases
had no fixture, and nothing had failed.

So [a test now checks for it](https://github.com/AnanthaRajuC/QueryAPIGate/pull/332). It reads every released version
from the changelog and fails if one has no fixture, which means the next version bump can't be merged until the last
release's fixture is in. If a step matters and is easy to forget, make a test remember it.

## Things worth knowing

- **A plain `git push` doesn't send your new tag.** Push it by name. I forgot once. `git ls-remote --tags` shows
  whether it reached the remote.
- **The tag push starts the release.** A GitHub Actions workflow runs on `v*` tags and publishes the package.
  [Shipping a release people can verify](/releases-people-can-verify/) covers what it does.
- **Tag after the merge, not before.** Squash-merging creates a new commit on `main`, so a tag made on the release
  branch points at a commit that isn't in `main`. QueryAPIGate's release workflow refuses such a tag, and also one that doesn't match the
  package version or has no changelog section.
- **`git branch -d` can refuse after a squash-merge**, because the branch's own commits never reach `main`. This
  happens once the remote-tracking branch has been pruned. Check that the pull request is merged, then use
  `git branch -D`.
- **`git push -u origin HEAD`** pushes the current branch without retyping its name.

`gh` is GitHub's command-line tool, not part of Git.
