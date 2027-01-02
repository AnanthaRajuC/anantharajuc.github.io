/**
 * The broad subjects in the side rail of the tag screens, each holding the tags
 * for specific tools. A tag not listed here shows up under "Other".
 * A `merged` subject is one entry in the rail, with one page for all its tags' posts.
 */
export const CATEGORIES: { name: string; tags: string[]; merged?: boolean }[] = [
  { name: 'Data Engineering', merged: true, tags: ['Apache Kafka', 'Change Data Capture', 'dbt', 'Dagster', 'Data', 'Python'] },
  { name: 'Databases', merged: true, tags: ['MySQL', 'PostgreSQL', 'ClickHouse', 'MongoDB', 'Database'] },
  { name: 'Version Control', merged: true, tags: ['Git', 'GitHub'] },
  { name: 'Backend Development', merged: true, tags: ['Java', 'Spring Boot', 'Apache Maven', 'Rust'] },
  { name: 'DevOps & Cloud', merged: true, tags: ['Docker', 'CI/CD', 'AWS', 'Heroku'] },
  { name: 'Developer Productivity', merged: true, tags: ['Linux', 'Windows', 'Windows Subsystem for Linux', 'CLI', 'Tools', 'Lists'] },
  { name: 'Documentation', tags: ['Documentation'] },
  { name: 'Personal', tags: ['Personal'] },
];
