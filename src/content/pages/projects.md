---
title: "Projects"
description: "Open-source projects by Anantha Raju C: QueryAPIGate, a Spring Boot template, a streaming ETL pipeline and more."
# Listed in this order, here and on the About page.
# icon: gateway, spring, pipeline or crop. flow: the steps shown as a small diagram.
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
  - name: "Streaming ETL Pipeline"
    kind: "Change data capture"
    icon: "pipeline"
    text: "Change data capture from MySQL through Kafka into ClickHouse, for real-time analytics."
    flow: ["MySQL", "Debezium", "Kafka", "ClickHouse", "Superset · Metabase"]
    points:
      - "Debezium reads the MySQL binlog and streams each row change into Kafka."
      - "ksqlDB examples for enriching and transforming events in flight."
      - "ClickHouse consumes the topics into materialized views for fast queries."
      - "Step-by-step setup, configuration files and a Python sample-data generator."
    stack: ["MySQL", "Kafka", "ClickHouse", "Python"]
    links:
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/Streaming-ETL-Pipeline-for-Realtime-Analytics" }
      - { label: "Read the post", url: "/building-a-real-time-data-pipeline-using-python-mysql-kafka-and-clickhouse/" }
  - name: "Voice-Enabled Crop Intelligence"
    kind: "Multimodal search"
    icon: "crop"
    text: "Search for crops by image and voice."
    flow: ["Image · voice", "Vision and speech models", "Vector search"]
    stack: ["Qwen2.5-VL", "Ollama", "Whisper", "CLIP", "ClickHouse"]
---
