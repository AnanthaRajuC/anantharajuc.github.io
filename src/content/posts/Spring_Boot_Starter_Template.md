---
title: "Spring Boot Application Template: Documentation"
date: 2026-10-01
updated: 2027-01-01
description: "Documentation of the Spring Boot Application Template: features, setup, configuration, security, REST API, rate limiting, Docker and deployment."
tags: ["Spring Boot", "Java"]
image: "https://images.unsplash.com/photo-1603901622056-0a5bee231395?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=2000"
imageCredit: {"name": "Lucas Kepner", "url": "https://unsplash.com/@lucaskphoto"}
---

This page documents the [Spring Boot Application Template](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template), a repository you can fork with everything already set up to bootstrap a monolithic Spring Boot web application: a server-rendered web UI and a secured REST API sharing one database. Delete the sample code (or keep it) and add your own.

The detailed reference lives in the repository's [documents folder](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/tree/master/documents); this page is the overview, and describes version 2.2.0. For why it is built this way, and where its limits are, read the [case study](/projects/spring-boot-template/).

#### Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Default accounts](#default-accounts)
- [Security](#security)
- [Authentication API](#authentication-api)
- [Roles, permissions and endpoints](#roles-permissions-and-endpoints)
- [API rate limiting](#api-rate-limiting)
- [Errors](#errors)
- [Docker](#docker)
- [Deployment checklist](#deployment-checklist)
- [Testing and code coverage](#testing-and-code-coverage)
- [Project structure](#project-structure)
- [More documentation](#more-documentation)

#### Features

- Spring Boot 4.2 on Java 21, Spring Security 7, Spring Data JPA, Thymeleaf with Bootstrap 5
- Web UI with form login, remember-me, CSRF protection, dark mode and internationalization (English, Spanish)
- REST API secured with RS256 signed JWT access tokens and rotating, single-use refresh tokens, or HTTP Basic
- Sign-up with e-mail verification, password reset and change, login throttling per address and username
- Role and permission based access control, RBAC user management API
- API rate limiting per user with Bucket4j, HATEOAS links, RFC 9457 problem details for errors
- Flyway migrations for MySQL, PostgreSQL and H2, JPA auditing, caching
- OpenAPI 3 / Swagger UI, Actuator with Prometheus metrics, a request id on every log line
- Docker image and Docker Compose with MySQL or PostgreSQL, GitHub Actions CI, integration tests, JaCoCo coverage

#### Technology stack

| Area | Technology |
| --- | --- |
| Language and build | Java 21, Maven (wrapper included) |
| Framework | Spring Boot 4.2 (Spring Framework 7) |
| Security | Spring Security 7, OAuth2 resource server (JWT, RS256) |
| Persistence | Spring Data JPA, Hibernate 7, Flyway, MySQL 8 or PostgreSQL, H2 for development |
| Web | Spring MVC, Thymeleaf, Thymeleaf Layout Dialect, Bootstrap 5, MDB UI Kit, Bootstrap Table |
| API | springdoc-openapi, Spring HATEOAS, Bucket4j, Caffeine |
| Operations | Spring Boot Actuator, Micrometer / Prometheus, Docker, GitHub Actions, Testcontainers, JaCoCo |

#### Getting started

To start your own project, click **Use this template** on GitHub, then give it your own names. The script renames the package, application class, Maven coordinates and image, then removes itself, so run it once, before changing anything else:

```shell
java scripts/Rename.java --package com.acme.shop --name shop-service
```

Requirements: **Java 21**. Nothing else is needed for the default `test` profile, which uses an in-memory H2 database that Flyway creates and seeds on startup.

```shell
git clone https://github.com/AnanthaRajuC/Spring-Boot-Application-Template.git
cd Spring-Boot-Application-Template
./mvnw spring-boot:run        # http://localhost:8080/sbat/index
./mvnw verify                 # tests + coverage report in target/site/jacoco/index.html
```

With only Docker, try it against a real database. Sign-up e-mails land in a local inbox at `http://localhost:8025`:

```shell
docker compose -f compose.local.yml up --build            # MySQL
docker compose -f compose.local.postgres.yml up --build   # PostgreSQL
```

These two files use public passwords and answer only on your own machine. Don't use them on a server.

On Windows use `mvnw.cmd`. To build and run the jar instead:

```shell
./mvnw package -DskipTests
java -jar target/spring-boot-application-template-latest.jar
```

| What | Where |
| --- | --- |
| Web UI | `http://localhost:8080/sbat/index` |
| Swagger UI / OpenAPI document (not in production) | `/swagger-ui.html`, `/v3/api-docs` |
| H2 console (test profile, localhost only) | `/h2-console`, JDBC URL `jdbc:h2:mem:sbat`, user `sa`, empty password |
| Health | `/actuator/health` |

#### Configuration

Shared settings live in `application.properties`; the `test`, `dev`, `qa`, `staging` and `production` profile files only override what differs. All but `test` use MySQL. For PostgreSQL, add the `postgres` profile last, for example `production,postgres`. Everything environment specific is read from **environment variables**, or from a git-ignored `.env` file in the project root (copy `.env.example`).

| Variable | Purpose |
| --- | --- |
| `SPRING_PROFILES_ACTIVE` | `test` (default, H2), `dev`, `qa`, `staging`, `production`. Add `postgres` last to use PostgreSQL |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Database connection. `DB_PORT` defaults to 3306, or 5432 with `postgres` |
| `DB_SSL_MODE` | TLS to the database. Production verifies the certificate by default |
| `JWT_KEY_STORE`, `JWT_KEY_STORE_PASSWORD`, `JWT_KEY_ALIAS` | RSA key used to sign access tokens. **Required in production**, which does not start without it. Elsewhere a temporary key is generated, and tokens stop working on restart |
| `REMEMBER_ME_KEY` | Secret for remember-me cookies. **Required in production**, random per start elsewhere |
| `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `ADMIN_EMAIL` | Administrator created at startup if it does not exist yet. The password needs at least 12 characters; the username defaults to `admin` |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP server for verification and password reset e-mails ([Mailtrap](https://mailtrap.io/) works well for testing) |
| `BASE_URL` | Public URL used in the links of those e-mails |
| `CORS_ALLOWED_ORIGINS` | Web front ends on other addresses that may call the API, comma separated |
| `FORWARD_HEADERS_STRATEGY` | `web-server` behind a reverse proxy, so the client's address is detected. Avoid `framework`: unless the proxy overwrites `X-Forwarded-For`, clients can choose the address the limits see |

Create the JWT signing key store once, and keep it out of the repository:

```shell
mkdir -p secrets
keytool -genkeypair -alias sbat -keyalg RSA -keysize 2048 -validity 3650 \
        -storetype PKCS12 -keystore secrets/jwt.p12 -dname "CN=sbat"
```

```properties
JWT_KEY_STORE=file:secrets/jwt.p12
JWT_KEY_STORE_PASSWORD=the-password-you-chose
JWT_KEY_ALIAS=sbat
```

Earlier versions of the repository committed a key store (`redditclone.jks`). It has been removed, but is still in the Git history. If you deployed an earlier version, create new keys and never reuse that file.

#### Default accounts

Seeded by the Flyway migrations, all with the password `password`. They work only in the `test` and `dev` profiles. In every other profile, any that still has that password is disabled at startup. To get an administrator there, set `ADMIN_PASSWORD`.

| Username | Role | Permissions |
| --- | --- | --- |
| `johndoe`, `janedoe` | ROLE\_PERSON | PERSON\_CREATE, PERSON\_READ, PERSON\_UPDATE, PERSON\_DELETE |
| `Admin1`, `Admin2` | ROLE\_ADMIN | PERSON\_\*, RBAC\_USER\_CREATE, RBAC\_USER\_READ |
| `AdminTrainee1`, `AdminTrainee2` | ROLE\_ADMINTRAINEE | PERSON\_READ, RBAC\_USER\_CREATE |

#### Security

Two Spring Security filter chains are configured:

|  | Web UI | REST API (`/api/**`, `/rbac/**`, `/actuator/**`) |
| --- | --- | --- |
| Login | Form login at `/sbat/login`, optional remember-me (21 days) | `POST /api/v1/auth/login` returns a JWT, or HTTP Basic |
| State | HTTP session, 10 minute timeout, one session per user | Stateless: `Authorization: Bearer <token>` on every request |
| CSRF protection | On | Not needed (header based authentication) |
| Failure | Redirect to the login page or `/403` | `401` / `403` |

- Roles and permissions are read from the database on every request, also for JWT authenticated requests, so changes take effect immediately.
- After 5 failed logins from one address for one username, that address can't try that username for 15 minutes. After 25 over all usernames, the address is blocked. The account itself is never locked for everyone. All three numbers can be changed.
- Behind a proxy, set `FORWARD_HEADERS_STRATEGY`; otherwise `X-Forwarded-For` is ignored so it cannot be spoofed.
- Only `/actuator/health` and `/actuator/info` are public; every other actuator endpoint requires ROLE\_ADMIN.

#### Authentication API

| URL | Method | Remarks |
| --- | --- | --- |
| `/api/v1/auth/signup` | POST | Creates a disabled account with ROLE\_PERSON and sends a verification e-mail |
| `/api/v1/auth/verification/{token}` | GET | Enables the account; expired links remove the unverified account |
| `/api/v1/auth/verification/resend` | POST | Sends a new verification link |
| `/api/v1/auth/login` | POST | Returns an access token and a refresh token |
| `/api/v1/auth/refresh/token` | POST | Exchanges a refresh token for a new pair |
| `/api/v1/auth/logout` | POST | Deletes a refresh token |
| `/api/v1/auth/password/forgot` | POST | Mails a reset link that works once, for 30 minutes |
| `/api/v1/auth/password/reset` | POST | Sets a new password with the token from that link |
| `/api/v1/user/password` | POST | Changes the signed-in user's password |

```shell
# Login
curl -s -X POST http://localhost:8080/api/v1/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"username":"johndoe","password":"password"}'
```

```json
{
    "authenticationToken": "eyJhbGciOiJSUzI1NiJ9...",
    "refreshToken": "3d0ca7a8-04c5-4bb2-8fe4-0e26b06c6ef1",
    "expiresAt": "2026-10-01T10:24:59Z",
    "username": "johndoe"
}
```

```shell
# Call the API with the access token
curl -s http://localhost:8080/api/v1/user/username/johndoe -H "Authorization: Bearer $ACCESS_TOKEN"

# Exchange the refresh token for a new pair
curl -s -X POST http://localhost:8080/api/v1/auth/refresh/token \
     -H 'Content-Type: application/json' -d "{\"token\":\"$REFRESH_TOKEN\"}"
```

- Access tokens are valid for 5 minutes by default (`jwtExpirationTime` application setting).
- Refresh tokens are single use: every refresh returns a new one and the old one stops working. They expire after 7 days (`sbat.security.refresh-token-validity`).
- A new access token is always issued for the owner of the refresh token.
- Sign-up needs a valid e-mail address, a username of 3 to 50 letters, digits or `. _ @ + -`, and a password of at least 8 characters and at most 72 bytes.
- Answers don't reveal who has an account. Signing up with a registered address looks like any other sign-up, and its owner gets an e-mail. A disabled account looks like a wrong password.
- Changing a password ends the user's other sessions and the tokens issued before it.
- Access tokens stay valid after logout until they expire, so keep their lifetime short.

#### Roles, permissions and endpoints

| URL | Method | Requires |
| --- | --- | --- |
| `/api/v1/persons` | GET | PERSON\_READ. Paged: `?page=0&size=10&sort=createdDate,desc` |
| `/api/v1/persons` | POST | PERSON\_CREATE |
| `/api/v1/persons/{id}` | GET, PUT, DELETE | PERSON\_READ, PERSON\_UPDATE or PERSON\_DELETE. PUT replaces the whole person |
| `/api/v1/user/username/{username}` | GET | The user themselves |
| `/rbac/user`, `/rbac/user/{username}` | GET, POST, DELETE | ADMIN |
| `/actuator/prometheus`, `/actuator/metrics` | GET | ADMIN |

The permission decides what a user may do, and the role decides to which records:

| Role | Reads | Changes |
| --- | --- | --- |
| ROLE\_ADMIN | every person | every person |
| ROLE\_ADMINTRAINEE | every person | only their own |
| any other | only their own | only their own |

"Their own" means the records they created. Anything else answers `404`. With the seeded permissions, trainees can only read.

The RBAC API creates users with roles referenced by name. A role that doesn't exist yet is created, with `<RESOURCE>_CREATE`, `_READ`, `_UPDATE` and `_DELETE` permissions when none are given. Passwords are stored as BCrypt hashes and never returned. Deleting a user ends their sessions, and the username can't be used again.

```json
{
    "username": "trainer1",
    "email": "trainer1@example.com",
    "password": "a-strong-password",
    "enabled": true,
    "accountNonExpired": true,
    "accountNonLocked": true,
    "credentialsNonExpired": true,
    "roles": [ { "name": "ROLE_PERSON" }, { "name": "ROLE_COURSE" } ]
}
```

#### API rate limiting

Requests to the person API, `/api/v1/persons/**`, are limited per signed-in user. The user's role decides the tier, and the allowance refills every 20 minutes.

| Tier | Requests per 20 minutes | Who | Setting |
| --- | --- | --- | --- |
| FREE | 25 | everyone else | `sbat.rate-limit.free` |
| BASIC | 50 | ROLE\_ADMINTRAINEE | `sbat.rate-limit.basic` |
| PROFESSIONAL | 75 | ROLE\_ADMIN | `sbat.rate-limit.professional` |

Responses include `X-Rate-Limit-Remaining`. When the allowance is used up, the API answers `429 Too Many Requests` with `Retry-After`. The `X-api-key` header that earlier versions needed is no longer read.

Signing up, asking for a password reset and resending the verification e-mail are open to anyone, so each address may do these 10 times an hour in total.

#### Errors

| Status | Meaning |
| --- | --- |
| `400 Bad Request` | Invalid request body, or a refused operation |
| `401 Unauthorized` | No token, an invalid or expired token, wrong credentials, a disabled account or a blocked client |
| `403 Forbidden` | The user's role or permissions don't allow the request |
| `404 Not Found` | The requested resource doesn't exist, or belongs to someone else |
| `409 Conflict` | Another person already has that username, phone or e-mail address |
| `429 Too Many Requests` | Rate limit exhausted, or too many requests that send mail |

Errors raised by the REST controllers are returned as RFC 9457 problem details:

```json
{
    "title": "Unauthorized",
    "status": 401,
    "detail": "Invalid Refresh Token",
    "instance": "/api/v1/auth/refresh/token"
}
```

When a request body fails validation, an `errors` list names each invalid field. Every response has an `X-Request-Id` header, which is also on every log line of that request.

#### Docker

The `Dockerfile` is a multi-stage build (`eclipse-temurin:21-jdk` to build, `eclipse-temurin:21-jre` to run as a non-root user), so no local Java is needed. `docker-compose.yml` starts MySQL 8.4 and the application in the `production` profile:

```shell
export DB_PASSWORD=... DB_ROOT_PASSWORD=... JWT_KEY_STORE_PASSWORD=... REMEMBER_ME_KEY=$(openssl rand -base64 32)
export ADMIN_PASSWORD=...   # at least 12 characters, log in as "admin"
docker compose up --build
```

The JWT key store is mounted from `./secrets/jwt.p12`. For PostgreSQL 17, use `docker-compose.postgres.yml`, which needs the same secrets except `DB_ROOT_PASSWORD`:

```shell
docker compose -f docker-compose.postgres.yml up --build
```

The image uses the `production` profile unless told otherwise. To try it without a database, name the `test` profile:

```shell
docker build -t spring-boot-application-template .
docker run --rm -p 8080:8080 -e SPRING_PROFILES_ACTIVE=test spring-boot-application-template
```

#### Deployment checklist

- Use the `production` profile with MySQL, or `production,postgres` with PostgreSQL. Swagger UI and `/v3/api-docs` are switched off in it. The jar on its own starts in the `test` profile, so always set one.
- Set `JWT_KEY_STORE`, `JWT_KEY_STORE_PASSWORD`, `JWT_KEY_ALIAS` and `REMEMBER_ME_KEY`. Production does not start without the keys.
- Make sure the database's certificate can be verified, or set `DB_SSL_MODE`. Production does not start otherwise.
- Set `ADMIN_PASSWORD` for the first start. The demo accounts are disabled.
- Serve over HTTPS (reverse proxy or load balancer) and set `FORWARD_HEADERS_STRATEGY=web-server`.
- Configure SMTP and `BASE_URL` for verification and password reset e-mails.
- Plan for one instance. Web sessions, login counts and rate limits are kept in memory, so [running several](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/DEPLOYMENT.md#running-more-than-one-instance) needs a few changes.
- Health probes: `/actuator/health/liveness` and `/actuator/health/readiness`. The port can be set with `PORT`.

The [deployment guide](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/DEPLOYMENT.md) covers each of these, with backups, key rotation and upgrades.

#### Testing and code coverage

```shell
./mvnw test      # run the tests
./mvnw verify    # tests + JaCoCo report in target/site/jacoco/index.html
```

The integration tests start the whole application on H2 and cover the web login and CSRF protection, JWT and role checks on the API, refresh token rotation, rate limiting, login throttling, RBAC user creation and the sign-up and verification lifecycle. When Docker is available they run again on a real MySQL and a real PostgreSQL, through Testcontainers.

On every pull request, GitHub Actions runs `./mvnw verify`, builds the Docker image and scans both the dependencies and the image for known vulnerabilities.

A [Postman collection](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/Spring%20Boot%20Application%20Template.postman_collection.json) is available in the repository's `documents` folder.

#### Project structure

```text
io.github.anantharajuc.sbat
├── core_backend            reusable building blocks, keep them in your project
│   ├── api                 resource paths, rate limiting
│   ├── email               verification and password reset e-mails
│   ├── infra               configuration (Jackson, OpenAPI, i18n, MVC), REST error handling, request ids
│   ├── monitoring          custom actuator endpoint
│   ├── persistence         auditing, base entities, repositories
│   ├── security            filter chains, JWT keys and tokens, users, roles, permissions
│   ├── service             application settings, sample outbound HTTP client
│   └── user                "current user" API
├── example.person          sample person feature: delete it, or keep it as a reference
└── web                     web UI controllers
```

Resources: `data/h2db/migrations`, `data/mysql/migrations` and `data/postgresql/migrations` hold the Flyway scripts (a change to the tables needs one for each), `templates` the Thymeleaf layout, fragments and pages, `i18n` the translated texts.

#### More documentation

- [Repository](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template) and [README](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template#readme)
- Reference docs: [Getting Started](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/GETTING_STARTED.MD), [Add your own feature](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/ADD_A_FEATURE.md), [Installation](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/INSTALLATION.MD), [Authentication](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/AUTHENTICATION.MD), [API](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/API.md), [User Roles](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/USER_ROLES.MD), [Docker](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/DOCKER.md), [Deployment](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/DEPLOYMENT.md), [Performance](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/PERFORMANCE.md), [Testing](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/TESTING.MD), [Architecture](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/ARCHITECTURE.md), [Changelog](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/blob/master/documents/CHANGELOG.md)
- [Report a bug or request a feature](https://github.com/AnanthaRajuC/Spring-Boot-Application-Template/issues)
