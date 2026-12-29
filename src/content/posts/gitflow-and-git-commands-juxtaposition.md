---
title: "Gitflow and Git commands juxtaposition"
date: 2021-05-01
updated: 2022-03-11
description: "Gitflow and Git commands juxtaposition."
tags: ["Git"]
image: "https://images.unsplash.com/photo-1560864495-a6bd2a912ca7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fGNvbXBhcmV8ZW58MHx8fHwxNjQ2OTY3NzQ0&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Coffee Geek", "url": "https://unsplash.com/@coffeegeek?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

A juxtaposition of commands used in the Gitflow strategy using a plugin vs plain vanilla git commands.

### Introduction

**Git** is software for tracking changes in any set of files, usually used for coordinating work among programmers collaboratively developing source code during software development. Its goals include speed, data integrity, and support for distributed, non-linear workflows.

### Minimum Software Requirements

- [Git](https://git-scm.com/)

### 1. Initialize

<div class="compare">
<div data-label="gitflow">

```bash
git flow init
```

</div>
<div data-label="git">

```bash
git init
git commit --allow-empty -m "Initial commit"
git checkout -b develop master
```

</div>
</div>

### 2. Connect to the remote repository

<div class="compare">
<div data-label="gitflow">

*No gitflow command*

</div>
<div data-label="git">

```bash
git remote add origin git@github.com:MYACCOUNT/MYREPO
```

</div>
</div>

### 3. Features

#### 3.1 Create a feature branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow feature start MYFEATURE
```

</div>
<div data-label="git">

```bash
git checkout -b feature/MYFEATURE develop
```

</div>
</div>

#### 3.2 Share a feature branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow feature publish MYFEATURE
```

</div>
<div data-label="git">

```bash
git checkout feature/MYFEATURE
git push origin feature/MYFEATURE
```

</div>
</div>

#### 3.3 Get latest for a feature branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow feature pull origin MYFEATURE
```

</div>
<div data-label="git">

```bash
git checkout feature/MYFEATURE
git pull --rebase origin feature/MYFEATURE
```

</div>
</div>

#### 3.4 Finalize a feature branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow feature finish MYFEATURE
```

</div>
<div data-label="git">

```bash
git checkout develop
git merge --no-ff feature/MYFEATURE
git branch -d feature/MYFEATURE
```

</div>
</div>

#### 3.5 Push the merged feature branch

<div class="compare">
<div data-label="gitflow">

*No gitflow command*

</div>
<div data-label="git">

```bash
git push origin develop
git push origin :feature/MYFEATURE  # if pushed
```

</div>
</div>

### 4. Releases

#### 4.1 Create a release branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow release start 1.2.0
```

</div>
<div data-label="git">

```bash
git checkout -b release/1.2.0 develop
```

</div>
</div>

#### 4.2 Share a release branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow release publish 1.2.0
```

</div>
<div data-label="git">

```bash
git checkout release/1.2.0
git push origin release/1.2.0
```

</div>
</div>

#### 4.3 Get latest for a release branch

<div class="compare">
<div data-label="gitflow">

*No gitflow command*

</div>
<div data-label="git">

```bash
git checkout release/1.2.0
git pull --rebase origin release/1.2.0
```

</div>
</div>

#### 4.4 Finalize a release branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow release finish 1.2.0
```

</div>
<div data-label="git">

```bash
git checkout master
git merge --no-ff release/1.2.0
git tag -a 1.2.0
git checkout develop
git merge --no-ff release/1.2.0
git branch -d release/1.2.0
```

</div>
</div>

#### 4.5 Push the merged release branch

<div class="compare">
<div data-label="gitflow">

*No gitflow command*

</div>
<div data-label="git">

```bash
git push origin master
git push origin develop
git push origin --tags
git push origin :release/1.2.0  # if pushed
```

</div>
</div>

### 5. Hotfixes

#### 5.1 Create a hotfix branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow hotfix start 1.2.1 [commit]
```

</div>
<div data-label="git">

```bash
git checkout -b hotfix/1.2.1 [commit]
```

</div>
</div>

#### 5.2 Finalize a hotfix branch

<div class="compare">
<div data-label="gitflow">

```bash
git flow hotfix finish 1.2.1
```

</div>
<div data-label="git">

```bash
git checkout master
git merge --no-ff hotfix/1.2.1
git tag -a 1.2.1
git checkout develop
git merge --no-ff hotfix/1.2.1
git branch -d hotfix/1.2.1
```

</div>
</div>

#### 5.3 Push the merged hotfix branch

<div class="compare">
<div data-label="gitflow">

*No gitflow command*

</div>
<div data-label="git">

```bash
git push origin master
git push origin develop
git push origin --tags
git push origin :hotfix/1.2.1  # if pushed
```

</div>
</div>
