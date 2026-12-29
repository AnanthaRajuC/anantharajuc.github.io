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

#### Introduction

**Git** is software for tracking changes in any set of files, usually used for coordinating work among programmers collaboratively developing source code during software development. Its goals include speed, data integrity, and support for distributed, non-linear workflows.

**Gitflow Workflow** is a Git strategy that helps with continuous software development and implementing DevOps practices. It was first published and made popular by Vincent Driessen at nvie. The Gitflow Workflow defines a strict branching model designed around the project release. This provides a robust framework for managing larger projects.

#### Goals

1. Clone a remote git repository
2. Create **DEVELOP** branch
3. Create/checkout **FEATURE** branch
4. Integrate featureBranch branch with the main code-line
5. Release code from **develop** branch
6. Create a tag representing the release

#### Minimum Software Requirements

- [Git](https://git-scm.com/)

##### **STEP 1 - clone a remote git repository**

- **git clone** \
  clone a remote git repository to a local system.\
  example - **`git clone https -//github.com/username/repository.git`**

##### **STEP 2 - create **DEVELOP** branch - This is the main code-line**

1. **git checkout -b develop**\
   create and switch to a branch called **develop**
2. **git push -u origin develop**\
   links local **develop** branch with remote corresponding **develop** branch\
   push local branch to remote repository for the first time (first time only)

##### **STEP 3 - create/checkout **FEATURE** branch**

1. **git checkout -b featureBranch**\
   create and switch to a branch called featureBranch

   1.1 **git add .**\
   add or modify files

   1.2 **git commit -m "ADD/MODIFY File/s"**\
   commit changes
2. **git push -u origin featureBranch**\
   links local branchName with remote corresponding branch

##### **STEP 4 - integrate featureBranch branch with the main code-line i.e., the **DEVELOP** branch**

1. **git checkout develop**
2. **git pull**
3. **git merge featureBranch**
4. **git push**

##### **STEP 5 - release code from **develop** branch (Normally code is released from a dedicated **release** branch taken from **develop**). In this case assume develop contains valid releaseable code.**

1. **git checkout main**
2. **git pull**
3. **git merge develop**
4. **git push**

##### **STEP 6 - create a tag representing the release**

A **tag** is a special branch which can be setup to read only, giving us the certainity to always have a branch we can go back to in-order to reproduce releaseable code

1. **git tag "1.0.0.RELEASE" -m "Releasing version 1.0.0"**
2. **git push --tags**
