---
title: "Projects"
description: "Open-source projects by Anantha Raju C: QueryAPIGate, a Spring Boot template, a streaming ETL pipeline and more."
# Listed in this order. The first three also appear on the home page.
projects:
  - name: "QueryAPIGate"
    text: "Self-hosted gateway that turns saved SQL into versioned REST endpoints and MCP tools for AI agents, with typed, injection-safe parameters."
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
    text: "A starter for Spring Boot web applications, with more than 160 stars and 220 forks on GitHub."
    points:
      - "A server-rendered web UI and a secured REST API sharing one database."
      - "Database migrations, JWT authentication, role-based access, rate limiting and Docker setup."
    stack: ["Java", "Spring Boot", "MySQL", "Docker"]
    links:
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/Spring-Boot-Application-Template" }
      - { label: "Read the post", url: "/Spring_Boot_Starter_Template/" }
  - name: "Streaming ETL Pipeline"
    text: "Change data capture from MySQL through Kafka into ClickHouse, for real-time analytics."
    stack: ["MySQL", "Kafka", "ClickHouse", "Python"]
    links:
      - { label: "Code on GitHub", url: "https://github.com/AnanthaRajuC/Streaming-ETL-Pipeline-for-Realtime-Analytics" }
      - { label: "Read the post", url: "/building-a-real-time-data-pipeline-using-python-mysql-kafka-and-clickhouse/" }
  - name: "Voice-Enabled Crop Intelligence"
    text: "Search for crops by image and voice."
    stack: ["Qwen2.5-VL", "Ollama", "Whisper", "CLIP", "ClickHouse"]
---
