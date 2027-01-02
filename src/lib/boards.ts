/**
 * Tags whose page is a board: the posts sorted into columns.
 * A new post goes under "Also here" until it is given a column.
 */
export interface Board {
  lead: string;
  /** The post to read first, and the words around the link to it. */
  start?: { id: string; before: string; link: string; after: string };
  /** The columns are steps taken in order, so they are joined by arrows. Otherwise they are topics. */
  flow?: boolean;
  /** `posts` maps a post's id to its line on the board. Posts are shown newest first. */
  stages: { name: string; about: string; posts: Record<string, string> }[];
  /** A button for each, showing the posts that name it in their title, tags or description. */
  tools: string[];
  /** Tags to point to from the foot of the page. */
  related: string[];
}

export const BOARDS: Record<string, Board> = {
  'data-engineering': {
    flow: true,
    lead: 'posts on moving data, storing it, reshaping it and getting answers out.',
    start: {
      id: 'data',
      before: 'New to the subject? Start with',
      link: 'the one-minute overview',
      after: 'of batch and real-time, OLTP and OLAP.',
    },
    stages: [
      {
        name: 'Move',
        about: 'Pipelines and replication',
        posts: {
          'building-a-real-time-data-pipeline-using-python-mysql-kafka-and-clickhouse':
            'An architecture for streaming, processing and visualizing data as it arrives.',
          'replicate-mysql-database-in-clickhouse-using': 'The replication setup, including server configuration.',
          airbyte: 'From install to a first sync, MySQL to a local JSON file.',
          'change-data-capture-cdc-mysql': 'MySQL changes through Debezium, Kafka and ksqlDB, with a sink back into MySQL.',
          'change-data-capture-cdc-with-p': 'PostgreSQL changes through Debezium and Kafka with Docker Compose.',
        },
      },
      {
        name: 'Store',
        about: 'Databases and object storage',
        posts: {
          'seaweedfs-capacity': 'Why df tells you almost nothing about whether your object store can still accept a write.',
          'storing-250-million-audit-records': 'The ClickHouse table design, the reads that failed, and how to plan for deletion.',
          clickhouse: 'Download it, run the server, connect with the client.',
          'load-testing-lessons': 'How the first load test numbers were wrong, and a checklist.',
        },
      },
      {
        name: 'Transform',
        about: 'Modelling and orchestration',
        posts: {
          'dbt-core': 'Using dbt-core, and running it from Dagster.',
          ksqldb: 'Topics, streams and tables with ksqlDB and its command-line client.',
        },
      },
      {
        name: 'Report',
        about: 'Dashboards, APIs and exploration',
        posts: {
          'python-to-rust-hot-path': 'A Rust data plane in front of a Python server, with the same answers as before.',
          'superset-reports-from-a-rest-api':
            'Charts, dashboards and emailed reports from published APIs only, plus the traps that give wrong totals.',
          metabase: 'A basic setup with MySQL, running from the JAR.',
          'exploratory-data-analysis-with': 'Load a dataset in Python and generate an HTML report.',
          'apache-superset': 'Superset in Docker, connected to a local MySQL database.',
        },
      },
    ],
    tools: ['ClickHouse', 'MySQL', 'Kafka', 'Superset', 'dbt', 'Python'],
    related: ['ClickHouse', 'MySQL', 'PostgreSQL', 'Docker'],
  },
  databases: {
    flow: true,
    lead: 'posts on running databases, using them, copying data between them and coping with load.',
    stages: [
      {
        name: 'Set up',
        about: 'Getting a server running',
        posts: {
          'mysql-docker-image': 'Pull a MySQL image and run a few basic commands against it.',
          postgresql: 'PostgreSQL and pgAdmin in Docker containers.',
          clickhouse: 'Download it, run the server, connect with the client.',
          'aws-relational-database-mysql': 'Creating a MySQL database on AWS RDS.',
        },
      },
      {
        name: 'Use',
        about: 'Commands, features and code',
        posts: {
          'mysql-relational-database-management-system-commands': 'MySQL commands for quick reference.',
          'mongodb-nosql-database-commands': 'Commonly used MongoDB commands.',
          'mysql-event-scheduler': 'One-time, delayed and recurring events.',
          'mysql-aes': 'AES_ENCRYPT() in MySQL, and decrypting in SQL and in Java.',
          'spring-boot-and-nosql-database-mongodb': 'Using MongoDB from Spring Boot.',
          'dbt-core': 'Using dbt-core, and running it from Dagster.',
          'superset-reports-from-a-rest-api':
            'Charts, dashboards and emailed reports from published APIs only, plus the traps that give wrong totals.',
        },
      },
      {
        name: 'Replicate',
        about: 'Sending changes elsewhere',
        posts: {
          'change-data-capture-cdc-mysql': 'MySQL changes through Debezium, Kafka and ksqlDB, with a sink back into MySQL.',
          'change-data-capture-cdc-with-p': 'PostgreSQL changes through Debezium and Kafka with Docker Compose.',
          'replicate-mysql-database-in-clickhouse-using': 'The replication setup, including server configuration.',
          'building-a-real-time-data-pipeline-using-python-mysql-kafka-and-clickhouse':
            'An architecture for streaming, processing and visualizing data as it arrives.',
        },
      },
      {
        name: 'Scale',
        about: 'Volume and load',
        posts: {
          'storing-250-million-audit-records': 'The ClickHouse table design, the reads that failed, and how to plan for deletion.',
          'load-testing-lessons': 'How the first load test numbers were wrong, and a checklist.',
        },
      },
    ],
    tools: ['MySQL', 'PostgreSQL', 'ClickHouse', 'MongoDB', 'Docker'],
    related: ['Change Data Capture', 'Docker', 'Java', 'Apache Kafka'],
  },
  'backend-development': {
    flow: true,
    lead: 'posts on building backends with Java, Spring Boot and Rust, from the first project to shipping it.',
    start: {
      id: 'Spring_Boot_Starter_Template',
      before: 'Want a working base? Start with',
      link: 'the application template',
      after: 'and its documentation.',
    },
    stages: [
      {
        name: 'Set up',
        about: 'Projects, builds and settings',
        posts: {
          Spring_Boot_Starter_Template: 'Security, a REST API, rate limiting, Docker and deployment in one template.',
          'generating-spring-boot-skeleton-project-via-spring-boot-cli': 'A skeleton project from the Spring Boot CLI.',
          'apache-maven-build-automation-tool-commands': 'Maven commands for building a project.',
          'loading-environment-variables-via-dotenv-java': 'Keeping confidential settings out of the code base.',
          'adding-ssl-certificate-to-java-keystore': 'Adding a site’s certificate to the Java KeyStore.',
        },
      },
      {
        name: 'Store',
        about: 'Databases and migrations',
        posts: {
          'mysql-aes': 'AES_ENCRYPT() in MySQL, and decrypting in SQL and in Java.',
          'spring-boot-and-nosql-database-mongodb': 'Using MongoDB from Spring Boot.',
          'spring-boot-with-flyway-version-control-for-relational-databases': 'Version control for a relational database.',
        },
      },
      {
        name: 'Connect',
        about: 'APIs and messaging',
        posts: {
          'python-to-rust-hot-path': 'A Rust data plane in front of a Python server, with the same answers.',
          'spring-boot-with-rabbitmq': 'A sample producer for RabbitMQ.',
          'high-speed-api-development-with-spring-data-rest': 'A hypermedia-driven REST API straight from the repositories.',
          'spring-boot-and-swagger-ui-rest-api-documentation-tool': 'Visual documentation for the API with Swagger UI.',
        },
      },
      {
        name: 'Test',
        about: 'Integration tests',
        posts: {
          'spring-boot-web-application-integrating-testing-with-junit-assertj-and-mockito-bddmockito':
            'Integration tests with JUnit, AssertJ and BDDMockito.',
        },
      },
      {
        name: 'Ship',
        about: 'Containers and hosting',
        posts: {
          'spring-boot-application-containerization-with-docker-and-pushing-the-docker-image-to-dockerhub':
            'A Docker image for a Java web application, pushed to Docker Hub.',
          'creating-a-ci-cd-pipeline-with-travis-ci-github-and-docker-hub-for-spring-boot-based-web-application':
            'Travis CI builds the image on every push and sends it to Docker Hub.',
          'spring-boot-web-application-deployment-on-aws-elastic-beanstalk-with-aws-rds':
            'Deploying to AWS Elastic Beanstalk, with AWS RDS.',
          'spring-boot-web-application-deployment-on-heroku-paas': 'Deploying a jar file to Heroku.',
        },
      },
    ],
    tools: ['Maven', 'MongoDB', 'MySQL', 'Swagger', 'Flyway', 'Rust'],
    related: ['Docker', 'CI/CD', 'MongoDB', 'AWS', 'Heroku'],
  },
  'devops-cloud': {
    flow: true,
    lead: 'posts on building container images, shipping them, deploying to the cloud and keeping things running.',
    start: {
      id: 'docker-and-docker-hub-commands',
      before: 'New to containers? Start with',
      link: 'the everyday commands',
      after: 'for Docker and Docker Hub.',
    },
    stages: [
      {
        name: 'Build',
        about: 'Images and pipelines',
        posts: {
          'diagrams-that-stay-true': 'Keeping diagrams as text, derived from sources and dated.',
          'creating-a-ci-cd-pipeline-with-travis-ci-github-and-docker-hub-for-spring-boot-based-web-application':
            'Travis CI builds the image on every push and sends it to Docker Hub.',
          'spring-boot-application-containerization-with-docker-and-pushing-the-docker-image-to-dockerhub':
            'A Docker image for a Java web application, pushed to Docker Hub.',
        },
      },
      {
        name: 'Ship',
        about: 'Releases and registries',
        posts: {
          'deploying-without-a-registry': 'Getting container images onto hosts that cannot reach the internet.',
          'releases-people-can-verify': 'Signatures, provenance and pinned builds that users can check.',
          'pushing-docker-image-from-local-machine-to-amazon-elastic-container-registry-repositories':
            'From a local machine to Amazon ECR.',
        },
      },
      {
        name: 'Deploy',
        about: 'On AWS and Heroku',
        posts: {
          'spring-boot-web-application-deployment-on-aws-elastic-beanstalk-with-aws-rds':
            'Deploying to AWS Elastic Beanstalk, with AWS RDS.',
          'aws-relational-database-mysql': 'Creating a MySQL database on AWS RDS.',
          'spring-boot-web-application-deployment-on-heroku-paas': 'Deploying a jar file to Heroku.',
        },
      },
      {
        name: 'Run',
        about: 'Containers at work',
        posts: {
          'prometheus-wal-retention-loop': 'The process is up, scraping is fine, and nothing is being retained.',
          'change-data-capture-cdc-mysql': 'MySQL changes through Debezium, Kafka and ksqlDB, with a sink back into MySQL.',
          'change-data-capture-cdc-with-p': 'PostgreSQL changes through Debezium and Kafka with Docker Compose.',
          postgresql: 'PostgreSQL and pgAdmin in Docker containers.',
          'mysql-docker-image': 'Pull a MySQL image and run a few basic commands against it.',
          'docker-and-docker-hub-commands': 'Volumes, logs, stats and container states.',
        },
      },
    ],
    tools: ['AWS', 'Heroku', 'Travis', 'Spring Boot', 'MySQL', 'Prometheus'],
    related: ['Linux', 'Spring Boot', 'Change Data Capture', 'GitHub'],
  },
  'developer-productivity': {
    lead: 'posts on setting up a machine, working at the command line and the tools that save time.',
    start: {
      id: 'ubuntu-post-install-script',
      before: 'Setting up a new machine? Start with',
      link: 'the post-install script',
      after: 'for Ubuntu.',
    },
    stages: [
      {
        name: 'Set up',
        about: 'Systems and installs',
        posts: {
          'ubuntu-post-install-script': 'A script that installs the essentials on a fresh Ubuntu system.',
          'gnome-shell-extensions': 'GNOME Shell, IntelliJ IDEA and browser plugins, with what each one does.',
        },
      },
      {
        name: 'Command line',
        about: 'Commands and utilities',
        posts: {
          'working-with-apis-from-the-command-line': 'curl, jq, yq, xh and Hurl, with an example of each.',
          'zsh-comment-hang': 'Why a pasted comment can stall zsh, and the option that fixes it.',
          'linux-commands': 'Updates, files, directories and more.',
          grep: 'Searching files and folders.',
          'linux-utilities': 'cpufetch, neofetch, bpytop, bat and Speedtest CLI.',
          'windows-command-prompt': 'Common Command Prompt commands and what they do.',
        },
      },
      {
        name: 'Software',
        about: 'Apps, plugins and websites',
        posts: {
          list: 'One long list of extensions, plugins, online IDEs, API tools and websites.',
          'intellij-idea-plugins': 'Six IntelliJ IDEA plugins and what each one adds.',
          'useful-web-browser-plugins': 'Browser plugins for general use and for developers.',
          'api-tools': 'Uptime checks, API consoles, testing and more.',
          'essential-github-bots': 'Free GitHub bots that take some of the work off.',
          'useful-websites-for-development': 'Free-tier hosting, data, design, graphics and utilities.',
          airbyte: 'From install to a first sync, MySQL to a local JSON file.',
          metabase: 'A basic setup with MySQL, running from the JAR.',
        },
      },
      {
        name: 'In production',
        about: 'Servers and what goes wrong',
        posts: {
          'observability-reference-build': 'Every component, how data moves between them, and the order to build it in.',
          'seaweedfs-capacity': 'Why df tells you almost nothing about whether your object store can still accept a write.',
          'deploying-without-a-registry': 'Getting container images onto hosts that cannot reach the internet.',
          'prometheus-wal-retention-loop': 'The process is up, scraping is fine, and nothing is being retained.',
        },
      },
    ],
    tools: ['Linux', 'Windows', 'Ubuntu', 'IntelliJ', 'GNOME', 'API'],
    related: ['Resources', 'Documentation', 'Docker', 'Git'],
  },
  reliability: {
    lead: 'posts on keeping systems running: testing them, getting releases onto them and watching them.',
    start: {
      id: 'load-testing-lessons',
      before: 'About to measure something? Start with',
      link: 'the load testing lessons',
      after: 'and their checklist.',
    },
    stages: [
      {
        name: 'Test',
        about: 'Before it matters',
        posts: { 'load-testing-lessons': 'How the first load test numbers were wrong, and a checklist.' },
      },
      {
        name: 'Deploy',
        about: 'Getting a release there',
        posts: { 'deploying-without-a-registry': 'Getting container images onto hosts that cannot reach the internet.' },
      },
      {
        name: 'Run',
        about: 'Capacity and monitoring',
        posts: {
          'five-layers-of-observability': 'What each monitoring layer answers, what it cannot, and where the joins leak.',
          'observability-reference-build': 'Every component, how data moves between them, and the order to build it in.',
          'seaweedfs-capacity': 'Why df tells you almost nothing about whether your object store can still accept a write.',
          'prometheus-wal-retention-loop': 'The process is up, scraping is fine, and nothing is being retained.',
        },
      },
    ],
    tools: ['Docker', 'Linux', 'Prometheus', 'SeaweedFS', 'PostgreSQL'],
    related: ['Docker', 'Linux', 'Data', 'CI/CD'],
  },
  documentation: {
    lead: 'posts on documentation that people can rely on: what to write, how to draw it and where AI helps.',
    start: {
      id: 'documentation-as-a-deliverable',
      before: 'New to the subject? Start with',
      link: 'documentation as a deliverable',
      after: 'for what to write and what it costs.',
    },
    stages: [
      {
        name: 'Plan',
        about: 'What to write, and why',
        posts: {
          'documentation-as-a-deliverable': 'Documentation that is scoped, reviewed, owned and tested, and what it returns.',
        },
      },
      {
        name: 'Draw',
        about: 'Diagrams kept as text',
        posts: {
          'diagrams-that-stay-true': 'Keeping diagrams as text, derived from sources and dated.',
        },
      },
      {
        name: 'Write with AI',
        about: 'Working with an agent',
        posts: {
          'documenting-with-an-ai-agent': 'What an AI agent is good at, and where it needs a leash.',
        },
      },
    ],
    tools: [],
    related: ['CI/CD', 'Git', 'Tools', 'Resources'],
  },
  resources: {
    lead: 'lists of software, plugins, websites, reading and podcasts that are worth keeping.',
    start: {
      id: 'useful-softwares-services-tools-plugins-list',
      before: 'Not sure where to look? Start with',
      link: 'the living list',
      after: 'of free and open-source tools and services.',
    },
    stages: [
      {
        name: 'Plugins',
        about: 'Desktop, editor and browser',
        posts: {
          'gnome-shell-extensions': 'GNOME Shell, IntelliJ IDEA and browser plugins, with what each one does.',
          'intellij-idea-plugins': 'Six IntelliJ IDEA plugins and what each one adds.',
          'useful-web-browser-plugins': 'Browser plugins for general use and for developers.',
        },
      },
      {
        name: 'Software',
        about: 'Installed or connected',
        posts: {
          list: 'One long list of extensions, plugins, online IDEs, API tools and websites.',
          'developer-softwares': 'Version control, virtualization, Java, IDEs and databases, in tables.',
          'api-tools': 'Uptime checks, API consoles, testing and more.',
          'essential-github-bots': 'Free GitHub bots that take some of the work off.',
        },
      },
      {
        name: 'Online',
        about: 'Websites and services',
        posts: {
          'online-coding-environments': 'Online IDEs, compilers and code fiddles.',
          'useful-websites-for-development': 'Free-tier hosting, data, design, graphics and utilities.',
        },
      },
      {
        name: 'Read and listen',
        about: 'Books, podcasts and references',
        posts: {
          'essential-reading-software-engineering': 'Books and articles on building software.',
          podcasts: 'Engineering podcasts, and a few on business.',
          'learning-resources': 'Semantic versioning, Java design patterns and REST API tutorials.',
          'software-development-read-publish': 'Comics, presentation sites, communities and documentation tools.',
        },
      },
    ],
    tools: ['IntelliJ', 'GNOME', 'Browser', 'API', 'GitHub'],
    related: ['Tools', 'Linux', 'Personal'],
  },
  linux: {
    lead: 'posts on setting up Linux, working at its command line and keeping servers running.',
    start: {
      id: 'linux-commands',
      before: 'New to the terminal? Start with',
      link: 'the commonly used commands',
      after: 'for files, packages and processes.',
    },
    stages: [
      {
        name: 'Set up',
        about: 'A fresh desktop',
        posts: {
          'ubuntu-post-install-script': 'A script that installs the essentials on a fresh Ubuntu system.',
          list: 'One long list of extensions, plugins, online IDEs, API tools and websites.',
          'gnome-shell-extensions': 'GNOME Shell, IntelliJ IDEA and browser plugins, with what each one does.',
        },
      },
      {
        name: 'Command line',
        about: 'Commands and utilities',
        posts: {
          'working-with-apis-from-the-command-line': 'curl, jq, yq, xh and Hurl, with an example of each.',
          'zsh-comment-hang': 'Why a pasted comment can stall zsh, and the option that fixes it.',
          grep: 'Searching files and folders.',
          'linux-utilities': 'cpufetch, neofetch, bpytop, bat and Speedtest CLI.',
          'linux-commands': 'Updates, files, directories and more.',
        },
      },
      {
        name: 'In production',
        about: 'Servers and what goes wrong',
        posts: {
          'seaweedfs-capacity': 'Why df tells you almost nothing about whether your object store can still accept a write.',
          'deploying-without-a-registry': 'Getting container images onto hosts that cannot reach the internet.',
          'prometheus-wal-retention-loop': 'The process is up, scraping is fine, and nothing is being retained.',
        },
      },
    ],
    tools: ['Docker', 'Ubuntu', 'zsh', 'curl'],
    related: ['CLI', 'Docker', 'Windows', 'Tools'],
  },
  tools: {
    lead: 'posts on the tools around the code: plugins, utilities, services and data.',
    stages: [
      {
        name: 'Plugins',
        about: 'Desktop, editor and browser',
        posts: {
          'gnome-shell-extensions': 'GNOME Shell, IntelliJ IDEA and browser plugins, with what each one does.',
          'intellij-idea-plugins': 'Six IntelliJ IDEA plugins and what each one adds.',
          'useful-web-browser-plugins': 'Browser plugins for general use and for developers.',
        },
      },
      {
        name: 'Utilities',
        about: 'Command line and APIs',
        posts: {
          'linux-utilities': 'cpufetch, neofetch, bpytop, bat and Speedtest CLI.',
          'api-tools': 'Uptime checks, API consoles, testing and more.',
        },
      },
      {
        name: 'Services',
        about: 'Websites and bots',
        posts: {
          list: 'One long list of extensions, plugins, online IDEs, API tools and websites.',
          'useful-websites-for-development': 'Free-tier hosting, data, design, graphics and utilities.',
          'essential-github-bots': 'Free GitHub bots that take some of the work off.',
        },
      },
      {
        name: 'Platform',
        about: 'Data, storage and monitoring',
        posts: {
          'observability-reference-build': 'Every component, how data moves between them, and the order to build it in.',
          'seaweedfs-capacity': 'Why df tells you almost nothing about whether your object store can still accept a write.',
          airbyte: 'From install to a first sync, MySQL to a local JSON file.',
          metabase: 'A basic setup with MySQL, running from the JAR.',
        },
      },
    ],
    tools: ['IntelliJ', 'GNOME', 'GitHub', 'API', 'Ubuntu'],
    related: ['Resources', 'Linux', 'CI/CD', 'GitHub'],
  },
  'spring-boot': {
    flow: true,
    lead: 'posts on building a Spring Boot application, from the first project to shipping it.',
    start: {
      id: 'Spring_Boot_Starter_Template',
      before: 'Want a working base? Start with',
      link: 'the application template',
      after: 'and its documentation.',
    },
    stages: [
      {
        name: 'Start',
        about: 'A project to build on',
        posts: {
          Spring_Boot_Starter_Template: 'Security, a REST API, rate limiting, Docker and deployment in one template.',
          'generating-spring-boot-skeleton-project-via-spring-boot-cli': 'A skeleton project from the Spring Boot CLI.',
        },
      },
      {
        name: 'Store',
        about: 'Databases and migrations',
        posts: {
          'mysql-aes': 'AES_ENCRYPT() in MySQL, and decrypting in SQL and in Java.',
          'spring-boot-and-nosql-database-mongodb': 'Using MongoDB from Spring Boot.',
          'spring-boot-with-flyway-version-control-for-relational-databases': 'Version control for a relational database.',
        },
      },
      {
        name: 'Connect',
        about: 'APIs and messaging',
        posts: {
          'spring-boot-with-rabbitmq': 'A sample producer for RabbitMQ.',
          'high-speed-api-development-with-spring-data-rest': 'A hypermedia-driven REST API straight from the repositories.',
          'spring-boot-and-swagger-ui-rest-api-documentation-tool': 'Visual documentation for the API with Swagger UI.',
        },
      },
      {
        name: 'Test',
        about: 'Integration tests',
        posts: {
          'spring-boot-web-application-integrating-testing-with-junit-assertj-and-mockito-bddmockito':
            'Integration tests with JUnit, AssertJ and BDDMockito.',
        },
      },
      {
        name: 'Ship',
        about: 'Containers and hosting',
        posts: {
          'spring-boot-application-containerization-with-docker-and-pushing-the-docker-image-to-dockerhub':
            'A Docker image for a Java web application, pushed to Docker Hub.',
          'creating-a-ci-cd-pipeline-with-travis-ci-github-and-docker-hub-for-spring-boot-based-web-application':
            'Travis CI builds the image on every push and sends it to Docker Hub.',
          'spring-boot-web-application-deployment-on-aws-elastic-beanstalk-with-aws-rds':
            'Deploying to AWS Elastic Beanstalk, with AWS RDS.',
          'spring-boot-web-application-deployment-on-heroku-paas': 'Deploying a jar file to Heroku.',
        },
      },
    ],
    tools: ['MySQL', 'MongoDB', 'RabbitMQ', 'Swagger', 'Flyway'],
    related: ['Java', 'MySQL', 'MongoDB'],
  },
  docker: {
    flow: true,
    lead: 'posts on building container images, shipping them and running them.',
    start: {
      id: 'docker-and-docker-hub-commands',
      before: 'New to containers? Start with',
      link: 'the everyday commands',
      after: 'for Docker and Docker Hub.',
    },
    stages: [
      {
        name: 'Build',
        about: 'Images and pipelines',
        posts: {
          'creating-a-ci-cd-pipeline-with-travis-ci-github-and-docker-hub-for-spring-boot-based-web-application':
            'Travis CI builds the image on every push and sends it to Docker Hub.',
          'spring-boot-application-containerization-with-docker-and-pushing-the-docker-image-to-dockerhub':
            'A Docker image for a Java web application.',
        },
      },
      {
        name: 'Ship',
        about: 'Releases and delivery',
        posts: {
          'deploying-without-a-registry': 'Getting container images onto hosts that cannot reach the internet.',
          'releases-people-can-verify': 'Signatures, provenance and pinned builds that users can check.',
          'pushing-docker-image-from-local-machine-to-amazon-elastic-container-registry-repositories':
            'From a local machine to a private registry on AWS.',
        },
      },
      {
        name: 'Run',
        about: 'Containers at work',
        posts: {
          'prometheus-wal-retention-loop': 'The process is up, scraping is fine, and nothing is being retained.',
          'change-data-capture-cdc-with-p': 'PostgreSQL changes through Debezium and Kafka with Docker Compose.',
          'change-data-capture-cdc-mysql': 'MySQL changes through Debezium, Kafka and ksqlDB, with a sink back into MySQL.',
          postgresql: 'PostgreSQL and pgAdmin in Docker containers.',
          'mysql-docker-image': 'Pull a MySQL image and run a few basic commands against it.',
          'docker-and-docker-hub-commands': 'Volumes, logs, stats and container states.',
        },
      },
    ],
    tools: ['MySQL', 'PostgreSQL', 'Spring Boot', 'Prometheus'],
    related: ['CI/CD', 'Linux', 'MySQL', 'PostgreSQL'],
  },
  'version-control': {
    flow: true,
    lead: 'posts on Git and GitHub, from everyday commands to branching and releases.',
    start: {
      id: 'git-distributed-version-control-system',
      before: 'New to Git? Start with',
      link: 'the essential commands',
      after: 'for version control.',
    },
    stages: [
      {
        name: 'Commit',
        about: 'Everyday work',
        posts: {
          'git-commit-template': 'A template that adds detail to every commit.',
          'git-distributed-version-control-system': 'The essential and common commands.',
        },
      },
      {
        name: 'Branch',
        about: 'Ways of working together',
        posts: {
          'gitflow-and-git-commands-juxtaposition': 'Each Gitflow step beside the plain Git commands.',
          'gitflow-workflow-branching-model': 'Version control with the Gitflow workflow.',
          'git-feature-branch-workflow-model': 'One branch for each feature.',
          'essential-github-bots': 'Free GitHub bots that take some of the work off.',
        },
      },
      {
        name: 'Release',
        about: 'Tags and follow-ups',
        posts: {
          'git-commands-in-a-release-cycle': 'The feature, the release, the tag and the follow-up on a protected branch.',
          'releases-people-can-verify': 'Signatures, provenance and pinned builds that users can check.',
        },
      },
    ],
    tools: ['Gitflow', 'GitHub'],
    related: ['CI/CD', 'Docker', 'Tools'],
  },
  java: {
    lead: 'posts on Java: configuration, security, data and web APIs.',
    stages: [
      {
        name: 'Configure',
        about: 'Settings and certificates',
        posts: {
          'loading-environment-variables-via-dotenv-java': 'Keeping confidential settings out of the code base.',
          'adding-ssl-certificate-to-java-keystore': 'Adding a site’s certificate to the Java KeyStore.',
        },
      },
      {
        name: 'Data',
        about: 'Databases and migrations',
        posts: {
          'spring-boot-and-nosql-database-mongodb': 'Using MongoDB from Spring Boot.',
          'spring-boot-with-flyway-version-control-for-relational-databases': 'Version control for a relational database.',
        },
      },
      {
        name: 'Web APIs',
        about: 'Building and describing them',
        posts: {
          Spring_Boot_Starter_Template: 'Security, a REST API, rate limiting, Docker and deployment in one template.',
          'spring-boot-and-swagger-ui-rest-api-documentation-tool': 'Visual documentation for the API with Swagger UI.',
        },
      },
    ],
    tools: ['Spring Boot', 'MongoDB', 'Flyway', 'Swagger'],
    related: ['Spring Boot', 'MongoDB', 'Apache Maven'],
  },
  mysql: {
    lead: 'posts on running MySQL, using it, getting data out of it and testing it under load.',
    stages: [
      {
        name: 'Run',
        about: 'Getting a server up',
        posts: {
          'mysql-docker-image': 'Pull a MySQL image and run a few basic commands against it.',
          'aws-relational-database-mysql': 'Creating a MySQL database on AWS RDS.',
        },
      },
      {
        name: 'Use',
        about: 'Inside the database',
        posts: {
          'mysql-relational-database-management-system-commands': 'Everyday commands for databases, tables and users.',
          'mysql-event-scheduler': 'One-time, delayed and recurring events.',
          'mysql-aes': 'AES_ENCRYPT() in MySQL, and decrypting in SQL and in Java.',
        },
      },
      {
        name: 'Replicate',
        about: 'Sending changes elsewhere',
        posts: {
          'building-a-real-time-data-pipeline-using-python-mysql-kafka-and-clickhouse':
            'An architecture for streaming, processing and visualizing data as it arrives.',
          'replicate-mysql-database-in-clickhouse-using': 'The replication setup, including server configuration.',
          'change-data-capture-cdc-mysql': 'MySQL changes through Debezium, Kafka and ksqlDB, with a sink back into MySQL.',
        },
      },
      {
        name: 'Measure',
        about: 'Under load',
        posts: { 'load-testing-lessons': 'How the first load test numbers were wrong, and a checklist.' },
      },
    ],
    tools: ['ClickHouse', 'Docker', 'Java', 'PostgreSQL'],
    related: ['ClickHouse', 'PostgreSQL', 'Data', 'Docker'],
  },
};
