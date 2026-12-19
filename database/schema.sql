-- A1 Upsc Academy — Production Multi-Tenant PostgreSQL Schema (Phase 2 -> Cloud)
-- Compatible with PostgreSQL 15+, Supabase, and Neon.

CREATE TABLE organizations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT UNIQUE NOT NULL,
  name            TEXT NOT NULL,
  monogram        VARCHAR(4) NOT NULL DEFAULT 'A1',
  accent_hex      VARCHAR(7) NOT NULL DEFAULT '#1747E5',
  plan_id         TEXT NOT NULL DEFAULT 'upsc-pro',
  commission_mode TEXT NOT NULL DEFAULT 'zero-byo',
  modules_json    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT,
  role            TEXT NOT NULL CHECK (role IN ('super_admin', 'faculty', 'evaluator', 'counsellor', 'student')),
  password_hash   TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, email)
);

CREATE TABLE courses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  category        TEXT NOT NULL,
  price_inr       INTEGER NOT NULL,
  original_inr    INTEGER NOT NULL,
  emi_available   BOOLEAN NOT NULL DEFAULT FALSE,
  language        TEXT NOT NULL,
  mode            TEXT NOT NULL DEFAULT 'hybrid' CHECK (mode IN ('online', 'offline', 'hybrid')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE videos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  course_id       UUID REFERENCES courses(id) ON DELETE SET NULL,
  title           TEXT NOT NULL,
  duration_label  TEXT NOT NULL,
  size_mb         INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'encoding', 'ready')),
  drm_enabled     BOOLEAN NOT NULL DEFAULT TRUE,
  hls_manifest    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE live_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  instructor      TEXT NOT NULL,
  provider        TEXT NOT NULL,
  zoom_meeting_id TEXT,
  status          TEXT NOT NULL DEFAULT 'upcoming',
  capacity        INTEGER NOT NULL DEFAULT 1000,
  starts_at       TIMESTAMPTZ,
  replay_video_id UUID REFERENCES videos(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE mains_submissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  student_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  evaluator_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  gs_paper        TEXT NOT NULL,
  question        TEXT NOT NULL,
  copy_pdf_url    TEXT,
  word_count      INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'Pending',
  score           NUMERIC(4,1),
  max_score       INTEGER NOT NULL DEFAULT 15,
  rubric_json     JSONB NOT NULL DEFAULT '{}'::jsonb,
  feedback        TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_email      TEXT NOT NULL,
  course_id       TEXT NOT NULL,
  course_title    TEXT NOT NULL,
  amount_inr      INTEGER NOT NULL,
  coupon_code     TEXT,
  gateway_ref     TEXT,
  status          TEXT NOT NULL DEFAULT 'paid',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE support_inquiries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  contact_method  TEXT NOT NULL,
  contact_value   TEXT NOT NULL,
  setup_type      TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'New',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_videos_org ON videos(org_id);
CREATE INDEX idx_mains_org_status ON mains_submissions(org_id, status);
CREATE INDEX idx_inquiries_org ON support_inquiries(org_id, created_at DESC);
