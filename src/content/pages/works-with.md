---
title: "What I work with"
description: "The languages, databases, editors and other tools Anantha Raju C works with, and where each one is used."
# Each group has a name, a line about it and its tools.
# "icon" is the logo's name in src/lib/toolIcons.ts. "link" is optional: a post, project or tag page on this site.
tools:
  - name: "Languages"
    about: "What I write"
    items:
      - { icon: java, name: "Java", text: "Web applications and REST APIs, with Spring Boot and Maven.", link: "/projects/spring-boot-template/" }
      - { icon: python, name: "Python", text: "QueryAPIGate's server, and scripts for data work.", link: "/projects/queryapigate/" }
  - name: "Databases"
    about: "Behind applications"
    items:
      - { icon: mysql, name: "MySQL", text: "Application data, and the source for change data capture.", link: "/tag/mysql/" }
      - { icon: postgresql, name: "PostgreSQL", text: "Application data, usually run in Docker.", link: "/postgresql/" }
      - { icon: mongodb, name: "MongoDB", text: "Document data, with Spring Boot.", link: "/spring-boot-and-nosql-database-mongodb/" }
  - name: "Analytics and storage"
    about: "For large volumes, and files"
    items:
      - { icon: clickhouse, name: "ClickHouse", text: "Analytics and high-volume records, such as audit logs.", link: "/storing-250-million-audit-records/" }
      - { icon: duckdb, name: "DuckDB", text: "Querying files and API results without a server.", link: "/superset-reports-from-a-rest-api/" }
      - { icon: seaweedfs, name: "SeaweedFS", text: "Object storage for large numbers of files.", link: "/seaweedfs-capacity/" }
  - name: "Data pipelines"
    about: "Moving and reporting on it"
    items:
      - { icon: kafka, name: "Apache Kafka and Debezium", text: "Streaming database changes as they happen.", link: "/change-data-capture-cdc-mysql/" }
      - { icon: dbt, name: "dbt-core", text: "Transforming data with SQL models.", link: "/dbt-core/" }
      - { icon: dagster, name: "Dagster", text: "Running the steps of a pipeline in order.", link: "/dbt-core/" }
      - { icon: superset, name: "Apache Superset", text: "Charts, dashboards and emailed reports.", link: "/superset-reports-from-a-rest-api/" }
  - name: "Editors"
    about: "Where I spend the day"
    items:
      - { icon: vscode, name: "Visual Studio Code", text: "This site, and most other editing." }
      - { icon: intellij, name: "IntelliJ IDEA", text: "Java and Spring Boot.", link: "/intellij-idea-plugins/" }
      - { icon: pycharm, name: "PyCharm", text: "Python." }
  - name: "Terminal"
    about: "And what runs in it"
    items:
      - { icon: ubuntu, name: "Ubuntu 24.04 LTS", text: "With GNOME, set up by a script.", link: "/ubuntu-post-install-script/" }
      - { icon: zsh, name: "zsh", text: "With Oh My Zsh and the Powerlevel10k theme.", link: "/zsh-comment-hang/" }
      - { icon: curl, name: "curl and jq", text: "Calling APIs and reading what comes back.", link: "/working-with-apis-from-the-command-line/" }
      - { icon: git, name: "Git and GitHub", text: "Every change goes through a branch and a pull request.", link: "/git-commands-in-a-release-cycle/" }
  - name: "Shipping and running"
    about: "From commit to production"
    items:
      - { icon: docker, name: "Docker", text: "Packaging applications, and running databases locally.", link: "/tag/docker/" }
      - { icon: actions, name: "GitHub Actions", text: "Tests, releases and publishing this site.", link: "/releases-people-can-verify/" }
      - { icon: nginx, name: "NGINX", text: "Web server and reverse proxy in front of applications." }
  - name: "Monitoring"
    about: "Knowing what is going on"
    items:
      - { icon: prometheus, name: "Prometheus", text: "Collecting metrics.", link: "/prometheus-wal-retention-loop/" }
      - { icon: grafana, name: "Grafana", text: "Dashboards for metrics and logs." }
      - { icon: loki, name: "Loki", text: "Storing and searching logs." }
      - { icon: promtail, name: "Promtail", text: "Sending log files to Loki." }
      - { icon: nodeexporter, name: "node_exporter", text: "Metrics from the host: CPU, memory, disk and network." }
      - { icon: cadvisor, name: "cAdvisor", text: "Metrics from each running container." }
  - name: "AI"
    about: "Helpers, with a leash"
    items:
      - { icon: claude, name: "Claude Code", text: "Coding and documentation, with everything reviewed.", link: "/documenting-with-an-ai-agent/" }
      - { icon: ollama, name: "Ollama", text: "Running vision and language models locally." }
---
