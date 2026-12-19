import crypto from 'node:crypto';

export function isZoomConfigured() {
  return Boolean(
    process.env.ZOOM_ACCOUNT_ID &&
    process.env.ZOOM_CLIENT_ID &&
    process.env.ZOOM_CLIENT_SECRET
  );
}

export async function getZoomAccessToken() {
  if (!isZoomConfigured()) {
    throw new Error('Zoom Server-to-Server OAuth environment variables are not set.');
  }
  const credentials = Buffer.from(
    `${process.env.ZOOM_CLIENT_ID}:${process.env.ZOOM_CLIENT_SECRET}`
  ).toString('base64');
  const url = `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(
    process.env.ZOOM_ACCOUNT_ID
  )}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!res.ok) {
    throw new Error(`Zoom OAuth failed (${res.status})`);
  }
  const data = await res.json();
  return data.access_token;
}

export async function createZoomMeeting({ topic, duration = 60, isWebinar = false }) {
  if (!isZoomConfigured()) {
    // Graceful local-mode response when Zoom keys are not yet supplied
    const code = `${Math.floor(100 + Math.random() * 899)} ${Math.floor(1000 + Math.random() * 8999)} ${Math.floor(1000 + Math.random() * 8999)}`;
    return { mode: 'local-stub', meetingCode: code, joinUrl: null };
  }
  const token = await getZoomAccessToken();
  const endpoint = isWebinar
    ? 'https://api.zoom.us/v2/users/me/webinars'
    : 'https://api.zoom.us/v2/users/me/meetings';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      topic,
      type: 2,
      duration,
      settings: { auto_recording: 'cloud', waiting_room: false },
    }),
  });
  if (!res.ok) {
    throw new Error(`Zoom create meeting failed (${res.status})`);
  }
  const created = await res.json();
  return {
    mode: 'zoom-live',
    meetingCode: String(created.id),
    joinUrl: created.join_url || null,
  };
}

export function verifyZoomWebhookSignature({ rawBody, timestamp, signature }) {
  const secret = process.env.ZOOM_WEBHOOK_SECRET;
  if (!secret || !timestamp || !signature) return false;
  const message = `v0:${timestamp}:${rawBody}`;
  const hash = crypto.createHmac('sha256', secret).update(message).digest('hex');
  const expected = `v0=${hash}`;
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
