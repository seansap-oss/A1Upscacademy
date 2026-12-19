import { ViewId } from '../types';

export interface SolutionExamItem {
  label: string;
  key: string;
  tint: string;
  color: string;
  target: ViewId;
}

export interface SolutionGroup {
  heading: string;
  items: SolutionExamItem[];
}

export const SOLUTION_COLUMNS: SolutionGroup[][] = [
  [
    {
      heading: 'Government Jobs',
      items: [
        { label: 'UPSC CSE', key: 'upsc', tint: '#EEF2FF', color: '#1D4ED8', target: 'upsc' },
        { label: 'State PSC', key: 'state-psc', tint: '#ECFDF5', color: '#047857', target: 'storefront' },
        { label: 'RAS & RPSC', key: 'ras', tint: '#FEF2F2', color: '#B91C1C', target: 'storefront' },
        { label: 'SSC & Banking', key: 'ssc', tint: '#FFFBEB', color: '#B45309', target: 'upsc' },
        { label: 'Railways', key: 'railways', tint: '#FFF1F2', color: '#BE123C', target: 'upsc' },
        { label: 'Police & Patwari', key: 'police', tint: '#F0F9FF', color: '#0369A1', target: 'storefront' },
        { label: 'Defence & SSB', key: 'defence', tint: '#F0FDF4', color: '#15803D', target: 'storefront' },
      ],
    },
  ],
  [
    {
      heading: 'Teaching & Academia',
      items: [
        { label: 'CTET & TET', key: 'ctet', tint: '#FDF4FF', color: '#A21CAF', target: 'storefront' },
        { label: 'UGC NET & CSIR NET', key: 'net', tint: '#F5F3FF', color: '#6D28D9', target: 'storefront' },
        { label: 'IIT JAM', key: 'jam', tint: '#ECFEFF', color: '#0E7490', target: 'storefront' },
      ],
    },
    {
      heading: 'Entrance Exams',
      items: [
        { label: 'JEE & NEET', key: 'jee', tint: '#FEF2F2', color: '#DC2626', target: 'upsc' },
        { label: 'CUET', key: 'cuet', tint: '#F0F9FF', color: '#0284C7', target: 'upsc' },
        { label: 'CAT & MBA', key: 'cat', tint: '#ECFDF5', color: '#059669', target: 'storefront' },
        { label: 'CLAT & AILET', key: 'clat', tint: '#F5F3FF', color: '#7C3AED', target: 'storefront' },
        { label: 'Design entrance', key: 'design', tint: '#FDF2F8', color: '#DB2777', target: 'storefront' },
        { label: 'Sainik & Navodaya', key: 'sainik', tint: '#ECFDF5', color: '#0F766E', target: 'storefront' },
      ],
    },
  ],
  [
    {
      heading: 'Medical & Engineering PG',
      items: [
        { label: 'NEET PG & FMGE', key: 'neetpg', tint: '#FFF1F2', color: '#E11D48', target: 'storefront' },
        { label: 'Nursing & pharmacy', key: 'nursing', tint: '#ECFEFF', color: '#0891B2', target: 'storefront' },
        { label: 'GATE & ESE', key: 'gate', tint: '#F1F5F9', color: '#334155', target: 'upsc' },
      ],
    },
    {
      heading: 'Professional & Legal',
      items: [
        { label: 'CA & CFA', key: 'ca', tint: '#EEF2FF', color: '#4338CA', target: 'storefront' },
        { label: 'ACCA & US CMA', key: 'acca', tint: '#F0F9FF', color: '#0369A1', target: 'storefront' },
        { label: 'Judiciary', key: 'judiciary', tint: '#FFFBEB', color: '#92400E', target: 'upsc' },
        { label: 'Trading academies', key: 'trading', tint: '#F0FDF4', color: '#166534', target: 'live' },
      ],
    },
  ],
  [
    {
      heading: 'Study Abroad & Languages',
      items: [
        { label: 'IELTS & PTE', key: 'ielts', tint: '#EFF6FF', color: '#2563EB', target: 'live' },
        { label: 'Language coaching', key: 'lang', tint: '#FFF7ED', color: '#C2410C', target: 'live' },
      ],
    },
    {
      heading: 'Schools & Skills',
      items: [
        { label: 'K-12 & tuitions', key: 'k12', tint: '#F5F3FF', color: '#6D28D9', target: 'dashboard' },
        { label: 'Olympiad coaching', key: 'olympiad', tint: '#F0FDF4', color: '#15803D', target: 'upsc' },
        { label: 'Computer & IT', key: 'it', tint: '#ECFEFF', color: '#0E7490', target: 'dashboard' },
      ],
    },
  ],
];

export const PRODUCT_MENU_ITEMS: {
  title: string;
  desc: string;
  target: ViewId;
  tint: string;
  color: string;
  key: 'app' | 'drm' | 'mock' | 'mains' | 'live' | 'admin';
}[] = [
  {
    key: 'app',
    title: 'Your own coaching app',
    desc: 'Branded web, iPhone PWA now, Android & iOS native next',
    target: 'dashboard',
    tint: '#EFF6FF',
    color: '#1D4ED8',
  },
  {
    key: 'drm',
    title: 'Course video protection',
    desc: 'Dynamic user watermark, HLS hosting & leak deterrence',
    target: 'dashboard',
    tint: '#FFF1F2',
    color: '#BE123C',
  },
  {
    key: 'mock',
    title: 'Mock test & CBT software',
    desc: 'UPSC +2 / -0.66 timer, question sheet & solutions',
    target: 'upsc',
    tint: '#EEF2FF',
    color: '#4338CA',
  },
  {
    key: 'mains',
    title: 'Mains evaluation desk',
    desc: 'Student copy upload, rubric sliders & evaluator queue',
    target: 'upsc',
    tint: '#FFFBEB',
    color: '#B45309',
  },
  {
    key: 'live',
    title: 'Zoom & hybrid classroom',
    desc: 'Live webinars, room check-in & auto replay archive',
    target: 'live',
    tint: '#ECFDF5',
    color: '#047857',
  },
  {
    key: 'admin',
    title: 'Multi-tenant admin console',
    desc: 'Toggle modules, manage video hosting, leads & academies',
    target: 'admin',
    tint: '#F1F5F9',
    color: '#334155',
  },
];

export interface GuideArticle {
  id: string;
  category: string;
  readTime: string;
  title: string;
  summary: string;
  steps: string[];
}

export const COACHING_GUIDES: GuideArticle[] = [
  {
    id: 'solo-launch',
    category: 'Getting Started',
    readTime: '4 min read',
    title: 'Launch a solo UPSC or State PCS batch in 7 days',
    summary: 'How a single teacher goes from raw lecture videos to a branded storefront, checkout, and iPhone-installable app without hiring developers.',
    steps: [
      'Pick Starter or Growth package inside Admin → Brand and set your academy name and color.',
      'Queue your first recorded classes inside Admin → Videos (1080p HLS with watermark enabled).',
      'Schedule one free Zoom open seminar in Live Classes to capture student leads.',
      'Share your link and let iPhone users add it straight to their Home Screen via Safari.',
    ],
  },
  {
    id: 'hybrid-setup',
    category: 'Hybrid Institutes',
    readTime: '5 min read',
    title: 'Run an offline classroom and online app together',
    summary: 'A practical playbook for Delhi, Prayagraj, Patna, and Pune institutes serving bench students and remote aspirants in the same cohort.',
    steps: [
      'Connect your smartboard camera feed to Zoom Meeting/Webinar linked in Live Classes.',
      'Track walk-in attendance alongside online registrations with the hybrid +1 Room counter.',
      'Archive each recorded lecture back into the batch with dynamic student watermarking.',
      'Route both scanned offline copies and online PDFs into the same Mains Evaluation Queue.',
    ],
  },
  {
    id: 'stop-piracy',
    category: 'Security & DRM',
    readTime: '4 min read',
    title: 'Stop lecture leaks on Telegram with layered DRM',
    summary: 'Combine dynamic watermarks, signed HLS delivery, and single-device policies to trace and deter unauthorized sharing.',
    steps: [
      'Turn on Dynamic DRM Watermark in Admin → Modules so every frame displays the learner email/phone.',
      'Configure Bunny Stream or Cloudflare Stream keys in .env for signed, expiring playback URLs.',
      'Limit concurrent sessions per account once connected to your PostgreSQL user table.',
      'Pair PWA with Capacitor native builds for OS-level screen-recording protection (Phase 3+ roadmap).',
    ],
  },
  {
    id: 'mains-sla',
    category: 'UPSC Workflow',
    readTime: '6 min read',
    title: 'Maintain a 48-hour Mains answer evaluation SLA',
    summary: 'Organize mentors and evaluators with structured rubrics so high-ticket mentorship cohorts retain students through Mains.',
    steps: [
      'Standardize scoring across Structure, Content, and Examples inside the Mains Evaluation Desk.',
      'Assign evaluators with dedicated role accounts so they only access the grading queue.',
      'Use AI Study Tools to draft model frameworks and Prelims pointers from daily editorials.',
      'Review turnaround metrics weekly from the pending vs evaluated queue counts.',
    ],
  },
];
