import { GitHubRepo, REPOSITORIES } from './githubData';

export type EarthId = 'earth-616' | 'earth-838' | 'earth-10005';

export interface EarthMeta {
  id: EarthId;
  name: string;
  label: string;
  subtitle: string;
  portfolioChapter: string;
  pos: [number, number, number];
  arenaPos: [number, number, number];
  radius: number;
  baseColor: string;
  landColor: string;
  cityColor: string;
  crackColor: string;
  atmoColor: string;
  accentHex: string;
  defenders: string[];
}

export const THREE_EARTHS: EarthMeta[] = [
  {
    id: 'earth-616',
    name: 'EARTH-616',
    label: 'Earth-616',
    subtitle: 'Ruins of Stark Tower',
    portfolioChapter: 'AI Agents, Backend & Flagships',
    pos: [-92, 6, -72],
    arenaPos: [-56, 0, -42],
    radius: 20,
    baseColor: '#092440',
    landColor: '#144d33',
    cityColor: '#fbbf24',
    crackColor: '#ef4444',
    atmoColor: '#38bdf8',
    accentHex: '#38bdf8',
    defenders: ['cap', 'ironman'],
  },
  {
    id: 'earth-838',
    name: 'EARTH-838',
    label: 'Earth-838',
    subtitle: 'Shattered Sanctum & Illuminati',
    portfolioChapter: 'Dev Tooling & Web Portals',
    pos: [94, 12, -82],
    arenaPos: [58, 2, -48],
    radius: 19,
    baseColor: '#0d3f4d',
    landColor: '#926227',
    cityColor: '#67e8f9',
    crackColor: '#f59e0b',
    atmoColor: '#f59e0b',
    accentHex: '#f59e0b',
    defenders: ['strange', 'widow'],
  },
  {
    id: 'earth-10005',
    name: 'EARTH-10005',
    label: 'Earth-10005',
    subtitle: 'Battleworld Incursion Crag',
    portfolioChapter: 'Open Source, Games & Origin Labs',
    pos: [0, 4, -172],
    arenaPos: [0, -2, -126],
    radius: 22,
    baseColor: '#24090c',
    landColor: '#3d1212',
    cityColor: '#f97316',
    crackColor: '#ef4444',
    atmoColor: '#ef4444',
    accentHex: '#ef4444',
    defenders: ['thor', 'hulk'],
  },
];

// Explicit, meaningful assignment of all 25 repositories across the 3 Earths
const EARTH_ASSIGNMENTS: Record<string, EarthId> = {
  // Earth-616: AI, Backend, Flagships & Enterprise Portals
  'Ai-Agent-PDF-Buddy': 'earth-616',
  'HR-Portal': 'earth-616',
  'game-tracker': 'earth-616',
  'Portfolio': 'earth-616',
  'CodeClause_Sentimental-Analaysis': 'earth-616',
  'CodeClause_PDF_to_Word_Website': 'earth-616',
  'Real-Time-Chat': 'earth-616',
  'spec': 'earth-616',

  // Earth-838: Dev Tooling, JSON Workspaces, Frontend & Portals
  'inojson-clientscript-diff': 'earth-838',
  'json-compare': 'earth-838',
  'ForgeJSON': 'earth-838',
  'NGO-DEMO': 'earth-838',
  'CineFlix': 'earth-838',
  'UI-Component-Library': 'earth-838',
  'eshop': 'earth-838',
  'online-shopping': 'earth-838',
  'CodeClause_Quiz_App': 'earth-838',

  // Earth-10005: Origins, Open Source, Experiments & Games
  'rahuldevpradhan99': 'earth-10005',
  'Quizz-App': 'earth-10005',
  'hacktoberfest': 'earth-10005',
  'Weather-App': 'earth-10005',
  'tetris': 'earth-10005',
  'RooMMiiee': 'earth-10005',
  '30days30projects': 'earth-10005',
  'kaal-coder': 'earth-10005',
};

export function getEarthIdForRepo(repo: GitHubRepo): EarthId {
  return EARTH_ASSIGNMENTS[repo.name] ?? 'earth-616';
}

export function getEarthMeta(id: EarthId): EarthMeta {
  return THREE_EARTHS.find((e) => e.id === id) ?? THREE_EARTHS[0];
}

export function getReposForEarth(earthId: EarthId): GitHubRepo[] {
  return REPOSITORIES.filter((r) => getEarthIdForRepo(r) === earthId);
}

export interface AvengerDef {
  id: 'cap' | 'ironman' | 'strange' | 'widow' | 'thor' | 'hulk';
  name: string;
  shortName: string;
  role: string;
  earthId: EarthId;
  color: string;
  secondaryColor: string;
  hp: number;
  battleLine: string;
  defeatedLine: string;
  rallyLine: string;
  offsetOnArena: [number, number];
}

export const AVENGER_DEFS: AvengerDef[] = [
  {
    id: 'cap',
    name: 'Captain America',
    shortName: 'Cap',
    role: 'Shield Bearer',
    earthId: 'earth-616',
    color: '#2563eb',
    secondaryColor: '#ef4444',
    hp: 90,
    battleLine: 'I can do this all day.',
    defeatedLine: 'Shield cracked... still standing.',
    rallyLine: 'Avengers... on your left.',
    offsetOnArena: [-7, -2],
  },
  {
    id: 'ironman',
    name: 'Iron Man',
    shortName: 'Tony',
    role: 'Mark-85 Damaged',
    earthId: 'earth-616',
    color: '#dc2626',
    secondaryColor: '#fbbf24',
    hp: 95,
    battleLine: 'Suit at 9%. Still flying.',
    defeatedLine: 'FRIDAY... keep the core warm.',
    rallyLine: 'Let’s give Doom one more spark.',
    offsetOnArena: [7, -4],
  },
  {
    id: 'strange',
    name: 'Doctor Strange',
    shortName: 'Strange',
    role: 'Master of Mystic Arts',
    earthId: 'earth-838',
    color: '#0ea5e9',
    secondaryColor: '#f59e0b',
    hp: 90,
    battleLine: 'I saw 14 million worlds burn.',
    defeatedLine: 'The mirror broke... not the will.',
    rallyLine: 'Open every portal. Now.',
    offsetOnArena: [-6.5, -3],
  },
  {
    id: 'widow',
    name: 'Black Widow',
    shortName: 'Natasha',
    role: 'Tactical Strike',
    earthId: 'earth-838',
    color: '#f43f5e',
    secondaryColor: '#38bdf8',
    hp: 75,
    battleLine: 'You missed your chance, Victor.',
    defeatedLine: 'Still breathing. Watch your back.',
    rallyLine: 'Whatever it takes.',
    offsetOnArena: [6.5, 2],
  },
  {
    id: 'thor',
    name: 'Thor',
    shortName: 'Thor',
    role: 'God of Thunder',
    earthId: 'earth-10005',
    color: '#38bdf8',
    secondaryColor: '#e2e8f0',
    hp: 110,
    battleLine: 'Bring me Doom!',
    defeatedLine: 'Thunder fades... never dies.',
    rallyLine: 'Stormbreaker answers!',
    offsetOnArena: [-7.5, -2],
  },
  {
    id: 'hulk',
    name: 'Hulk',
    shortName: 'Hulk',
    role: 'Gamma Enforcer',
    earthId: 'earth-10005',
    color: '#22c55e',
    secondaryColor: '#7e22ce',
    hp: 130,
    battleLine: 'HULK NEVER STOPS!',
    defeatedLine: 'Hulk... get back up...',
    rallyLine: 'HULK SMASH DOOM!',
    offsetOnArena: [7.5, -4],
  },
];
