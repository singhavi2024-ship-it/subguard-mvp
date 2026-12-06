import { getStore } from '@netlify/blobs';

const STORE_NAME = 'subguard-ledgers';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}

function sanitizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 48);
}

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  let store;
  try {
    store = getStore(STORE_NAME);
  } catch (err) {
    return jsonResponse({ error: 'Storage unavailable', detail: String(err) }, 503);
  }

  const url = new URL(req.url);
  const slug = sanitizeSlug(url.searchParams.get('user'));
  if (!slug) {
    return jsonResponse({ error: 'Missing user nickname' }, 400);
  }

  const key = `ledger-${slug}`;

  if (req.method === 'GET') {
    try {
      const data = await store.get(key, { type: 'json' });
      return jsonResponse({ subscriptions: Array.isArray(data) ? data : null });
    } catch {
      return jsonResponse({ subscriptions: null });
    }
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const subs = Array.isArray(body?.subscriptions) ? body.subscriptions.slice(0, 200) : null;
    if (!subs) {
      return jsonResponse({ error: 'subscriptions array required' }, 400);
    }

    await store.setJSON(key, subs);
    return jsonResponse({ ok: true, count: subs.length });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

export const config = {
  path: '/api/ledger',
};
