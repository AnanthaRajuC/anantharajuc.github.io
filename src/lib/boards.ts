/**
 * Tags whose page is a board: the posts sorted into the stages of the subject.
 * A new post goes under "Also here" until it is given a stage.
 */
export interface Board {
  lead: string;
  /** The post to read first, and the words around the link to it. */
  start: { id: string; before: string; link: string; after: string };
  /** `posts` maps a post's id to its line on the board. Posts are shown newest first. */
  stages: { name: string; about: string; posts: Record<string, string> }[];
  /** A button for each, showing the posts that name it in their title, tags or description. */
  tools: string[];
  /** Tags to point to from the foot of the page. */
  related: string[];
}

export const BOARDS: Record<string, Board> = {
  data: {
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
        },
      },
      {
        name: 'Store',
        about: 'Databases and object storage',
        posts: {
          'seaweedfs-capacity': 'Why df tells you almost nothing about whether your object store can still accept a write.',
          'storing-250-million-audit-records': 'The ClickHouse table design, the reads that failed, and how to plan for deletion.',
          clickhouse: 'Download it, run the server, connect with the client.',
        },
      },
      {
        name: 'Transform',
        about: 'Modelling and orchestration',
        posts: { 'dbt-core': 'Using dbt-core, and running it from Dagster.' },
      },
      {
        name: 'Report',
        about: 'Dashboards and exploration',
        posts: {
          'superset-reports-from-a-rest-api':
            'Charts, dashboards and emailed reports from published APIs only, plus the traps that give wrong totals.',
          metabase: 'A basic setup with MySQL, running from the JAR.',
          'exploratory-data-analysis-with': 'Load a dataset in Python and generate an HTML report.',
          'apache-superset': 'Superset in Docker, connected to a local MySQL database.',
        },
      },
    ],
    tools: ['ClickHouse', 'MySQL', 'Superset', 'dbt', 'Python'],
    related: ['ClickHouse', 'Apache Kafka', 'Python', 'Change Data Capture', 'dbt'],
  },
};
