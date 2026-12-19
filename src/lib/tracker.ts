import { LearnerSegment } from '../types';

const SESSION_KEY = 'a1_session_id';
const SEGMENT_KEY = 'a1_learner_segment';
const STATE_KEY = 'a1_learner_state';

function getSessionId(): string {
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `ses-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'ses-anon';
  }
}

export function getSavedSegment(): LearnerSegment {
  try {
    const val = window.localStorage.getItem(SEGMENT_KEY) as LearnerSegment | null;
    if (
      val === 'School Student' ||
      val === 'College Student' ||
      val === 'Working Professional' ||
      val === 'Full-Time Aspirant'
    ) {
      return val;
    }
  } catch {
    // ignore
  }
  return 'Unspecified';
}

export function saveLearnerProfile(segment: LearnerSegment, stateRegion?: string) {
  try {
    window.localStorage.setItem(SEGMENT_KEY, segment);
    if (stateRegion) {
      window.localStorage.setItem(STATE_KEY, stateRegion);
    }
  } catch {
    // ignore
  }
}

export function getSavedState(): string {
  try {
    return window.localStorage.getItem(STATE_KEY) || '';
  } catch {
    return '';
  }
}

function detectDevice(): 'Mobile' | 'Tablet' | 'Desktop' {
  const w = window.innerWidth;
  if (w < 640) return 'Mobile';
  if (w < 1024) return 'Tablet';
  return 'Desktop';
}

function detectCountryGuess(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return 'India';
    if (tz.includes('Dubai')) return 'UAE';
    if (tz.includes('London')) return 'United Kingdom';
    if (tz.includes('America/')) return 'United States';
    if (tz.includes('Singapore')) return 'Singapore';
    return tz.split('/')[0] || 'Unknown';
  } catch {
    return 'India';
  }
}

export function trackEvent(
  eventType:
    | 'page_view'
    | 'button_click'
    | 'exam_interest'
    | 'article_read'
    | 'checkout_open'
    | 'upi_submitted'
    | 'profile_selected',
  label: string,
  extra?: { segment?: LearnerSegment; stateRegion?: string }
) {
  const payload = {
    sessionId: getSessionId(),
    eventType,
    label,
    countryGuess: detectCountryGuess(),
    stateRegion: extra?.stateRegion || getSavedState() || 'Not specified',
    segment: extra?.segment || getSavedSegment(),
    device: detectDevice(),
    referrer: document.referrer ? new URL(document.referrer).hostname : 'Direct',
  };

  // Non-blocking fire-and-forget event tracking
  fetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Silently ignore if backend is offline
  });
}
