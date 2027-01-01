---
title: "Projects"
description: "Open-source projects by Anantha Raju C: QueryAPIGate, a self-hosted data API gateway, and a Spring Boot application template."
# Listed in this order on the Projects page.
# icon: gateway or spring. flow: the steps shown as a small diagram.
projects:
  - name: "QueryAPIGate"
    kind: "Data API gateway"
    icon: "gateway"
    text: "Self-hosted gateway that turns saved SQL into versioned REST endpoints for apps and tools for AI agents, with the same access checks on every call."
    stats: "Beta · Apache-2.0"
    flow: ["Saved SQL", "Access checks", "REST endpoint · MCP tool"]
    install: "pip install queryapigate"
    points:
      - "Works with PostgreSQL, MySQL, SQLite, DuckDB, ClickHouse and MongoDB, plus Parquet, CSV and JSON files."
      - "Scoped API keys and roles, column masking, rate limits and a tamper-evident audit log."
      - "Writes by AI agents that wait for a person's approval."
      - "An optional Rust data plane: over three times the lookups per CPU core in benchmarks."
      - "Signed images, and releases with SLSA Build Level 2 provenance."
    stack: ["Python", "Rust", "PostgreSQL", "MySQL", "ClickHouse", "DuckDB"]
    links:
      - { label: "Read the case study", url: "/projects/queryapigate/" }
      - { label: "Website", url: "https://queryapigate.com/" }
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/QueryAPIGate" }
      - { label: "PyPI", url: "https://pypi.org/project/queryapigate/" }
  - name: "Spring Boot Application Template"
    kind: "Starter template"
    icon: "spring"
    stats: "160+ stars · 220+ forks"
    text: "A starter for Spring Boot web applications, with a server-rendered web UI and a secured REST API sharing one database."
    flow: ["Web UI · REST API", "Spring Security", "MySQL · PostgreSQL · H2"]
    points:
      - "Sign-up with email verification, password reset, and JWT access with rotating refresh tokens."
      - "Roles and permissions read from the database on every request."
      - "API rate limiting, OpenAPI / Swagger UI and Prometheus metrics."
      - "Flyway migrations for MySQL, PostgreSQL and H2."
      - "Docker Compose, GitHub Actions CI, integration tests and coverage."
    stack: ["Java", "Spring Boot", "MySQL", "PostgreSQL", "Docker"]
    links:
      - { label: "Read the case study", url: "/projects/spring-boot-template/" }
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/Spring-Boot-Application-Template" }
      - { label: "Read the documentation post", url: "/Spring_Boot_Starter_Template/" }
---
