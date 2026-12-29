---
title: "Gitflow Workflow Branching Model"
date: 2020-10-13
updated: 2022-03-07
description: "This post briefly captures the process of using Gitflow Workflow for version controlling a project."
tags: ["Git"]
image: "https://images.unsplash.com/photo-1523875194681-bedd468c58bf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fHN0cmF0ZWd5fGVufDB8fHx8MTY0NjU3ODE0NQ&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "JESHOOTS.COM", "url": "https://unsplash.com/@jeshoots?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

This post briefly captures the process of using **Gitflow Workflow** for version controlling a project. It is a development model introduced by [Vincent Driessen](https://nvie.com/about/) which helps form an elegant mental model that is easy to comprehend and allows team members to develop a shared understanding of the branching strategy and releasing management processes.

Read more about the model here, <https://nvie.com/posts/a-successful-git-branching-model/>.

*Visual Representation of the idea behind the Gitflow Workflow:*

![](/content/images/2022/03/git-model@2x.png)

### Introduction

**Git** is software for tracking changes in any set of files, usually used for coordinating work among programmers collaboratively developing source code during software development. Its goals include speed, data integrity, and support for distributed, non-linear workflows.

**Gitflow Workflow** is a Git strategy that helps with continuous software development and implementing DevOps practices. It was first published and made popular by Vincent Driessen at nvie. The Gitflow Workflow defines a strict branching model designed around the project release. This provides a robust framework for managing larger projects.

### Goals

1. Clone a remote git repository
2. Create **DEVELOP** branch
3. Create/checkout **FEATURE** branch
4. Integrate featureBranch branch with the main code-line
5. Release code from **develop** branch
6. Create a tag representing the release

### Minimum Software Requirements

- [Git](https://git-scm.com/)

### 1. Clone a remote git repository

```bash
# clone a remote git repository to a local system
git clone https://github.com/username/repository.git
```

### 2. Create the DEVELOP branch

This is the main code-line.

```bash
# create and switch to a branch called develop
git checkout -b develop

# first time only: push the local branch to the remote repository,
# linking local develop with the corresponding remote develop branch
git push -u origin develop
```

### 3. Create or check out a FEATURE branch

```bash
# create and switch to a branch called featureBranch
git checkout -b featureBranch

# add or modify files
git add .

# commit changes
git commit -m "ADD/MODIFY File/s"

# link the local branch with the corresponding remote branch
git push -u origin featureBranch
```

### 4. Integrate featureBranch with the DEVELOP branch

The **develop** branch is the main code-line.

```bash
git checkout develop
git pull
git merge featureBranch
git push
```

### 5. Release code from the develop branch

Normally code is released from a dedicated **release** branch taken from **develop**. In this case assume develop contains valid releasable code.

```bash
git checkout main
git pull
git merge develop
git push
```

### 6. Create a tag representing the release

A **tag** is a fixed label on one particular commit. It gives us the certainty of always having a point we can go back to in order to reproduce releasable code.

```bash
git tag "1.0.0.RELEASE" -m "Releasing version 1.0.0"
git push --tags
```
