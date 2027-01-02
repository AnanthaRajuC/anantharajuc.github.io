/**
 * The broad subjects in the side rail of the tag screens, each holding the tags
 * for specific tools, in the order shown. A tag not listed here shows up under "Other".
 * A `merged` subject is one entry in the rail, with one page for all its tags' posts.
 */
export const CATEGORIES: { name: string; tags: string[]; merged?: boolean }[] = [
  { name: 'Data Engineering', merged: true, tags: ['Apache Kafka', 'Change Data Capture', 'dbt', 'Dagster', 'Data', 'Python'] },
  { name: 'Databases', merged: true, tags: ['MySQL', 'PostgreSQL', 'ClickHouse', 'MongoDB'] },
  { name: 'Version Control', merged: true, tags: ['Git', 'GitHub'] },
  { name: 'Backend Development', merged: true, tags: ['Java', 'Spring Boot', 'Apache Maven', 'Rust'] },
  { name: 'DevOps & Cloud', merged: true, tags: ['Docker', 'CI/CD', 'AWS', 'Heroku'] },
  { name: 'Reliability', tags: ['Reliability'] },
  { name: 'Documentation', tags: ['Documentation'] },
  { name: 'Resources', tags: ['Resources'] },
  { name: 'Personal', tags: ['Personal'] },
  { name: 'Developer Productivity', merged: true, tags: ['Linux', 'Windows', 'Windows Subsystem for Linux', 'CLI', 'Tools'] },
];
