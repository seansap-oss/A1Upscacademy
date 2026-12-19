import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createZoomMeeting, isZoomConfigured, verifyZoomWebhookSignature } from './integrations/zoom.mjs';
import { calculateDiscountedOrder, isRazorpayConfigured, isStripeConfigured, verifyRazorpaySignature } from './integrations/payments.mjs';
import { analyzeStudyText, isGeminiConfigured } from './integrations/ai.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const PORT = Number(process.env.PORT || 3001);
const APP_PHASE = 'Phase 6';
const APP_VERSION = 'v6.0.0';
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const IS_PROD = process.env.NODE_ENV === 'production';
const REQUIRE_AUTH = process.env.REQUIRE_AUTH === 'true';
const SECRET = process.env.JWT_SECRET || crypto.createHash('sha256').update('a1-upsc-local-dev-secret').digest('hex');

const ALLOWED_ORIGINS = new Set(
  [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    process.env.ALLOWED_ORIGIN || '',
  ].filter(Boolean)
);

// Lightweight in-memory rate limiter for auth & lead endpoints
const rateBuckets = new Map();
function isRateLimited(ip, bucket, maxPerMinute) {
  const key = `${ip}:${bucket}`;
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now - entry.windowStart > 60_000) {
    rateBuckets.set(key, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > maxPerMinute;
}

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, keyHex] = String(stored).split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function seedDatabase() {
  return {
    meta: { phase: APP_PHASE, version: APP_VERSION, updatedAt: new Date().toISOString() },
    brand: {
      academyName: 'A1 Upsc Academy',
      monogram: 'A1',
      tagline:
        'Built for the modern generation of UPSC & State PCS educators — AI study tools, DRM security, built-in backend video hosting, Zoom live classes, and mobile apps. Scales from a single teacher to a full hybrid institute.',
      heroHeadline: 'Modern UPSC coaching infrastructure — AI, DRM, hosting & live classes in one place.',
      announcement:
        '2026–27 Admissions & SaaS Onboarding open. Call, email, or text tech support for a custom package at agreed pricing.',
      showAnnouncement: true,
      examFocus: 'Single Teacher to Hybrid Institutes · UPSC CSE · State PCS',
      accent: 'indigo',
      commissionMode: 'zero-byo',
      watermarkLabel: 'aarav.sharma@a1upsc.in  |  +91 98XXX 44120',
      activePlanId: 'upsc-pro',
      modules: {
        liveStudio: true,
        prelimsCbt: true,
        mainsEval: true,
        currentAffairs: true,
        drmWatermark: true,
        funnelsAndCoupons: true,
        community: true,
        pwaInstallPrompt: true,
      },
    },
    users: [
      { id: 'u-admin', name: 'Vikram Mehta', email: 'admin@a1upsc.in', role: 'Super Admin', passwordHash: hashPassword('admin123') },
      { id: 'u-faculty', name: 'Dr. Kavita Rao', email: 'faculty@a1upsc.in', role: 'Faculty', passwordHash: hashPassword('faculty123') },
      { id: 'u-eval', name: 'Raghavendra Singh', email: 'evaluator@a1upsc.in', role: 'Mains Evaluator', passwordHash: hashPassword('eval123') },
      { id: 'u-student', name: 'Aarav Sharma', email: 'student@a1upsc.in', role: 'Student', passwordHash: hashPassword('student123') },
    ],
    videos: [
      { id: 'vid-101', title: 'GS-II Polity: DPSP vs Fundamental Rights — Landmark Cases', course: 'Integrated GS Foundation 2027', duration: '58:14', sizeMb: 642, resolution: '1080p HLS', drmEnabled: true, status: 'Ready', uploadedAt: '2026-12-18' },
      { id: 'vid-102', title: 'GS-III Economy: Monetary Policy & SDF Corridor', course: 'Integrated GS Foundation 2027', duration: '47:05', sizeMb: 518, resolution: '1080p HLS', drmEnabled: true, status: 'Ready', uploadedAt: '2026-12-19' },
      { id: 'vid-103', title: 'Mains Workshop: Structuring 150-Word Introductions', course: 'PSIR Optional & Mains Evaluation', duration: '36:40', sizeMb: 389, resolution: '720p HLS', drmEnabled: true, status: 'Encoding', uploadedAt: '2026-12-20' },
    ],
    inquiries: [
      { id: 'inq-1', name: 'Priya Nair', contactMethod: 'Call', contactValue: '+91 98201 55410', setupType: 'Hybrid Institute (Offline Classroom + Online App)', status: 'New', createdAt: '2026-12-20 02:15 IST' },
      { id: 'inq-2', name: 'Suresh Verma', contactMethod: 'Email', contactValue: 'suresh@vermaclasses.in', setupType: 'Single Teacher / Solo Creator', status: 'Contacted', createdAt: '2026-12-19 20:40 IST' },
    ],
    orders: [
      { id: 'ORD-A1-9041', userName: 'Aarav Sharma', userEmail: 'student@a1upsc.in', courseId: 'prelims-power-test', courseTitle: 'Prelims CBT Test Series (36 Tests)', amountInr: 4799, originalInr: 5999, couponCode: 'A1EARLY20', paymentMethod: 'UPI QR', utrNumber: '435581920411', learnerSegment: 'College Student', stateRegion: 'Uttar Pradesh', status: 'Verified', createdAt: '2026-12-19 18:12 IST' },
    ],
    upiSettings: {
      upiId: 'a1upscacademy@upi',
      payeeName: 'A1 Upsc Academy',
      notePrefix: 'A1UPSC',
      instructions: 'Scan using PhonePe, Google Pay, Paytm, or BHIM. Enter your 12-digit UTR number below so our ERP verifies your enrollment with 0% gateway fee.',
    },
    analyticsEvents: [
      { id: 'ev-1', sessionId: 'ses-seed1', eventType: 'page_view', label: 'Home Storefront', country: 'India', stateRegion: 'Delhi', segment: 'College Student', device: 'Desktop', referrer: 'Direct', createdAt: '2026-12-20 03:50 IST' },
      { id: 'ev-2', sessionId: 'ses-seed1', eventType: 'exam_interest', label: 'UPSC CSE', country: 'India', stateRegion: 'Delhi', segment: 'College Student', device: 'Desktop', referrer: 'Direct', createdAt: '2026-12-20 03:51 IST' },
      { id: 'ev-3', sessionId: 'ses-seed2', eventType: 'article_read', label: 'One Nation, One Subscription', country: 'India', stateRegion: 'Uttar Pradesh', segment: 'Full-Time Aspirant', device: 'Mobile', referrer: 'Google', createdAt: '2026-12-20 03:52 IST' },
      { id: 'ev-4', sessionId: 'ses-seed3', eventType: 'button_click', label: 'Pricing → UPSC Pro', country: 'India', stateRegion: 'Maharashtra', segment: 'Working Professional', device: 'Mobile', referrer: 'Instagram', createdAt: '2026-12-20 03:55 IST' },
      { id: 'ev-5', sessionId: 'ses-seed4', eventType: 'exam_interest', label: 'State PSC', country: 'India', stateRegion: 'Bihar', segment: 'School Student', device: 'Mobile', referrer: 'YouTube', createdAt: '2026-12-20 03:58 IST' },
    ],
    tenants: [
      { id: 'ten-a1', name: 'A1 Upsc Academy', slug: 'a1-upsc', mode: 'Hybrid Institute', planId: 'upsc-pro', status: 'Active', domain: 'a1upscacademy.in', studentsCount: 18940, createdAt: '2026-10-12' },
      { id: 'ten-kautilya', name: 'Kautilya Polity Solo', slug: 'kautilya-polity', mode: 'Solo Teacher', planId: 'starter', status: 'Active', domain: 'kautilyapolity.in', studentsCount: 640, createdAt: '2026-11-28' },
      { id: 'ten-patna', name: 'Nalanda PCS Center', slug: 'nalanda-pcs', mode: 'Hybrid Institute', planId: 'enterprise', status: 'Trial', domain: 'nalandapcs.in', studentsCount: 2150, createdAt: '2026-12-15' },
    ],
    sessions: [
      { id: 'live-1', title: 'Budget & Economic Survey 2026 — Prelims Decoding', instructor: 'Prof. Arvind Menon', provider: 'Zoom Webinar', category: 'GS-III Economy', dateLabel: 'Today', timeLabel: '6:30 PM IST', duration: '90 min', status: 'live', registered: 1420, capacity: 2000, meetingCode: '842 9104 2219' },
      { id: 'live-2', title: 'Answer Writing Clinic: Cooperative Federalism & Governor Role', instructor: 'Dr. Kavita Rao', provider: 'Zoom Meeting', category: 'GS-II Polity', dateLabel: 'Tomorrow', timeLabel: '11:00 AM IST', duration: '75 min', status: 'upcoming', registered: 615, capacity: 1000, meetingCode: '910 3384 5521' },
      { id: 'live-3', title: 'Open Seminar: 12-Month Preparation Plan for Working Aspirants', instructor: 'Neha Deshmukh (AIR 84)', provider: 'Zoom Webinar', category: 'Strategy Session', dateLabel: 'Sun, 22 Dec', timeLabel: '7:00 PM IST', duration: '60 min', status: 'upcoming', registered: 2890, capacity: 5000, meetingCode: '774 2190 0041' },
      { id: 'live-4', title: 'Ethics Case Study Session: Disaster Response Dilemmas', instructor: 'Raghavendra Singh', provider: 'Native Live', category: 'GS-IV Ethics', dateLabel: 'Archive', timeLabel: 'Recorded 18 Dec', duration: '108 min', status: 'recorded', registered: 1180, capacity: 1500, meetingCode: 'ARC-GS4-012' },
    ],
    mainsSubmissions: [
      { id: 'eval-1', studentName: 'Ananya Verma', batch: 'GS Foundation 2027 · Morning', gsPaper: 'GS-II', question: 'Critically examine how cooperative federalism in India can be balanced with the fiscal discipline mandates of the FRBM framework. (250 words)', submittedAt: '18 min ago', wordCount: 244, status: 'Pending', maxScore: 15, evaluator: 'Dr. Kavita Rao', feedback: '', rubric: { structure: 3.5, content: 4.5, examples: 2.0 } },
      { id: 'eval-2', studentName: 'Rohan Kulkarni', batch: 'Mains Mentorship Pro', gsPaper: 'GS-III', question: 'Discuss the potential of Digital Public Infrastructure (DPI) in accelerating financial inclusion across rural agricultural value chains. (150 words)', submittedAt: '1 hr ago', wordCount: 158, status: 'In Review', score: 8.5, maxScore: 10, evaluator: 'Prof. Arvind Menon', feedback: 'Strong AgriStack and UPI linkage. Add a compact flow diagram of the DPI stack in your introduction.', rubric: { structure: 2.5, content: 3.5, examples: 2.5 } },
      { id: 'eval-3', studentName: 'Meera Nair', batch: 'PSIR + GS Integrated', gsPaper: 'GS-IV', question: '“Emotional intelligence is the foundational anchor of impartial civil service delivery.” Illustrate with an administrative example. (150 words)', submittedAt: 'Yesterday', wordCount: 149, status: 'Evaluated', score: 8.0, maxScore: 10, evaluator: 'Raghavendra Singh', feedback: 'Balanced empathy against neutrality. Reference the Nolan Committee principles in your closing sentence.', rubric: { structure: 2.5, content: 3.0, examples: 2.5 } },
    ],
    currentAffairs: [
      { id: 'ca-1', title: 'One Nation, One Subscription: Expanding Academic Access for Tier-2 and Rural Campuses', source: 'PIB & The Hindu', date: '20 Dec 2026', gsTag: 'GS-II', readTime: '3 min read', summary: 'Centralized national licensing consolidates access to peer-reviewed STEM, humanities, and policy journals for public universities and research colleges under one institutional portal.', prelimsPointer: 'Note the nodal ministry (Ministry of Education) and implementing agency (INFLIBNET).', mainsAngle: 'Connect to NEP 2020 research equity, reducing the digital divide, and public procurement efficiency.', saved: false },
      { id: 'ca-2', title: 'Green Hydrogen Hubs and Coastal Port Readiness Under the National Mission', source: 'Indian Express', date: '20 Dec 2026', gsTag: 'GS-III', readTime: '4 min read', summary: 'Major ports are advancing electrolyzer manufacturing corridors and export bunkering infrastructure to establish India as a competitive low-carbon ammonia hub.', prelimsPointer: 'Compare Green, Blue, Grey, and Pink hydrogen production routes and 2030 capacity targets.', mainsAngle: 'Assess industrial decarbonization, energy security, and balance-of-payments implications.', saved: false },
      { id: 'ca-3', title: 'Preserving Endangered Tribal Scripts Through Digital University Archives', source: 'AIR News', date: '19 Dec 2026', gsTag: 'GS-I', readTime: '2 min read', summary: 'Collaborative programs are digitizing oral traditions and indigenous scripts including Ol Chiki, Gondi, and Warang Citi with community participation.', prelimsPointer: 'Match scripts with communities and review Fifth and Sixth Schedule constitutional safeguards.', mainsAngle: 'Frame linguistic pluralism and cultural preservation as core to inclusive development.', saved: false },
      { id: 'ca-4', title: 'AI Governance in Welfare Delivery: Auditing Bias and Human Accountability', source: 'Editorial Digest', date: '19 Dec 2026', gsTag: 'GS-IV', readTime: '3 min read', summary: 'Public-sector AI pilots in subsidy targeting and grievance redressal raise practical ethical questions around explainability, bias auditing, and appeal mechanisms.', prelimsPointer: 'Recall responsible AI principles: transparency, safety, non-discrimination, and data minimization.', mainsAngle: 'Apply as a contemporary Ethics case-study framework balancing efficiency with fairness.', saved: false },
    ],
  };
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seeded = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2));
    return seeded;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (parsed.brand && typeof parsed.brand.announcement === 'string' && parsed.brand.announcement.includes('Phase 2 Live')) {
      parsed.brand.announcement = '2026–27 Admissions & SaaS Onboarding open. Call, email, or text tech support for a custom package at agreed pricing.';
    }
    if (!Array.isArray(parsed.tenants)) {
      parsed.tenants = seedDatabase().tenants;
    }
    if (!parsed.upiSettings) {
      parsed.upiSettings = seedDatabase().upiSettings;
    }
    if (!Array.isArray(parsed.analyticsEvents)) {
      parsed.analyticsEvents = seedDatabase().analyticsEvents;
    }
    return parsed;
  } catch {
    const seeded = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2));
    return seeded;
  }
}

function saveDb(db) {
  db.meta = { phase: APP_PHASE, version: APP_VERSION, updatedAt: new Date().toISOString() };
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function getCorsOrigin(req) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) return origin;
  return 'http://localhost:5173';
}

function sendJson(req, res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': getCorsOrigin(req),
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Vary': 'Origin',
  });
  res.end(JSON.stringify(data));
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const raw = await readRawBody(req);
  if (!raw) return {};
  return JSON.parse(raw);
}

function getAuthClaims(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return verifyToken(token);
}

function requireRole(req, allowedRoles) {
  if (!REQUIRE_AUTH) return { ok: true, claims: getAuthClaims(req) };
  const claims = getAuthClaims(req);
  if (!claims) return { ok: false, status: 401, error: 'Authentication required.' };
  if (allowedRoles && !allowedRoles.includes(claims.role)) {
    return { ok: false, status: 403, error: 'Insufficient role permissions.' };
  }
  return { ok: true, claims };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function tryServeStatic(res, pathname) {
  if (!IS_PROD || !fs.existsSync(DIST_DIR)) return false;
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(DIST_DIR, `.${safePath}`);
  if (!resolved.startsWith(DIST_DIR)) return false;
  const target = fs.existsSync(resolved) && fs.statSync(resolved).isFile()
    ? resolved
    : path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(target)) return false;
  const ext = path.extname(target);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  fs.createReadStream(target).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(req, res, 204, {});
  }

  const clientIp = String(req.socket?.remoteAddress || 'local');
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  try {
    const db = loadDb();

    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(req, res, 200, {
        ok: true,
        phase: APP_PHASE,
        version: APP_VERSION,
        academyName: db.brand.academyName,
        authEnforced: REQUIRE_AUTH,
        security: {
          corsAllowlist: true,
          securityHeaders: true,
          rateLimiting: true,
          passwordHashing: 'scrypt',
        },
        counts: {
          videos: db.videos.length,
          sessions: db.sessions.length,
          inquiries: db.inquiries.length,
          orders: db.orders.length,
          mainsSubmissions: db.mainsSubmissions.length,
          tenants: db.tenants.length,
        },
      });
    }

    // Cloud integration readiness status (never exposes secret values)
    if (req.method === 'GET' && pathname === '/api/integrations/status') {
      return sendJson(req, res, 200, {
        phase: APP_PHASE,
        version: APP_VERSION,
        githubRepo: 'https://github.com/seansap-oss/A1Upscacademy',
        integrations: [
          {
            id: 'zoom',
            name: 'Zoom Server-to-Server OAuth',
            configured: isZoomConfigured(),
            mode: isZoomConfigured() ? 'Live' : 'Ready (Add .env keys)',
            envKeys: ['ZOOM_ACCOUNT_ID', 'ZOOM_CLIENT_ID', 'ZOOM_CLIENT_SECRET'],
            note: 'Auto-creates meetings/webinars and verifies cloud recording webhooks.',
          },
          {
            id: 'razorpay',
            name: 'Razorpay Direct (0% Cut)',
            configured: isRazorpayConfigured(),
            mode: isRazorpayConfigured() ? 'Live' : 'Ready (Add .env keys)',
            envKeys: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'],
            note: 'Direct institute settlement with HMAC-SHA256 signature verification.',
          },
          {
            id: 'stripe',
            name: 'Stripe International Payments',
            configured: isStripeConfigured(),
            mode: isStripeConfigured() ? 'Live' : 'Ready (Add .env keys)',
            envKeys: ['STRIPE_SECRET_KEY'],
            note: 'Global student checkout for diaspora UPSC & State PCS learners.',
          },
          {
            id: 'video',
            name: 'Backend Video Hosting & HLS DRM',
            configured: Boolean(process.env.BUNNY_STREAM_API_KEY),
            mode: process.env.BUNNY_STREAM_API_KEY ? 'Live' : 'Local Queue Active',
            envKeys: ['BUNNY_STREAM_LIBRARY_ID', 'BUNNY_STREAM_API_KEY'],
            note: 'Plug into Bunny Stream or Cloudflare Stream for signed HLS + watermarking.',
          },
          {
            id: 'gemini',
            name: 'Gemini AI Study Assistant',
            configured: isGeminiConfigured(),
            mode: isGeminiConfigured() ? 'Live Gemini 2.5 Flash' : 'Local Extractor Active',
            envKeys: ['GEMINI_API_KEY'],
            note: 'Summarizes PIB/editorials & drafts Prelims MCQs automatically.',
          },
          {
            id: 'postgres',
            name: 'Multi-Tenant PostgreSQL',
            configured: Boolean(process.env.DATABASE_URL),
            mode: process.env.DATABASE_URL ? 'Live' : 'JSON Store Active',
            envKeys: ['DATABASE_URL'],
            note: 'Production schema ready in database/schema.sql (Supabase / Neon compatible).',
          },
        ],
      });
    }

    // Bootstrap
    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      return sendJson(req, res, 200, {
        meta: { phase: APP_PHASE, version: APP_VERSION, updatedAt: new Date().toISOString() },
        brand: db.brand,
        sessions: db.sessions,
        mainsSubmissions: db.mainsSubmissions,
        currentAffairs: db.currentAffairs,
        videos: db.videos,
        inquiries: db.inquiries,
        orders: db.orders,
        tenants: db.tenants,
        upiSettings: db.upiSettings,
      });
    }

    // Update brand (Super Admin guarded when REQUIRE_AUTH=true)
    if (req.method === 'PUT' && pathname === '/api/brand') {
      const guard = requireRole(req, ['Super Admin']);
      if (!guard.ok) return sendJson(req, res, guard.status, { error: guard.error });
      const body = await readJsonBody(req);
      db.brand = { ...db.brand, ...body };
      saveDb(db);
      return sendJson(req, res, 200, { ok: true, brand: db.brand });
    }

    // Auth self-registration (always assigns Student role to prevent privilege escalation)
    if (req.method === 'POST' && pathname === '/api/auth/register') {
      if (isRateLimited(clientIp, 'register', 10)) {
        return sendJson(req, res, 429, { error: 'Too many signup attempts. Please wait a minute.' });
      }
      const { name, email, password } = await readJsonBody(req);
      const cleanName = String(name || '').trim().slice(0, 80);
      const cleanEmail = String(email || '').trim().toLowerCase();
      const rawPass = String(password || '');
      if (!cleanName || !cleanEmail.includes('@') || rawPass.length < 6) {
        return sendJson(req, res, 400, { error: 'Enter name, valid email, and password (min 6 characters).' });
      }
      if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return sendJson(req, res, 409, { error: 'An account with this email already exists.' });
      }
      const newUser = {
        id: `u-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        role: 'Student',
        passwordHash: hashPassword(rawPass),
      };
      db.users.push(newUser);
      saveDb(db);
      const token = signToken({ sub: newUser.id, role: newUser.role, email: newUser.email });
      return sendJson(req, res, 201, {
        token,
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      });
    }

    // Auth login (rate limited: 15 attempts/min/IP)
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      if (isRateLimited(clientIp, 'login', 15)) {
        return sendJson(req, res, 429, { error: 'Too many login attempts. Please wait a minute.' });
      }
      const { email, password } = await readJsonBody(req);
      const user = db.users.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
      if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
        return sendJson(req, res, 401, { error: 'Invalid email or password.' });
      }
      const token = signToken({ sub: user.id, role: user.role, email: user.email });
      return sendJson(req, res, 200, {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    }

    // Auth current session
    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      const claims = verifyToken(token);
      if (!claims) return sendJson(req, res, 401, { error: 'Unauthorized' });
      const user = db.users.find((u) => u.id === claims.sub);
      if (!user) return sendJson(req, res, 401, { error: 'User not found' });
      return sendJson(req, res, 200, { user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    }

    // Live sessions (Zoom OAuth adapter)
    if (req.method === 'POST' && pathname === '/api/sessions') {
      const body = await readJsonBody(req);
      const isWebinar = String(body.provider || '').includes('Webinar');
      const zoomRes = await createZoomMeeting({
        topic: String(body.title || 'A1 Live Class'),
        duration: 60,
        isWebinar,
      });
      const session = {
        id: `live-${Date.now()}`,
        title: String(body.title || '').trim(),
        instructor: String(body.instructor || 'Lead Faculty').trim(),
        provider: body.provider || 'Zoom Webinar',
        category: String(body.category || 'GS-II Polity'),
        dateLabel: String(body.dateLabel || 'TBD'),
        timeLabel: String(body.timeLabel || '6:00 PM IST'),
        duration: String(body.duration || '60 min'),
        status: 'upcoming',
        registered: 1,
        capacity: isWebinar ? 3000 : 1000,
        meetingCode: zoomRes.meetingCode,
      };
      db.sessions.unshift(session);
      saveDb(db);
      return sendJson(req, res, 201, { session, zoomMode: zoomRes.mode });
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/sessions/')) {
      const id = pathname.split('/').pop();
      const target = db.sessions.find((s) => s.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Session not found' });
      const body = await readJsonBody(req);
      Object.assign(target, body);
      saveDb(db);
      return sendJson(req, res, 200, { session: target });
    }

    // Zoom webhook verification endpoint
    if (req.method === 'POST' && pathname === '/api/webhooks/zoom') {
      const rawBody = await readRawBody(req);
      const valid = verifyZoomWebhookSignature({
        rawBody,
        timestamp: String(req.headers['x-zm-request-timestamp'] || ''),
        signature: String(req.headers['x-zm-signature'] || ''),
      });
      if (!valid) return sendJson(req, res, 401, { error: 'Invalid Zoom webhook signature.' });
      return sendJson(req, res, 200, { ok: true });
    }

    // Razorpay payment verification endpoint
    if (req.method === 'POST' && pathname === '/api/webhooks/razorpay/verify') {
      const body = await readJsonBody(req);
      const valid = verifyRazorpaySignature({
        orderId: body.orderId,
        paymentId: body.paymentId,
        signature: body.signature,
      });
      if (!valid) return sendJson(req, res, 400, { error: 'Invalid Razorpay signature.' });
      return sendJson(req, res, 200, { verified: true });
    }

    // Hybrid classroom + online check-in
    if (req.method === 'POST' && pathname.match(/^\/api\/sessions\/[^/]+\/attendance$/)) {
      const id = pathname.split('/')[3];
      const target = db.sessions.find((s) => s.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Session not found' });
      const body = await readJsonBody(req);
      target.registered = Math.min(target.capacity, Number(target.registered || 0) + 1);
      saveDb(db);
      return sendJson(req, res, 200, { session: target, mode: body.mode || 'online' });
    }

    // Student submits new Mains copy
    if (req.method === 'POST' && pathname === '/api/mains') {
      const body = await readJsonBody(req);
      const excerpt = String(body.excerpt || '').trim();
      const question = String(body.question || '').trim();
      if (!question || !excerpt) {
        return sendJson(req, res, 400, { error: 'Question and answer text are required.' });
      }
      const words = excerpt.split(/\s+/).filter(Boolean).length;
      const submission = {
        id: `eval-${Date.now()}`,
        studentName: String(body.studentName || 'Aarav Sharma').trim().slice(0, 80),
        batch: String(body.batch || 'GS Foundation 2027 · Hybrid'),
        gsPaper: String(body.gsPaper || 'GS-II'),
        question,
        excerpt,
        submittedAt: 'Just now',
        wordCount: words,
        status: 'Pending',
        maxScore: 15,
        evaluator: 'Assigned Faculty',
        feedback: '',
        rubric: { structure: 3.0, content: 3.5, examples: 2.0 },
      };
      db.mainsSubmissions.unshift(submission);
      saveDb(db);
      return sendJson(req, res, 201, { submission });
    }

    // Multi-tenant academy provisioning
    if (req.method === 'GET' && pathname === '/api/tenants') {
      return sendJson(req, res, 200, { tenants: db.tenants });
    }

    if (req.method === 'POST' && pathname === '/api/tenants') {
      const guard = requireRole(req, ['Super Admin']);
      if (!guard.ok) return sendJson(req, res, guard.status, { error: guard.error });
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      if (!name) return sendJson(req, res, 400, { error: 'Academy name is required.' });
      const slug =
        String(body.slug || name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `academy-${Date.now()}`;
      const tenant = {
        id: `ten-${Date.now()}`,
        name,
        slug,
        mode: body.mode || 'Hybrid Institute',
        planId: body.planId || 'upsc-pro',
        status: 'Trial',
        domain: String(body.domain || `${slug}.a1upscacademy.in`),
        studentsCount: 0,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.tenants.unshift(tenant);
      saveDb(db);
      return sendJson(req, res, 201, { tenant });
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/tenants/')) {
      const guard = requireRole(req, ['Super Admin']);
      if (!guard.ok) return sendJson(req, res, guard.status, { error: guard.error });
      const id = pathname.split('/').pop();
      const target = db.tenants.find((t) => t.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Academy not found' });
      const body = await readJsonBody(req);
      if (body.status) target.status = String(body.status);
      saveDb(db);
      return sendJson(req, res, 200, { tenant: target });
    }

    // Mains evaluation
    if (req.method === 'POST' && pathname.match(/^\/api\/mains\/[^/]+\/evaluate$/)) {
      const id = pathname.split('/')[3];
      const target = db.mainsSubmissions.find((m) => m.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Submission not found' });
      const body = await readJsonBody(req);
      target.status = 'Evaluated';
      target.score = Number(body.score ?? target.score ?? 0);
      target.feedback = String(body.feedback ?? target.feedback ?? '');
      if (body.rubric) target.rubric = body.rubric;
      saveDb(db);
      return sendJson(req, res, 200, { submission: target });
    }

    // Current affairs bookmark
    if (req.method === 'POST' && pathname.match(/^\/api\/affairs\/[^/]+\/bookmark$/)) {
      const id = pathname.split('/')[3];
      const target = db.currentAffairs.find((a) => a.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Brief not found' });
      target.saved = !target.saved;
      saveDb(db);
      return sendJson(req, res, 200, { item: target });
    }

    // Support leads (rate limited: 10/min/IP)
    if (req.method === 'GET' && pathname === '/api/inquiries') {
      return sendJson(req, res, 200, { inquiries: db.inquiries });
    }

    if (req.method === 'POST' && pathname === '/api/inquiries') {
      if (isRateLimited(clientIp, 'inquiry', 10)) {
        return sendJson(req, res, 429, { error: 'Rate limit exceeded. Please try shortly.' });
      }
      const body = await readJsonBody(req);
      if (!body.name || !body.contactValue) {
        return sendJson(req, res, 400, { error: 'Name and contact value are required.' });
      }
      const inquiry = {
        id: `inq-${Date.now()}`,
        name: String(body.name).trim().slice(0, 120),
        contactMethod: String(body.contactMethod || 'Call').slice(0, 20),
        contactValue: String(body.contactValue).trim().slice(0, 120),
        setupType: String(body.setupType || 'Single Teacher / Solo Creator').slice(0, 120),
        status: 'New',
        createdAt: new Date().toLocaleString('en-IN', { hour12: true }),
      };
      db.inquiries.unshift(inquiry);
      saveDb(db);
      return sendJson(req, res, 201, { inquiry });
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/inquiries/')) {
      const id = pathname.split('/').pop();
      const target = db.inquiries.find((i) => i.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Inquiry not found' });
      const body = await readJsonBody(req);
      if (body.status) target.status = String(body.status);
      saveDb(db);
      return sendJson(req, res, 200, { inquiry: target });
    }

    // Video hosting library
    if (req.method === 'GET' && pathname === '/api/videos') {
      return sendJson(req, res, 200, { videos: db.videos });
    }

    if (req.method === 'POST' && pathname === '/api/videos') {
      const body = await readJsonBody(req);
      if (!body.title) return sendJson(req, res, 400, { error: 'Video title is required.' });
      const video = {
        id: `vid-${Date.now()}`,
        title: String(body.title).trim().slice(0, 160),
        course: String(body.course || 'Integrated GS Foundation 2027'),
        duration: String(body.duration || '42:00'),
        sizeMb: Number(body.sizeMb || 420),
        resolution: String(body.resolution || '1080p HLS'),
        drmEnabled: body.drmEnabled !== false,
        status: 'Encoding',
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      db.videos.unshift(video);
      saveDb(db);
      return sendJson(req, res, 201, { video });
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/videos/')) {
      const id = pathname.split('/').pop();
      const target = db.videos.find((v) => v.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Video not found' });
      const body = await readJsonBody(req);
      if (body.status) target.status = String(body.status);
      if (typeof body.drmEnabled === 'boolean') target.drmEnabled = body.drmEnabled;
      saveDb(db);
      return sendJson(req, res, 200, { video: target });
    }

    // Orders (coupon calculation via payments module)
    if (req.method === 'POST' && pathname === '/api/orders') {
      const body = await readJsonBody(req);
      const calc = calculateDiscountedOrder({
        originalInr: body.originalInr,
        couponCode: body.couponCode,
      });
      const order = {
        id: `ORD-A1-${Math.floor(1000 + Math.random() * 9000)}`,
        userEmail: String(body.userEmail || 'guest@a1upsc.in'),
        courseId: String(body.courseId || ''),
        courseTitle: String(body.courseTitle || 'Cohort Enrollment'),
        originalInr: calc.originalInr,
        amountInr: calc.amountInr,
        couponCode: calc.appliedCoupon,
        status: isRazorpayConfigured() ? 'Pending Payment' : 'Paid (Demo)',
        createdAt: new Date().toLocaleString('en-IN', { hour12: true }),
      };
      db.orders.unshift(order);
      saveDb(db);
      return sendJson(req, res, 201, { order });
    }

    // Direct 0%-fee UPI QR order submission (goes straight to Owner ERP verification queue)
    if (req.method === 'POST' && pathname === '/api/payments/upi-submit') {
      if (isRateLimited(clientIp, 'upi', 15)) {
        return sendJson(req, res, 429, { error: 'Too many requests. Please wait a minute.' });
      }
      const body = await readJsonBody(req);
      const utr = String(body.utrNumber || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
      if (utr.length < 6) {
        return sendJson(req, res, 400, { error: 'Enter a valid UPI UTR / transaction reference number (min 6 characters).' });
      }
      const calc = calculateDiscountedOrder({
        originalInr: body.originalInr,
        couponCode: body.couponCode,
      });
      const order = {
        id: `ORD-UPI-${Math.floor(1000 + Math.random() * 9000)}`,
        userName: String(body.userName || 'Student').trim().slice(0, 80),
        userEmail: String(body.userEmail || 'student@a1upsc.in').trim().slice(0, 120),
        courseId: String(body.courseId || ''),
        courseTitle: String(body.courseTitle || 'Cohort Enrollment'),
        originalInr: calc.originalInr,
        amountInr: calc.amountInr,
        couponCode: calc.appliedCoupon,
        paymentMethod: 'UPI QR',
        utrNumber: utr,
        learnerSegment: String(body.learnerSegment || 'Unspecified'),
        stateRegion: String(body.stateRegion || 'Not specified'),
        status: 'Awaiting Verification',
        createdAt: new Date().toLocaleString('en-IN', { hour12: true }),
      };
      db.orders.unshift(order);
      saveDb(db);
      return sendJson(req, res, 201, { order });
    }

    // ERP Order verify / reject
    if (req.method === 'PATCH' && pathname.match(/^\/api\/orders\/[^/]+\/verify$/)) {
      const guard = requireRole(req, ['Super Admin']);
      if (!guard.ok) return sendJson(req, res, guard.status, { error: guard.error });
      const id = pathname.split('/')[3];
      const target = db.orders.find((o) => o.id === id);
      if (!target) return sendJson(req, res, 404, { error: 'Order not found' });
      const body = await readJsonBody(req);
      target.status = body.status === 'Rejected' ? 'Rejected' : 'Verified';
      saveDb(db);
      return sendJson(req, res, 200, { order: target });
    }

    // ERP UPI settings update
    if (req.method === 'PUT' && pathname === '/api/erp/upi-settings') {
      const guard = requireRole(req, ['Super Admin']);
      if (!guard.ok) return sendJson(req, res, guard.status, { error: guard.error });
      const body = await readJsonBody(req);
      if (!body.upiId || !String(body.upiId).includes('@')) {
        return sendJson(req, res, 400, { error: 'Enter a valid UPI ID (e.g. yourname@okicici).' });
      }
      db.upiSettings = {
        upiId: String(body.upiId).trim().slice(0, 80),
        payeeName: String(body.payeeName || 'A1 Upsc Academy').trim().slice(0, 80),
        notePrefix: String(body.notePrefix || 'A1UPSC').trim().slice(0, 20),
        instructions: String(body.instructions || db.upiSettings.instructions).trim().slice(0, 300),
      };
      saveDb(db);
      return sendJson(req, res, 200, { upiSettings: db.upiSettings });
    }

    // First-party Event & Interest Analytics Tracker
    if (req.method === 'POST' && pathname === '/api/analytics/event') {
      const body = await readJsonBody(req);
      const country =
        String(req.headers['cf-ipcountry'] || req.headers['x-vercel-ip-country'] || body.countryGuess || 'India').slice(0, 40);
      const headerRegion = String(req.headers['x-vercel-ip-country-region'] || '').slice(0, 40);
      const event = {
        id: `ev-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        sessionId: String(body.sessionId || 'anon').slice(0, 40),
        eventType: String(body.eventType || 'button_click').slice(0, 40),
        label: String(body.label || 'Unknown').slice(0, 120),
        country,
        stateRegion: String(body.stateRegion && body.stateRegion !== 'Not specified' ? body.stateRegion : headerRegion || 'Not specified').slice(0, 60),
        segment: String(body.segment || 'Unspecified').slice(0, 40),
        device: String(body.device || 'Desktop').slice(0, 20),
        referrer: String(body.referrer || 'Direct').slice(0, 60),
        createdAt: new Date().toLocaleString('en-IN', { hour12: true }),
      };
      db.analyticsEvents.unshift(event);
      if (db.analyticsEvents.length > 500) {
        db.analyticsEvents = db.analyticsEvents.slice(0, 500);
      }
      saveDb(db);
      return sendJson(req, res, 201, { ok: true });
    }

    // Super Admin Analytics Summary + Rule-Based AI Insights
    if (req.method === 'GET' && pathname === '/api/analytics/summary') {
      const events = db.analyticsEvents || [];
      const countBy = (arr, keyFn) => {
        const map = new Map();
        arr.forEach((item) => {
          const k = keyFn(item);
          map.set(k, (map.get(k) || 0) + 1);
        });
        return Array.from(map.entries())
          .map(([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count);
      };

      const targetMap = new Map();
      events.forEach((e) => {
        const key = `${e.eventType}::${e.label}`;
        const prev = targetMap.get(key) || { label: e.label, eventType: e.eventType, count: 0 };
        prev.count += 1;
        targetMap.set(key, prev);
      });
      const topTargets = Array.from(targetMap.values()).sort((a, b) => b.count - a.count).slice(0, 8);
      const byCountry = countBy(events, (e) => e.country || 'Unknown').slice(0, 6);
      const byState = countBy(events, (e) => e.stateRegion || 'Not specified').slice(0, 6);
      const bySegment = countBy(events, (e) => e.segment || 'Unspecified');
      const byDevice = countBy(events, (e) => e.device || 'Desktop');
      const byReferrer = countBy(events, (e) => e.referrer || 'Direct').slice(0, 6);
      const byEventType = {};
      events.forEach((e) => {
        byEventType[e.eventType] = (byEventType[e.eventType] || 0) + 1;
      });
      const uniqueSessions = new Set(events.map((e) => e.sessionId)).size;

      // Real actionable AI insights synthesized from tracked clicks
      const aiInsights = [];
      if (topTargets[0]) {
        aiInsights.push(
          `Highest engagement is "${topTargets[0].label}" (${topTargets[0].count} events) — feature it in your top hero CTA or run a free Zoom seminar on this topic.`
        );
      }
      const topSeg = bySegment.find((s) => s.label !== 'Unspecified');
      if (topSeg) {
        aiInsights.push(
          `Top identified audience group: ${topSeg.label} (${topSeg.count} events). Tailor batch timing & EMI messaging specifically for ${topSeg.label.toLowerCase()}s.`
        );
      }
      const topState = byState.find((s) => s.label !== 'Not specified');
      if (topState) {
        aiInsights.push(
          `Strongest regional interest from ${topState.label} (${topState.count} events) — consider adding a ${topState.label} State PCS mini test pack.`
        );
      }
      const pendingUpi = (db.orders || []).filter((o) => o.status === 'Awaiting Verification').length;
      if (pendingUpi > 0) {
        aiInsights.push(
          `${pendingUpi} direct UPI payment(s) awaiting verification in ERP → approve them quickly to convert learners while keeping 0% gateway fees.`
        );
      }

      return sendJson(req, res, 200, {
        totalEvents: events.length,
        uniqueSessions,
        byEventType,
        topTargets,
        byCountry,
        byState,
        bySegment,
        byDevice,
        byReferrer,
        aiInsights,
        recentEvents: events.slice(0, 15),
      });
    }

    // AI analysis (Gemini live API with clean local fallback)
    if (req.method === 'POST' && pathname === '/api/ai/analyze') {
      const body = await readJsonBody(req);
      const result = await analyzeStudyText(body.text, body.gsPaper || 'GS-II');
      return sendJson(req, res, 200, { result });
    }

    // Serve built SPA in production Docker/Render mode
    if (!pathname.startsWith('/api/') && tryServeStatic(res, pathname)) {
      return;
    }

    return sendJson(req, res, 404, { error: `Unknown endpoint: ${pathname}` });
  } catch (err) {
    return sendJson(req, res, 500, { error: err?.message || 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`A1 Upsc Academy API (${APP_PHASE} · ${APP_VERSION}) running at http://127.0.0.1:${PORT}`);
});
