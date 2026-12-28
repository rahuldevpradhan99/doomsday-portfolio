export interface ProjectSlot {
  id: string;
  slot: string;
  name: string;
  language: string;
  shortDesc: string;
  description: string;
  link: string;
  linkLabel: string;
  offset: [number, number, number];
  rotY: number;
}

/**
 * Top 4 original flagship repositories from https://github.com/rahuldevpradhan99.
 * Swap entries or links here anytime to feature different repos on the 3D War-Table.
 */
export const PROJECT_SLOTS: ProjectSlot[] = [
  {
    id: 'proj-01',
    slot: '01',
    name: 'Ai-Agent-PDF-Buddy',
    language: 'TypeScript · AI Agent',
    shortDesc: 'Chat with uploaded PDFs via Gemini API',
    description:
      'Sample AI agent built with the free Gemini API that lets you upload PDFs into a folder and chat directly with their contents.',
    link: 'https://github.com/rahuldevpradhan99/Ai-Agent-PDF-Buddy',
    linkLabel: 'View on GitHub',
    offset: [-2.85, 2.55, 0.35],
    rotY: 0.34,
  },
  {
    id: 'proj-02',
    slot: '02',
    name: 'ForgeJSON',
    language: 'TypeScript · Dev Tool',
    shortDesc: 'Privacy-first local JSON workspace',
    description:
      'Professional, privacy-first JSON developer workspace. Zero AI, zero API costs, and zero server-side JSON processing.',
    link: 'https://github.com/rahuldevpradhan99/ForgeJSON',
    linkLabel: 'View on GitHub',
    offset: [-0.95, 2.95, -0.85],
    rotY: 0.11,
  },
  {
    id: 'proj-03',
    slot: '03',
    name: 'inojson-clientscript-diff',
    language: 'JavaScript · Studio',
    shortDesc: 'Compare & merge low-code JS bundles',
    description:
      'InoJson ClientScripts Compare & Diff Studio: extract, compare, edit, merge, and convert escaped JavaScript in low-code JSON bundles.',
    link: 'https://github.com/rahuldevpradhan99/inojson-clientscript-diff',
    linkLabel: 'View on GitHub',
    offset: [0.95, 2.95, -0.85],
    rotY: -0.11,
  },
  {
    id: 'proj-04',
    slot: '04',
    name: 'game-tracker',
    language: 'Angular 21 · Node.js',
    shortDesc: 'Game library & PSN analytics dashboard',
    description:
      'Full-featured video game library and PlayStation Network analytics dashboard built with Angular 21 Signals and Node.js.',
    link: 'https://github.com/rahuldevpradhan99/game-tracker',
    linkLabel: 'View on GitHub',
    offset: [2.85, 2.55, 0.35],
    rotY: -0.34,
  },
];

export const ALL_REPOS_URL = 'https://github.com/rahuldevpradhan99?tab=repositories';
