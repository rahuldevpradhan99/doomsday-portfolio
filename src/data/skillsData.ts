export interface SkillCoreSpec {
  id: 'python-fastapi' | 'langchain' | 'mongodb' | 'react' | 'angular';
  name: string;
  shortLabel: string;
  category: string;
  summary: string;
  details: string[];
  arcOffset: [number, number]; // [x, z] on the reactor semicircle facing camera
  height: number;
}

export const SKILL_CORES: SkillCoreSpec[] = [
  {
    id: 'react',
    name: 'React',
    shortLabel: 'REACT',
    category: 'Frontend Systems',
    summary: 'Component-driven interfaces, interactive dashboards, and stateful developer tools built with TypeScript.',
    details: ['Reusable UI architecture & hooks', 'Interactive data & diff workspaces', 'Performance-focused state updates'],
    arcOffset: [-4.4, 1.35],
    height: 3.15,
  },
  {
    id: 'python-fastapi',
    name: 'Python / FastAPI',
    shortLabel: 'PYTHON / FASTAPI',
    category: 'Backend & APIs',
    summary: 'High-speed async REST services, Pydantic-validated schemas, and production AI inference endpoints.',
    details: ['Typed API contracts with Pydantic', 'Async pipelines & background workers', 'Clean service orchestration with LLMs'],
    arcOffset: [-2.25, -0.3],
    height: 3.85,
  },
  {
    id: 'langchain',
    name: 'LangChain',
    shortLabel: 'LANGCHAIN',
    category: 'Applied AI & Agents',
    summary: 'RAG pipelines, structured-output chains, and tool-calling agents grounded in documents and APIs.',
    details: ['Retrieval-augmented generation (RAG)', 'Tool orchestration & prompt engineering', 'Vector search with ChromaDB & Pinecone'],
    arcOffset: [0, -1.05],
    height: 4.35,
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    shortLabel: 'MONGODB',
    category: 'Data Persistence',
    summary: 'Flexible document modeling for application telemetry, workflow payloads, and rapid backend iteration.',
    details: ['Schema design & indexing strategies', 'Aggregation pipelines for analytics', 'Paired alongside PostgreSQL when ACID matters'],
    arcOffset: [2.25, -0.3],
    height: 3.65,
  },
  {
    id: 'angular',
    name: 'Angular',
    shortLabel: 'ANGULAR',
    category: 'Enterprise Portals',
    summary: 'Structured SPAs using modern Angular Signals for enterprise portals and analytics libraries.',
    details: ['Signal-based reactive state (Angular 21)', 'Enterprise healthcare & HR portal flows', 'Strict TypeScript module boundaries'],
    arcOffset: [4.4, 1.35],
    height: 3.15,
  },
];

export const SUPPORTING_STACK = [
  'Java & Spring Boot',
  'PostgreSQL',
  'ChromaDB / Pinecone',
  'Docker',
  'GitHub Actions',
  'n8n',
];
