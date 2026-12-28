export interface SkillCategory {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  powerLevel: number;
  skills: {
    name: string;
    role: string;
    mastery: number;
  }[];
}

export const ARSENAL_CATEGORIES: SkillCategory[] = [
  {
    id: 'genai',
    code: 'CORE-01',
    title: 'GenAI & Agentic AI',
    subtitle: 'Autonomous intelligence & retrieval orchestration',
    powerLevel: 96,
    skills: [
      { name: 'LLMs & Prompt Engineering', role: 'Reasoning & Structured Outputs', mastery: 95 },
      { name: 'RAG Pipelines', role: 'Context-Aware Knowledge Retrieval', mastery: 94 },
      { name: 'LangChain', role: 'Agent Chains & Tool Calling', mastery: 92 },
      { name: 'AI Agents', role: 'Autonomous Workflow Execution', mastery: 93 },
      { name: 'Pydantic', role: 'Schema Validation & Structured AI', mastery: 90 },
      { name: 'LLM Orchestration', role: 'Multi-Step Agentic Systems', mastery: 91 },
    ],
  },
  {
    id: 'backend',
    code: 'CORE-02',
    title: 'Backend & Microservices',
    subtitle: 'High-throughput distributed systems & APIs',
    powerLevel: 95,
    skills: [
      { name: 'Java & Spring Boot', role: 'Enterprise Microservices', mastery: 94 },
      { name: 'Python & FastAPI', role: 'High-Speed AI & Async APIs', mastery: 93 },
      { name: 'Node.js', role: 'Event-Driven Services & Tooling', mastery: 89 },
      { name: 'REST APIs', role: 'Resilient Contract Architecture', mastery: 96 },
      { name: 'Microservices', role: 'Scalable Domain Boundaries', mastery: 91 },
    ],
  },
  {
    id: 'languages',
    code: 'CORE-03',
    title: 'Languages',
    subtitle: 'Polyglot execution across systems & web',
    powerLevel: 94,
    skills: [
      { name: 'Java', role: 'Enterprise Backend & Core Systems', mastery: 94 },
      { name: 'Python', role: 'AI Engineering & Automation', mastery: 93 },
      { name: 'TypeScript', role: 'Type-Safe Full-Stack & Tooling', mastery: 91 },
      { name: 'JavaScript', role: 'Web Platforms & ClientScripts', mastery: 92 },
      { name: 'SQL', role: 'Relational Query Optimization', mastery: 89 },
      { name: 'Go', role: 'Fast Utility Services', mastery: 78 },
    ],
  },
  {
    id: 'data',
    code: 'CORE-04',
    title: 'Vector & Databases',
    subtitle: 'Semantic memory & transactional persistence',
    powerLevel: 90,
    skills: [
      { name: 'Pinecone', role: 'Cloud Vector Similarity Search', mastery: 89 },
      { name: 'ChromaDB', role: 'Local & Embedded Vector Stores', mastery: 91 },
      { name: 'PostgreSQL', role: 'ACID Relational Storage', mastery: 90 },
      { name: 'MongoDB', role: 'Flexible Document Persistence', mastery: 87 },
    ],
  },
  {
    id: 'frontend',
    code: 'CORE-05',
    title: 'Frontend Interfaces',
    subtitle: 'Tactical dashboards & reactive UIs',
    powerLevel: 88,
    skills: [
      { name: 'ReactJS', role: 'Interactive Component Systems', mastery: 90 },
      { name: 'Angular', role: 'Signals & Enterprise Portals', mastery: 88 },
      { name: 'HTML5 & CSS3', role: 'Responsive HUD & Motion', mastery: 92 },
    ],
  },
  {
    id: 'devops',
    code: 'CORE-06',
    title: 'DevOps & Automation',
    subtitle: 'Containerized deployment & workflow pipelines',
    powerLevel: 89,
    skills: [
      { name: 'Docker', role: 'Reproducible Service Containers', mastery: 89 },
      { name: 'Git & GitHub Actions', role: 'CI/CD & Version Control', mastery: 92 },
      { name: 'n8n', role: 'AI-Powered Workflow Automation', mastery: 88 },
      { name: 'Bitbucket & CI/CD', role: 'Enterprise Release Pipelines', mastery: 87 },
    ],
  },
];

export interface DossierMilestone {
  era: string;
  codename: string;
  role: string;
  summary: string;
  highlights: string[];
}

export const DOSSIER_TIMELINE: DossierMilestone[] = [
  {
    era: '2025 — PRESENT',
    codename: 'PROTOCOL: DOOMSDAY // AGENTIC ERA',
    role: 'GenAI & AI Agent Architect',
    summary:
      'Building autonomous AI agents, RAG document intelligence (Ai-Agent-PDF-Buddy), and privacy-first developer workspaces (ForgeJSON, inojson-clientscript-diff).',
    highlights: [
      'Gemini & LLM orchestration with structured Pydantic outputs',
      'Vector search pipelines with Pinecone & ChromaDB',
      'Zero-server-dependency developer tooling in TypeScript',
    ],
  },
  {
    era: '2023 — 2025',
    codename: 'PROTOCOL: CITADEL // ENTERPRISE SCALE',
    role: 'Associate Product Engineer (3+ Years Exp)',
    summary:
      'Engineering production backend services, REST APIs, and workflow automation for enterprise healthcare applications and full-stack platforms.',
    highlights: [
      'Java, Spring Boot & FastAPI microservices architecture',
      'Enterprise healthcare workflows & high-reliability APIs',
      'Dockerized CI/CD pipelines across GitHub Actions & Bitbucket',
    ],
  },
  {
    era: '2021 — 2023',
    codename: 'PROTOCOL: GENESIS // MULTIVERSE ORIGIN',
    role: 'Full-Stack & Open Source Explorer',
    summary:
      'Launched GitHub journey in Bhubaneswar, Odisha — shipping web apps, ML sentiment analysis notebooks, Go PDF converters, and Hackodex/Hacktoberfest contributions.',
    highlights: [
      'CineFlix movie platform & interactive web apps',
      'Go PDF-to-Word converter & Python Sentiment Analysis',
      'Open-source UI components & 30-day build sprints',
    ],
  },
];
