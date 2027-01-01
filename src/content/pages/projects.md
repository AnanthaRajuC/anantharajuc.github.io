---
title: "Projects"
description: "Open-source projects by Anantha Raju C: QueryAPIGate, a self-hosted data API gateway, and a Spring Boot application template."
# Listed in this order on the Projects page.
# icon: gateway or spring. flow: the steps shown as a small diagram.
projects:
  - name: "QueryAPIGate"
    kind: "Data API gateway"
    icon: "gateway"
    text: "Self-hosted gateway that turns saved SQL into versioned REST endpoints and MCP tools for AI agents, with typed, injection-safe parameters."
    flow: ["Saved SQL", "Access checks", "REST endpoint · MCP tool"]
    install: "pip install queryapigate"
    points:
      - "Works with seven database engines, plus Parquet, CSV and JSON files."
      - "Scoped API keys and roles, per-user JWT sign-in with row-level binding, rate limits and an audit log."
      - "Run history and an admin console with live metrics and alerts."
      - "CI with code coverage, OpenSSF Scorecard and SLSA Level 2 provenance."
    stack: ["Python", "PostgreSQL", "MySQL", "ClickHouse", "DuckDB"]
    links:
      - { label: "Website", url: "https://queryapigate.com/" }
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/QueryAPIGate" }
      - { label: "PyPI", url: "https://pypi.org/project/queryapigate/" }
  - name: "Spring Boot Application Template"
    kind: "Starter template"
    icon: "spring"
    stats: "160+ stars · 220+ forks"
    text: "A starter for Spring Boot web applications, with a server-rendered web UI and a secured REST API sharing one database."
    flow: ["Web UI · REST API", "Spring Security", "MySQL · H2"]
    points:
      - "JWT access and refresh tokens, with role and permission based access control."
      - "API rate limiting, OpenAPI / Swagger UI and Prometheus metrics."
      - "Flyway migrations for H2 and MySQL."
      - "Docker Compose, GitHub Actions CI, integration tests and coverage."
    stack: ["Java", "Spring Boot", "MySQL", "Docker"]
    links:
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/Spring-Boot-Application-Template" }
      - { label: "Read the post", url: "/Spring_Boot_Starter_Template/" }
---
