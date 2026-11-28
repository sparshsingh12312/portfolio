// Single source of truth for all portfolio content.
// Fields marked TODO(verify) / TODO(date) are intentionally left for the owner to fill in.

export const REPO_URL = 'https://github.com/S-AI-Projects/typescript';
export const PR_LIST_URL = 'https://github.com/S-AI-Projects/typescript/pulls/sparshsingh12312';
const prUrl = (n: number) => `${REPO_URL}/pull/${n}`;

export const profile = {
  name: 'Sparsh Singh',
  title: 'Aspiring AI Engineer',
  location: 'Pune, Maharashtra, India',
  email: 'sparshinghop9000@gmail.com',
  phone: '8299729212',
  github: 'https://github.com/sparshsingh12312',
  linkedin: 'https://www.linkedin.com/in/sparsh-singh-79316b42b/',
  resume: './resume.pdf',
};

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contributions', href: '#contributions' },
  { label: 'Projects', href: '#projects' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

export const about =
  "I'm a first-year B.Tech student in Computer Science & Engineering (AI & ML) at Ajeenkya DY Patil University, Pune, with an expected graduation in 2030. My technical focus is artificial intelligence and machine learning, and I enjoy building web applications alongside it. I'm deepening my knowledge through open-source contributions, hackathons and hands-on projects. My goal is to become an AI Engineer, and I'm looking for internships where I can learn by building real AI systems.";

export type SkillChip = { name: string; proof: string };
export type SkillGroup = { category: string; skills: SkillChip[] };

const FLOWPILOT_FORK = 'https://github.com/sparshsingh12312/flowpilot';
const NOVA_FORK = 'https://github.com/sparshsingh12312/NovaStudios';

export const skillGroups: SkillGroup[] = [
  { category: 'Languages', skills: [{ name: 'TypeScript', proof: PR_LIST_URL }] },
  {
    category: 'Tools',
    skills: [
      { name: 'Git', proof: PR_LIST_URL },
      { name: 'GitHub', proof: PR_LIST_URL },
    ],
  },
  {
    category: 'Web',
    skills: [
      { name: 'React', proof: FLOWPILOT_FORK },
      { name: 'Tailwind CSS', proof: FLOWPILOT_FORK },
      { name: 'HTML', proof: NOVA_FORK },
      { name: 'CSS', proof: NOVA_FORK },
      { name: 'JavaScript', proof: NOVA_FORK },
    ],
  },
];

export const interests = ['Artificial Intelligence', 'Machine Learning'];

export type Contribution = {
  taskId: string;
  pr: number;
  title: string;
  url: string;
  status: 'Open';
  whatChanged: string;
  why: string;
};

export const contributionsMeta = {
  repoName: 'S-AI-Projects/typescript',
  repoUrl: REPO_URL,
  prListUrl: PR_LIST_URL,
};

const pr = (n: number) => ({ pr: n, url: prUrl(n), status: 'Open' as const });

/** Fill each `why` with the real technical rationale from that PR. */
export const contributions: Contribution[] = [
  {
    taskId: 'R47-T020', ...pr(80),
    title: 'add flatten-array hints walkthrough and validation check',
    whatChanged: 'Adds a hints walkthrough and a validation check for the flatten-array exercise.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T019', ...pr(79),
    title: 'add isolated test runner for word-count with scenario checks',
    whatChanged: 'Adds an isolated test runner with scenario checks for the word-count exercise.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T018', ...pr(78),
    title: 'Add Diamond Exercise Metadata Validation and Maintenance Documentation',
    whatChanged: 'Adds metadata validation and maintenance documentation for the diamond exercise.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T017', ...pr(77),
    title: 'Add TypeScript-specific guidance for resistor-color',
    whatChanged: 'Adds TypeScript-specific guidance to the resistor-color exercise.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T016', ...pr(76),
    title: 'Explained two approaches to tournament in TypeScript',
    whatChanged: 'Documents two approaches to solving the tournament exercise in TypeScript.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T015', ...pr(75),
    title: 'Measure the scaling of the two-bucket reference',
    whatChanged: 'Measures how the two-bucket reference solution scales.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T014', ...pr(74),
    title: 'Clarify Squares in difference-of-squares reference (Fixes #14)',
    whatChanged: 'Clarifies the Squares logic in the difference-of-squares reference (fixes #14).',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T013', ...pr(73),
    title: 'Add mutation regression test and hint for transpose (Fixes #13)',
    whatChanged: 'Adds a mutation regression test and a hint for the transpose exercise (fixes #13).',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T012', ...pr(72),
    title: 'Make Game of Life test preparation reproducible',
    whatChanged: 'Makes the Game of Life test preparation reproducible.',
    why: 'TODO(verify)',
  },
  {
    taskId: 'R47-T011', ...pr(51),
    title: 'Explain canonical case decisions for nth-prime (Fixes #11)',
    whatChanged: 'Explains the canonical test-case decisions for nth-prime (fixes #11).',
    why: 'TODO(verify)',
  },
];

export type Project = {
  name: string;
  original: { label: string; url: string };
  fork: string;
  stack: string[];
  problem: string;
  architecture: string;
  contribution: string;
};

export const projects: Project[] = [
  {
    name: 'FlowPilot',
    original: { label: 'tushaar-05/flowpilot', url: 'https://github.com/tushaar-05/flowpilot' },
    fork: FLOWPILOT_FORK,
    stack: ['TypeScript', 'React', 'Tailwind CSS'],
    problem:
      'Student teams, startups and solo creators juggle fragmented to-do lists, spreadsheets and status chats that obscure sprint progress, task ownership and team metrics.',
    architecture:
      'Component-driven single-page React + TypeScript app with Tailwind; Kanban columns, task management controls and analytics panels in a soft-brutalist UI.',
    contribution: 'TODO(verify)',
  },
  {
    name: 'NovaStudios',
    original: { label: 'kartikktripathi/NovaStudios', url: 'https://github.com/kartikktripathi/NovaStudios' },
    fork: NOVA_FORK,
    stack: ['HTML', 'CSS', 'JavaScript'],
    problem:
      'Multi-section studio sites often have broken links, inconsistent call-to-action controls and unfinished card/media slots.',
    architecture:
      'Multi-section web codebase with HTML markup, styling and interactive controls for navigation, cards and actions.',
    contribution: 'TODO(verify)',
  },
];

export const education = {
  degree: 'B.Tech in Computer Science & Engineering (AI & ML)',
  institution: 'Ajeenkya DY Patil University, Pune',
  year: '1st year',
  graduation: 'Expected graduation 2030',
};

export type Achievement = {
  title: string;
  type: string;
  organizer: string;
  date: string;
  verifyUrl: string;
  /** Image/PDF in public/certificates/ used for the thumbnail, if available. */
  certificate?: string;
};

export const achievements: Achievement[] = [
  {
    title: 'Community Lead Manager – We Code Coders',
    type: 'Certificate of Internship (Ongoing)',
    organizer: 'We Code Coders · Community and Hackathon Operations',
    date: 'Since Oct 7, 2026 · Ongoing',
    verifyUrl: 'https://wecodecoders.in/verify/INTERN-VR6NKV',
    certificate: './certificates/wecodecoders-internship.jpg',
  },
  {
    title: 'WorldQuant Challenge – Gold Level',
    type: 'Certificate of Accomplishment (Gold)',
    organizer: 'WorldQuant BRAIN',
    date: 'Nov 2, 2026',
    verifyUrl: './certificates/worldquant-challenge-gold.jpg',
    certificate: './certificates/worldquant-challenge-gold.jpg',
  },
  {
    title: 'Hacktoberfest 2026',
    type: 'Certificate of Achievement (Participant)',
    organizer: 'MLH + DEV with Newton School of Technology, ADYPU',
    date: 'Oct 24-25, 2026',
    verifyUrl: './certificates/hacktoberfest-2026.jpg',
    certificate: './certificates/hacktoberfest-2026.jpg',
  },
  {
    title: 'Portfolio Design Hackathon 2026 – Build, Deploy & Showcase Your Creative',
    type: 'Certificate of Participation',
    organizer: 'Skillinf on Unstop',
    date: 'TODO(date)',
    verifyUrl: 'https://unstop.com/certificate-preview/b703dd90-b7ba-471c-9359-cd75c9069d00',
    certificate: './certificates/portfolio-design-hackathon-2026.jpg',
  },
  {
    title: "RAGNAROK, TantraFiesta'26, IIIT Nagpur (Team Power House)",
    type: 'Certificate of Participation',
    organizer: 'Unstop',
    date: 'TODO(date)',
    verifyUrl: 'https://unstop.com/certificate-preview/5e74c71e-9044-4fe6-b49c-30564d50e122',
    certificate: './certificates/ragnarok-tantrafiesta-26.jpg',
  },
];

/** Rotating hero subtitle (first entry is the title above). */
export const roles = [profile.title, 'TypeScript Contributor', 'Open-Source Learner'];

/** About fact chips, derived only from the data above. */
export const aboutFacts = [
  education.institution,
  `${education.year} · ${education.graduation}`,
  `${contributions.length} open PRs · ${contributionsMeta.repoName}`,
  profile.location,
];
