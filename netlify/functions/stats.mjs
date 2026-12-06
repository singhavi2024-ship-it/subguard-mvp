import { getStore } from '@netlify/blobs';

const STORE_NAME = 'subguard-real-stats';
const EVENTS_KEY = 'events-v1';
const MAX_EVENTS = 3000;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Stats-Key',
  'Content-Type': 'application/json',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: CORS_HEADERS,
  });
}

async function readEvents(store) {
  try {
    const data = await store.get(EVENTS_KEY, { type: 'json' });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  let store;
  try {
    store = getStore(STORE_NAME);
  } catch (err) {
    return jsonResponse(
      { error: 'Netlify Blobs unavailable', detail: String(err) },
      503
    );
  }

  const adminKey = process.env.STATS_ADMIN_KEY;
  const providedKey = req.headers.get('x-stats-key') || '';

  const checkAuthorized = () => {
    if (!adminKey) {
      return jsonResponse(
        { error: 'Set STATS_ADMIN_KEY in Netlify Environment Variables to view stats.' },
        403
      );
    }
    if (providedKey !== adminKey) {
      return jsonResponse({ error: 'Invalid admin passcode.' }, 401);
    }
    return null;
  };

  if (req.method === 'GET') {
    const authErr = checkAuthorized();
    if (authErr) return authErr;
    const events = await readEvents(store);
    return jsonResponse({ events, source: 'netlify-blobs' });
  }

  if (req.method === 'POST') {
    let payload;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const incoming = Array.isArray(payload) ? payload : [payload];
    const sanitized = incoming
      .filter((e) => e && typeof e.event === 'string' && typeof e.visitorId === 'string')
      .map((e) => ({
        id:
          typeof e.id === 'string'
            ? e.id.slice(0, 64)
            : `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        visitorId: String(e.visitorId).slice(0, 64),
        userName: typeof e.userName === 'string' ? e.userName.trim().slice(0, 40) : '',
        mode: e.mode === 'account' ? 'account' : 'demo',
        sessionId: typeof e.sessionId === 'string' ? e.sessionId.slice(0, 64) : 'default',
        event: String(e.event).slice(0, 48),
        durationSec:
          typeof e.durationSec === 'number' && Number.isFinite(e.durationSec)
            ? Math.max(0, Math.min(3600, Math.round(e.durationSec)))
            : undefined,
        subCount:
          typeof e.subCount === 'number' && Number.isFinite(e.subCount)
            ? Math.max(0, Math.min(500, Math.round(e.subCount)))
            : undefined,
        monthlyInr:
          typeof e.monthlyInr === 'number' && Number.isFinite(e.monthlyInr)
            ? Math.max(0, Math.round(e.monthlyInr))
            : undefined,
        meta:
          e.meta && typeof e.meta === 'object'
            ? Object.fromEntries(
                Object.entries(e.meta)
                  .slice(0, 6)
                  .map(([k, v]) => [String(k).slice(0, 32), String(v).slice(0, 80)])
              )
            : undefined,
        timestamp:
          typeof e.timestamp === 'string' && !Number.isNaN(Date.parse(e.timestamp))
            ? e.timestamp
            : new Date().toISOString(),
      }));

    if (sanitized.length === 0) {
      return jsonResponse({ error: 'No valid events' }, 400);
    }

    const existing = await readEvents(store);
    const merged = [...existing, ...sanitized].slice(-MAX_EVENTS);
    await store.setJSON(EVENTS_KEY, merged);

    return jsonResponse({ ok: true, count: merged.length });
  }

  if (req.method === 'DELETE') {
    const authErr = checkAuthorized();
    if (authErr) return authErr;
    await store.setJSON(EVENTS_KEY, []);
    return jsonResponse({ ok: true, count: 0 });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

export const config = {
  path: '/api/stats',
};
