export type ProjectCategory = 'research' | 'personal' | 'commission';

export type ProjectId =
  | 'drama-corpus'
  | 'bhu-research'
  | 'frolympics'
  | 'zed-dual-agent'
  | 'study'
  | 'stammering'
  | 'cinnistry'
  | 'jewelry'
  | 'zenvora'
  | 'guessr'
  | 'places'
  | 'quiz';

export interface ProjectMetric {
  value: string;
  label: string;
  id: string;
  tooltip: string;
}

export interface ProjectBeforeAfter {
  before: string;
  after: string;
}

export interface ProjectItem {
  id: ProjectId;
  title: string;
  summary: string;
  beforeAfter?: ProjectBeforeAfter;
  category: ProjectCategory;
  categoryLabel: string;
  year?: string;
  url: string;
  internalLink?: boolean;
  caseStudyUrl?: string;
  caseStudyLabel?: string;
  highlights?: string[];
  featuredDefault?: boolean;
  toplineLeft: string;
  toplineRight?: string;
  caption: string;
  cta: string;
  metric?: ProjectMetric;
  resumeDescription: string;
  resumeLinkLabel: string;
}

export interface ResearchItem {
  title: string;
  subtitle: string;
  authors: string;
  venue: string;
  year: string;
  url: string;
  ctaLabel?: string;
  external?: boolean;
}

export interface LeadershipItem {
  role: string;
  organization: string;
  year?: string;
  description: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface Profile {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  tagline: string;
  email: string;
  about: string;
  resumeSummary: string;
}

export const profile: Profile = {
  name: 'Ibrahim Haroon',
  firstName: 'IBRAHIM',
  lastName: 'HAROON',
  role: 'A-Level student & systems builder',
  tagline: 'Web systems, local tools, and empirical studies.',
  email: 'ibrahim.haroon.91308@gmail.com',
  about: 'TBA.',
  resumeSummary:
    'A-Level student building web apps, event databases, local tools, and applied research.'
};

export const research: ResearchItem = {
  title: 'Where should the Next Basic Health Units Go?',
  subtitle:
    'Minimax-regret Site Selection under Travel-Time Uncertainty in the Lahore-Kasur Corridor, Pakistan',
  authors: 'Muhammad Ibrahim Haroon & Kashir Zaman',
  venue: 'SSRN',
  year: '2026',
  url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7666241',
  ctaLabel: 'Read paper',
  external: true
};

export const researchItems: ResearchItem[] = [
  {
    title: 'Voices and topics in Pakistani television drama, 1974-2024',
    subtitle:
      'Acoustic speaking share, minutes per recorded hour, and audited dialogue topics across 44 Urdu serials (817 recordings, ~529.5 hours)',
    authors:
      'Muhammad Ibrahim Haroon · Paired human audit: Hamdan Akif Bhatti & Muhammad Taha Bajwa',
    venue: 'Interactive data explorer · Preprint',
    year: '2026',
    url: '/work/pakistani-drama-corpus',
    ctaLabel: 'Open interactive explorer',
    external: false
  },
  research
];

export const leadership: LeadershipItem[] = [
  {
    role: 'Director General, Registration',
    organization: 'Frolympics ’26',
    year: '2026',
    description:
      'Ran registration for about 699 sports players and 31 observers. Replaced paper shoebox forms with an offline walk-in web app, a Google Sheets review workbook (CONFIRM APPLICANTS), and separate rosters for 16 sports.',
    linkUrl: '/work/frolympics-system',
    linkLabel: 'View system architecture'
  }
];

export const projects: ProjectItem[] = [
  {
    id: 'drama-corpus',
    title: 'Voices & Topics in Pakistani TV Drama (1974–2024)',
    summary:
      'Prime-time Urdu serials are one of Pakistan’s main shared spaces for debating marriage, family authority, and women’s work. I tracked acoustic speaking share and dialogue topics across 44 dramas (817 recordings, ~529.5 hours) from 1974 PTV broadcasts to 2024 private channels to test nostalgia against broadcast data.',
    category: 'research',
    categoryLabel: 'Computational Media Research',
    year: '2026',
    url: '/work/pakistani-drama-corpus',
    internalLink: true,
    featuredDefault: true,
    toplineLeft: 'Research · Computational Media',
    toplineRight: '1974–2024',
    caption: '44 Urdu dramas · Interactive explorer',
    cta: 'Open explorer →',
    metric: {
      value: '529.5 hrs',
      label: '44 dramas · 2.65M words',
      id: 'drama-corpus-hours',
      tooltip: '817 audio units (~529.5 hours) and 23,567 retained topic windows across 44 Pakistani Urdu dramas'
    },
    resumeDescription:
      'Longitudinal acoustic and topic study across 44 Pakistani Urdu dramas (817 audio units, ~529.5 hours) with interactive data explorer.',
    resumeLinkLabel: 'Open interactive explorer'
  },
  {
    id: 'bhu-research',
    title: 'Where should the Next Basic Health Units Go?',
    summary:
      'Minimax-regret facility site selection under travel-time uncertainty across the Lahore-Kasur corridor, Pakistan.',
    category: 'research',
    categoryLabel: 'Applied Optimization Research',
    year: '2026',
    url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7666241',
    toplineLeft: 'Research · Applied Optimization',
    toplineRight: '2026',
    caption: 'Lahore-Kasur Corridor · SSRN Preprint',
    cta: 'Read paper →',
    metric: {
      value: 'Minimax',
      label: 'Regret site-selection model',
      id: 'bhu-ssrn',
      tooltip: 'Minimax-regret clinic site selection under travel-time uncertainty (SSRN abstract_id=7666241)'
    },
    resumeDescription:
      'Minimax-regret clinic site selection under travel-time uncertainty in the Lahore-Kasur corridor (SSRN).',
    resumeLinkLabel: 'Read paper on SSRN'
  },
  {
    id: 'frolympics',
    title: 'Frolympics ’26',
    summary:
      'Registration and check-in system built for our school sports Olympiad (~699 sports players and 31 observers across 16 sports).',
    beforeAfter: {
      before: 'Paper forms kept in shoeboxes and manual check-in lists that stalled when Wi-Fi dropped.',
      after: 'Offline walk-in desk (IndexedDB → Firestore live list), a Google Sheets review workbook, and 16 limited-data sport rosters.'
    },
    category: 'personal',
    categoryLabel: 'Database & Web System',
    year: '2026',
    url: 'https://frolympics26.web.app/',
    caseStudyUrl: '/work/frolympics-system',
    caseStudyLabel: 'Read database & architecture case study',
    featuredDefault: true,
    toplineLeft: 'Frolympics ’26',
    toplineRight: '2026',
    caption: 'frolympics26.web.app',
    cta: 'Visit website',
    metric: {
      value: '6.3k',
      label: 'page views',
      id: 'frolympics-views',
      tooltip: '6,264 page views · 7 Sep–5 Dec 2026'
    },
    resumeDescription:
      'Public event site (6.3k page views, 7 Sep–5 Dec 2026) paired with an offline walk-in desk, Apps Script review workbook, and limited-data rosters for ~699 players and 31 observers.',
    resumeLinkLabel: 'frolympics26.web.app'
  },
  {
    id: 'zed-dual-agent',
    title: 'zed-dual-agent',
    summary:
      'Persistent Windows Named-Pipe daemon linking OpenAI Codex and Google Antigravity inside Zed so I could stop cold-starting CLIs or copy-pasting diffs. Tested on 6 late-2026 Python library bug-fix PRs across 18 runs with git history and web access stripped: mandatory two-model review tied Codex solo (6/6, p = 1.0) at 3.09x the uncached token cost while curbing Antigravity solo’s larger edits (28.8 vs. 91.8 avg diff lines).',
    highlights: [
      'Windows Named Pipes + Win32 CreateProcessW',
      '42/42 mock-CLI IPC tests',
      '18 leak-free runs (pytest, urllib3, black, starlette, packaging)'
    ],
    category: 'personal',
    categoryLabel: 'Systems Tool & Empirical Benchmark',
    year: '2026',
    url: 'https://github.com/lolyup/zed-dual-agent',
    caseStudyUrl: '/work/zed-dual-agent',
    caseStudyLabel: 'Explore 6-PR benchmark & IPC notes',
    featuredDefault: true,
    toplineLeft: 'Windows IPC · Multi-Agent Eval',
    toplineRight: '2026',
    caption: 'github.com/lolyup/zed-dual-agent',
    cta: 'View repo & results →',
    metric: {
      value: '3.09×',
      label: 'tokens for 6/6 tie vs. solo',
      id: 'zed-dual-agent-bench',
      tooltip:
        '6/6 pass rate for both dual-agent and codex-solo (p = 1.0) across 18 leak-free Python PR runs; mandatory council used 885,772 vs. 286,796 uncached tokens across the 5 complete non-timeout pairs'
    },
    resumeDescription:
      'Windows Named-Pipe daemon connecting Codex and Antigravity in Zed (42/42 mock IPC tests), paired with a 3-arm benchmark on 6 late-2026 Python PRs (18 leak-free runs) where mandatory two-model review tied Codex solo (6/6) at 3.09x uncached token cost.',
    resumeLinkLabel: 'github.com/lolyup/zed-dual-agent'
  },
  {
    id: 'study',
    title: 'AS Level Prep Dashboard',
    summary: 'Cambridge AS Level syllabus tracker and exam planner.',
    category: 'personal',
    categoryLabel: 'Personal project',
    year: '2024',
    url: 'https://cambridgeoverview.web.app/',
    toplineLeft: 'AS Level Prep',
    toplineRight: '2024',
    caption: 'A personal learning project',
    cta: 'Visit dashboard',
    metric: {
      value: '131',
      label: 'regular users',
      id: 'study-users',
      tooltip: '131 regular users · 7 Sep 2025–5 Dec 2026'
    },
    resumeDescription:
      'Cambridge AS Level study planner · 131 regular users (7 Sep 2025–5 Dec 2026).',
    resumeLinkLabel: 'cambridgeoverview.web.app'
  },
  {
    id: 'stammering',
    title: 'Something Worth Saying',
    summary:
      'Free browser-local English & Urdu stammering tools, listener guides, and 22-group directory.',
    category: 'personal',
    categoryLabel: 'Personal project',
    year: '2026',
    url: 'https://stammeringlhr.web.app/',
    toplineLeft: 'Something Worth Saying',
    toplineRight: '2026',
    caption: 'stammeringlhr.web.app',
    cta: 'Visit website',
    resumeDescription:
      'Free, browser-local English & Urdu stammering tools, listener guides, and peer group directory.',
    resumeLinkLabel: 'stammeringlhr.web.app'
  },
  {
    id: 'cinnistry',
    title: 'Cinnistry',
    summary: 'Menu and brand website commissioned for a Lahore cinnamon-roll bakery.',
    category: 'commission',
    categoryLabel: 'Commission',
    url: 'https://cinnistryco.web.app/',
    toplineLeft: 'Cinnistry',
    toplineRight: 'Commission',
    caption: 'cinnistryco.web.app',
    cta: 'Visit website',
    resumeDescription: 'Commissioned menu and brand site for a Lahore bakery.',
    resumeLinkLabel: 'cinnistryco.web.app'
  },
  {
    id: 'jewelry',
    title: 'Jewels of Joy',
    summary: 'Product catalog website commissioned for an independent jewelry label.',
    category: 'commission',
    categoryLabel: 'Commission',
    year: '2024',
    url: 'https://akifjewelry.web.app/',
    toplineLeft: 'Jewels of Joy',
    toplineRight: '2024',
    caption: 'Jewelry website · Commission',
    cta: 'Visit website',
    resumeDescription: 'Commissioned jewelry website and product catalog.',
    resumeLinkLabel: 'akifjewelry.web.app'
  },
  {
    id: 'zenvora',
    title: 'Zenvora Global',
    summary: 'Company website commissioned for a Himalayan salt exporter.',
    category: 'commission',
    categoryLabel: 'Commission',
    url: 'https://thezenvoraglobal.com/',
    toplineLeft: 'Zenvora Global',
    caption: 'thezenvoraglobal.com',
    cta: 'Visit website',
    resumeDescription: 'Commissioned company website for a Himalayan salt exporter.',
    resumeLinkLabel: 'thezenvoraglobal.com'
  },
  {
    id: 'guessr',
    title: 'LHRGuessr',
    summary: 'Street-location guessing game set around Lahore landmarks.',
    category: 'personal',
    categoryLabel: 'Personal project',
    url: 'https://lhrguessr.web.app/',
    toplineLeft: 'LHRGuessr',
    caption: 'lhrguessr.web.app',
    cta: 'Visit website',
    resumeDescription: 'Street-location guessing game set in Lahore.',
    resumeLinkLabel: 'lhrguessr.web.app'
  },
  {
    id: 'places',
    title: 'Third Space Index',
    summary: 'Searchable directory of public third spaces and hangouts around Lahore.',
    category: 'personal',
    categoryLabel: 'Personal project',
    url: 'https://lhrplaces.web.app/',
    toplineLeft: 'Third Space Index',
    caption: 'lhrplaces.web.app',
    cta: 'Visit website',
    resumeDescription: 'Directory mapping public third spaces across Lahore.',
    resumeLinkLabel: 'lhrplaces.web.app'
  },
  {
    id: 'quiz',
    title: 'Python Quiz App',
    summary: 'Browser-based Python quiz built for a school CS event.',
    category: 'personal',
    categoryLabel: 'Personal project',
    year: '2024',
    url: '/assets/cs-event-quiz-site/index.html',
    toplineLeft: 'Python Quiz',
    toplineRight: '2024',
    caption: 'An interactive quiz experiment',
    cta: 'Play the quiz',
    resumeDescription: 'Browser-based Python quiz built for a school CS event.',
    resumeLinkLabel: 'Open Python Quiz App'
  }
];
