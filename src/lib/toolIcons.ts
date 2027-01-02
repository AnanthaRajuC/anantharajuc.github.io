import {
  siApachekafka, siApachesuperset, siClaude, siClickhouse, siCurl, siDocker, siDuckdb, siGit, siGithubactions, siGrafana,
  siIntellijidea, siMongodb, siMysql, siNginx, siOllama, siPostgresql, siPrometheus, siPycharm, siPython, siUbuntu, siZsh,
} from 'simple-icons';
import { Boxes, CodeXml, Coffee, Container, Layers, ScrollText, Send, Server, Workflow } from 'lucide-static';

// For the page of tools I work with. Product logos where one exists, a matching symbol otherwise.
const logos = {
  actions: siGithubactions, claude: siClaude, clickhouse: siClickhouse, curl: siCurl, docker: siDocker,
  duckdb: siDuckdb, git: siGit, grafana: siGrafana, intellij: siIntellijidea, kafka: siApachekafka, mongodb: siMongodb, mysql: siMysql, nginx: siNginx, ollama: siOllama, postgresql: siPostgresql,
  prometheus: siPrometheus, pycharm: siPycharm, python: siPython, superset: siApachesuperset, ubuntu: siUbuntu, zsh: siZsh,
};
const symbols = {
  cadvisor: Container, dagster: Workflow, dbt: Layers, java: Coffee, loki: ScrollText, nodeexporter: Server, promtail: Send, seaweedfs: Boxes,
  vscode: CodeXml,
};
// Java has no logo here, but keeps its colour.
const tints: Record<string, string> = { java: 'E76F00', vscode: '2F80ED', dbt: 'FF694B', dagster: '4F43DD', loki: 'F2A900', promtail: 'F2A900', nodeexporter: 'E6522C', cadvisor: '4285F4', seaweedfs: '2E9E6B' };
// Marks that are black or close to it follow the text, so that they show on a dark theme.
const plain = ['curl', 'intellij', 'kafka', 'ollama', 'pycharm'];

export function toolIcon(name: string) {
  const logo = logos[name as keyof typeof logos];
  const svg = logo ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${logo.path}"/></svg>` : symbols[name as keyof typeof symbols];
  if (!svg) throw new Error(`No icon named "${name}" in src/lib/toolIcons.ts`);
  return { svg, colour: plain.includes(name) ? undefined : tints[name] ?? logo?.hex };
}
