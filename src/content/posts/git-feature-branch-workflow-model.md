---
title: "Git Feature Branch Workflow Model"
date: 2020-10-13
updated: 2022-03-06
description: "This post briefly captures the process of using Feature Branch Workflow for version controlling a project."
tags: ["Git"]
image: "https://images.unsplash.com/photo-1523875194681-bedd468c58bf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fHN0cmF0ZWd5fGVufDB8fHx8MTY0NjU3ODE0NQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "JESHOOTS.COM", "url": "https://unsplash.com/@jeshoots?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly captures the process of using **Feature Branch Workflow** for version controlling a project.

### Introduction

**Git** is software for tracking changes in any set of files, usually used for coordinating work among programmers collaboratively developing source code during software development. Its goals include speed, data integrity, and support for distributed, non-linear workflows.

**Feature Branch Workflow**, the core idea behind this is that all feature development should take place in a dedicated branch instead of the master branch. This encapsulation makes it easy for multiple developers to work on a particular feature without disturbing the main codebase. It also means the master branch will never contain broken code, which is a huge advantage for continuous integration environments.

### Goals

1. Clone a remote git repository
2. Create a branch
3. Merge branch with master branch
4. Push local changes to remote repository

### Minimum Requirements

- [Git](https://git-scm.com/)

### 1. Clone a remote git repository

```bash
# clone a remote repository to a local system
git clone https://github.com/username/repository.git
```

### 2. Create a branch

```bash
# create and switch to a branch called branchName
git checkout -b branchName

# first time only: push the local branch to the remote repository,
# linking local branchName with the corresponding remote branch
git push -u origin branchName
```

### 3. Merge branch with master branch

```bash
# point local environment to master branch
git checkout master

# ensure local copy of our master branch has all latest changes from remote repository
git pull

# merge branch changes from branchName with current branch, in this case master
git merge branchName
```

### 4. Push local changes to remote repository

```bash
# push local master to remote master
git push
```

Now the local and remote master branches are up to date.
