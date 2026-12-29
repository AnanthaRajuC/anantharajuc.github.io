---
title: "The Git commands I use in a release cycle"
date: 2026-12-29
description: "The Git commands for one release on a protected main branch: the feature, the release, the tag and the follow-up."
tags: ["Git"]
image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDZ8fG5ldHdvcmt8ZW58MHx8fHwxNjQ2NjI0MDU3&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Jordan Harrison", "url": "https://unsplash.com/@jordanharrison?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

My `main` branch is protected, so nothing is committed to it directly. Every change goes through a branch and a
squash-merged pull request. A release takes three of these: the feature, the release itself, and a follow-up.

## 1. The feature branch

```bash
git checkout main && git pull
git checkout -b feat/my-feature
git status
git add -A
git commit -m "feat: my feature"
git push -u origin HEAD
gh pr create --base main
```

Once the checks pass and the pull request is squash-merged:

```bash
git checkout main && git pull
git branch -d feat/my-feature
```

## 2. The release branch

This one holds only the version bump and the changelog.

```bash
git checkout main && git pull
git checkout -b release/X.Y.Z
git add -A
git commit -m "release: X.Y.Z"
git push -u origin HEAD
gh pr create --base main
```

After the merge, tag the merged commit:

```bash
git checkout main && git pull
git log --oneline -1
git tag vX.Y.Z
git push origin vX.Y.Z
git ls-remote --tags origin vX.Y.Z
```

## 3. The follow-up branch

After the release is published, I build upgrade-test fixtures with the released version, so the next release is
tested against it. The commands are the same as for a feature, on a branch named `ci/fixtures-X.Y.Z`.

## Things worth knowing

- **A plain `git push` doesn't send your new tag.** Push it by name. I forgot once. `git ls-remote --tags` shows
  whether it reached the remote.
- **The tag push starts the release.** A GitHub Actions workflow runs on `v*` tags and publishes the package.
- **Tag after the merge, not before.** Squash-merging creates a new commit on `main`, so a tag made on the release
  branch points at a commit that isn't in `main`. My release workflow refuses such a tag.
- **`git branch -d` can refuse after a squash-merge**, because the branch's own commits never reach `main`. This
  happens once the remote-tracking branch has been pruned. Check that the pull request is merged, then use
  `git branch -D`.
- **`git push -u origin HEAD`** pushes the current branch without retyping its name.

`gh` is GitHub's command-line tool, not part of Git.
