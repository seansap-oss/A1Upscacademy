export type ViewId = 'storefront' | 'dashboard' | 'upsc' | 'live' | 'guides' | 'admin';

export type AccentPresetId = 'saffron' | 'teal' | 'indigo' | 'berry' | 'emerald';

export interface AccentPreset {
  id: AccentPresetId;
  name: string;
  primary: string;
  soft: string;
  dark: string;
  tag: string;
}

export interface ModuleFlags {
  liveStudio: boolean;
  prelimsCbt: boolean;
  mainsEval: boolean;
  currentAffairs: boolean;
  drmWatermark: boolean;
  funnelsAndCoupons: boolean;
  community: boolean;
  pwaInstallPrompt: boolean;
}

export interface BrandConfig {
  academyName: string;
  monogram: string;
  tagline: string;
  heroHeadline: string;
  announcement: string;
  showAnnouncement: boolean;
  examFocus: string;
  accent: AccentPresetId;
  commissionMode: 'zero-byo' | 'managed';
  watermarkLabel: string;
  activePlanId: 'starter' | 'growth' | 'upsc-pro' | 'enterprise';
  modules: ModuleFlags;
}

export interface CourseItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'UPSC CSE' | 'State PCS' | 'Optional' | 'Test Series' | 'Mentorship';
  price: number;
  originalPrice: number;
  emiAvailable: boolean;
  language: string;
  students: string;
  rating: number;
  lessonsCount: number;
  progress: number;
  accentBg: string;
  accentText: string;
  instructor: string;
  badge: string;
}

export interface PackageTier {
  id: 'starter' | 'growth' | 'upsc-pro' | 'enterprise';
  name: string;
  badge?: string;
  monthlyPrice: string;
  yearlyNote: string;
  description: string;
  accentClass: string;
  revenueCut: string;
  includedModules: (keyof ModuleFlags)[];
  highlights: string[];
}

export interface LiveSession {
  id: string;
  title: string;
  instructor: string;
  provider: 'Zoom Meeting' | 'Zoom Webinar' | 'Native Live';
  category: string;
  dateLabel: string;
  timeLabel: string;
  duration: string;
  status: 'live' | 'upcoming' | 'recorded';
  registered: number;
  capacity: number;
  meetingCode: string;
  bookmarked?: boolean;
}

export interface PrelimsQuestion {
  id: string;
  subject: 'Polity' | 'Economy' | 'Environment' | 'History' | 'Geography';
  yearTag: string;
  statement: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MainsSubmission {
  id: string;
  studentName: string;
  batch: string;
  gsPaper: 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'Essay';
  question: string;
  submittedAt: string;
  wordCount: number;
  status: 'Pending' | 'In Review' | 'Evaluated';
  score?: number;
  maxScore: number;
  evaluator: string;
  feedback: string;
  excerpt?: string;
  rubric: {
    structure: number;
    content: number;
    examples: number;
  };
}

export interface CurrentAffairItem {
  id: string;
  title: string;
  source: string;
  date: string;
  gsTag: 'GS-I' | 'GS-II' | 'GS-III' | 'GS-IV' | 'State PCS';
  readTime: string;
  summary: string;
  prelimsPointer: string;
  mainsAngle: string;
  saved?: boolean;
}

export interface TeamRole {
  role: string;
  count: number;
  color: string;
  permissions: string[];
}

export interface CompetitorRow {
  name: string;
  tag: string;
  foundedOrStatus: string;
  funding: string;
  revenue: string;
  strength: string;
  gap: string;
  reliability: string;
  upscScore: number;
  highlight?: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface VideoAsset {
  id: string;
  title: string;
  course: string;
  duration: string;
  sizeMb: number;
  resolution: string;
  drmEnabled: boolean;
  status: 'Queued' | 'Encoding' | 'Ready';
  uploadedAt: string;
}

export interface SupportInquiry {
  id: string;
  name: string;
  contactMethod: string;
  contactValue: string;
  setupType: string;
  status: 'New' | 'Contacted' | 'Closed';
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  userEmail: string;
  userName?: string;
  courseId: string;
  courseTitle: string;
  originalInr: number;
  amountInr: number;
  couponCode: string;
  paymentMethod?: 'UPI QR' | 'Razorpay' | 'Stripe' | 'Demo';
  utrNumber?: string;
  learnerSegment?: LearnerSegment;
  stateRegion?: string;
  status: 'Awaiting Verification' | 'Verified' | 'Rejected' | 'Paid (Demo)' | string;
  createdAt: string;
}

export type LearnerSegment =
  | 'School Student'
  | 'College Student'
  | 'Working Professional'
  | 'Full-Time Aspirant'
  | 'Unspecified';

export interface UpiSettings {
  upiId: string;
  payeeName: string;
  notePrefix: string;
  instructions: string;
}

export interface AnalyticsSummary {
  totalEvents: number;
  uniqueSessions: number;
  byEventType: Record<string, number>;
  topTargets: { label: string; count: number; eventType: string }[];
  byCountry: { label: string; count: number }[];
  byState: { label: string; count: number }[];
  bySegment: { label: string; count: number }[];
  byDevice: { label: string; count: number }[];
  byReferrer: { label: string; count: number }[];
  aiInsights: string[];
  recentEvents: {
    id: string;
    eventType: string;
    label: string;
    country: string;
    stateRegion: string;
    segment: string;
    device: string;
    createdAt: string;
  }[];
}

export interface AiAnalysisResult {
  provider: string;
  gsPaper: string;
  wordCount: number;
  summary: string;
  keyTerms: string[];
  prelimsPointers: string[];
  mainsAngle: string;
  draftMcqs: {
    question: string;
    options: string[];
    answerIndex: number;
  }[];
}

export interface TenantRecord {
  id: string;
  name: string;
  slug: string;
  mode: 'Solo Teacher' | 'Online Academy' | 'Hybrid Institute';
  planId: 'starter' | 'growth' | 'upsc-pro' | 'enterprise';
  status: 'Active' | 'Trial' | 'Suspended';
  domain: string;
  studentsCount: number;
  createdAt: string;
}
