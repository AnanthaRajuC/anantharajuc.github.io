---
title: "Spring Boot Application Template"
description: "A starting point for Spring Boot web applications, with sign-in, permissions, a database and deployment already built, as ordinary code you own and can change."
facts:
  - { label: "My role", text: "Designed, built and maintained by me" }
  - { label: "Status", text: "Stable and maintained (v2.2.0, December 2026). On GitHub since 2018" }
  - { label: "Adoption", text: "162 stars and 226 forks on GitHub (January 2027)" }
  - { label: "Built with", text: "Java 21, Spring Boot 4.2, Spring Security, Thymeleaf, Flyway, MySQL or PostgreSQL" }
  - { label: "License", text: "MIT" }
links:
  - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/Spring-Boot-Application-Template" }
---

## The problem

Almost every web application needs the same groundwork before its first real feature: sign-in, user accounts,
permissions, a database and a way to deploy it. It is slow to build again each time, and the easy mistakes are in the
part where they hurt most, security.

This template has that groundwork done. You rename it, run it, copy the sample feature, and then delete the sample. It
is not a library or a framework. You get the code, and from then on it is yours.

## Architecture

One application serves both the web pages and the API, from one database:

```text
Browser           Other programs
   │                    │
   ▼                    ▼
Web rules         API rules
form login,       signed token,
session, CSRF     no session
   │                    │
   └─────────┬──────────┘
             ▼
   Roles and permissions
             │
             ▼
   core_backend  keep it
   example       copy, then delete
             │
             ▼
   MySQL or PostgreSQL
   (H2 to try it out)
```

- **`core_backend`** holds what every project keeps: security, error handling, email, rate limits and configuration.
- **`example`** is a complete sample feature, people and their addresses, with paging, caching, record ownership and
  tests.
- **A test keeps them apart.** If `core_backend` ever depends on `example`, the build fails, so the sample stays safe to
  delete.

## Decisions and trade-offs

### One application, not microservices

Most new applications start with one team and one database. A single application is simpler to run, debug and deploy,
and it can be divided later if there is a reason to.

**The cost:** it runs as a single instance until you change a few things, listed under the limits below.

### Two sets of security rules

Browsers and programs sign in differently. Web pages use a session and need CSRF protection. The API takes a signed
token in a header on every request, and keeps no session. Each has its own rules, rather than one set full of
exceptions.

**The cost:** two configurations to understand, and a change to sign-in often has to consider both.

### Look the user up on every request

A signed token could carry the user's roles, and save reading the database. But then a disabled account would keep
working until its token expired. Here the token only says who the user is. Roles, permissions and account status are
read fresh each time, so removing someone's access takes effect at once.

**The cost:** a few more database statements on every request. Reading your own user record takes six.

### Production refuses to start half-configured

Trying the template should need no setup, so the default profile runs in memory with demo accounts. That convenience is
dangerous in production. So the production profile doesn't start without its own signing keys, or if it can't verify
the database's certificate. Demo accounts that still have their public password are disabled.

**The cost:** the first deployment takes more work, and a [checklist](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/DEPLOYMENT.md#before-going-live)
to follow.

### Support two databases properly

MySQL and PostgreSQL differ in small ways that matter, such as whether names that differ only in capitals are the same.
The integration tests run against both, and not only against the in-memory database.

**The cost:** every change to the tables is written three times: for MySQL, PostgreSQL and H2.

## What an old codebase taught me

The project was on Java 8 and Spring Boot 2.7 before I modernised it in October 2026. Moving to Java 21 and Spring
Boot 4 was only part of the work. The old code also had security problems, some found in later reviews and all fixed by
the 2.0 release in December:

- **Signing keys were in the repository,** with their passwords. They are gone from the code but not from its history, so
  the README tells anyone who deployed an early version to replace them.
- **Accounts that weren't verified could still log in.**
- **Any signed-in user could list every user,** password hashes included.
- **The login limit could be reset.** One successful login cleared the count for the whole address, so anyone with an
  account had unlimited guesses at other people's.
- **The API rate limit could be avoided** by making up a new key for each request.

People copy a template, mistakes included, and a fix here doesn't reach the copies. That is why each release lists its
security fixes and has upgrade notes.

## Security, performance and testing

### Security

- **Short-lived access:** API tokens last five minutes by default. The refresh token that renews them works once, and is
  stored hashed.
- **Guessing is limited** per address and username, without locking the account itself, so a stranger can't lock you out.
- **Answers don't reveal accounts.** Signing up with a registered email looks the same as a new sign-up, and a disabled
  account looks like a wrong password.
- **The container has little to work with.** The Compose files run it as an ordinary user, read-only and without extra
  system privileges.

### Performance

Measured with the production Docker setup, 16 requests at a time, on one laptop with the database alongside:

| Requests per second | MySQL 8.4 | PostgreSQL 17 |
|---|---|---|
| Public endpoint | 7,730 | 8,176 |
| Own user record, signed in | 1,635 | 1,987 |
| Login | 184 | 163 |

Login is slow on purpose: a password check that costs CPU makes guessing expensive. Repeated runs varied a lot, so read
these as a rough scale, not a comparison of the two databases. The
[script and full results](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/PERFORMANCE.md)
are in the repository.

### Testing and deployment

- **Tests start the whole application** and call it the way a client would, on H2, then on a real MySQL and PostgreSQL.
  The build fails if any are skipped.
- **Every endpoint is called without signing in.** One that answers and isn't on the public list fails the test.
- **The renaming is tested too.** CI renames the project, then builds and tests the result.
- **Dependencies and the image are scanned** on every change and once a week. A critical problem that has a fix fails the
  build.

It deploys as a single jar or a Docker image, configured through environment variables.

## Status and limits

It is stable, and maintained in the open. Not built yet: signing in with Google or similar, and file uploads.

**Known limits:**

- **One instance by default.** Web sessions, login counts, rate limits and one cache are kept in memory. Running several
  copies needs a shared store or sticky sessions, and the
  [deployment guide](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/DEPLOYMENT.md#running-more-than-one-instance)
  says what to do for each.
- **A restart clears the login limits,** for the same reason.
- **Updates don't arrive on their own.** Once you have your copy, later fixes have to be brought in by hand.
- **The benchmarks used only the sample data,** so they say nothing about large tables.
