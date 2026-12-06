export type UserMode = 'demo' | 'account';

export type StatEventName =
  | 'mode_selected'
  | 'session_ping'
  | 'sub_added'
  | 'sub_edited'
  | 'sub_deleted'
  | 'status_cycled'
  | 'calendar_google'
  | 'calendar_ics'
  | 'csv_exported';

export interface StatEvent {
  id: string;
  visitorId: string;
  userName?: string;
  mode: UserMode;
  sessionId: string;
  event: StatEventName | string;
  durationSec?: number;
  subCount?: number;
  monthlyInr?: number;
  meta?: Record<string, string>;
  timestamp: string;
}

const VISITOR_KEY = 'subguard_visitor_id_v1';
const LOCAL_EVENTS_KEY = 'subguard_stats_local_v1';
const MAX_LOCAL_EVENTS = 600;

let activeSessionId: string | null = null;

function randomId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = randomId('u');
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return randomId('u');
  }
}

export function getSessionId(): string {
  if (!activeSessionId) {
    activeSessionId = randomId('s');
  }
  return activeSessionId;
}

function readLocalEvents(): StatEvent[] {
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendLocalEvent(evt: StatEvent): void {
  try {
    const existing = readLocalEvents();
    const merged = [...existing, evt].slice(-MAX_LOCAL_EVENTS);
    localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(merged));
  } catch {
    // ignore
  }
}

let postQueue: Promise<void> = Promise.resolve();

export function trackStat(
  event: StatEventName,
  ctx: {
    mode: UserMode;
    userName?: string;
    durationSec?: number;
    subCount?: number;
    monthlyInr?: number;
    meta?: Record<string, string>;
    useBeacon?: boolean;
  }
): void {
  const payload: StatEvent = {
    id: randomId('evt'),
    visitorId: getVisitorId(),
    userName: ctx.userName?.trim() || undefined,
    mode: ctx.mode,
    sessionId: getSessionId(),
    event,
    durationSec: ctx.durationSec,
    subCount: ctx.subCount,
    monthlyInr: ctx.monthlyInr,
    meta: ctx.meta,
    timestamp: new Date().toISOString(),
  };

  appendLocalEvent(payload);

  try {
    const body = JSON.stringify(payload);
    if (ctx.useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon('/api/stats', new Blob([body], { type: 'application/json' }));
      return;
    }
    postQueue = postQueue
      .then(() =>
        fetch('/api/stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
        }).then(() => undefined)
      )
      .catch(() => {
        // Local dev fallback already stored in localStorage
      });
  } catch {
    // ignore
  }
}

export async function fetchStatEvents(adminKey: string): Promise<{
  events: StatEvent[];
  source: 'cloud' | 'local';
  authError?: string;
}> {
  try {
    const res = await fetch('/api/stats', {
      cache: 'no-store',
      headers: adminKey ? { 'X-Stats-Key': adminKey } : undefined,
    });
    if (res.status === 401 || res.status === 403) {
      const data = await res.json().catch(() => ({}));
      return {
        events: [],
        source: 'cloud',
        authError: data.error || 'Admin passcode required.',
      };
    }
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.events)) {
        return { events: data.events, source: 'cloud' };
      }
    }
  } catch {
    // Running locally without Netlify Functions
  }
  return { events: readLocalEvents(), source: 'local' };
}

export async function clearStatEvents(adminKey: string): Promise<string | null> {
  try {
    localStorage.removeItem(LOCAL_EVENTS_KEY);
  } catch {
    // ignore
  }
  try {
    const res = await fetch('/api/stats', {
      method: 'DELETE',
      headers: adminKey ? { 'X-Stats-Key': adminKey } : undefined,
    });
    if (res.status === 401 || res.status === 403) {
      const data = await res.json().catch(() => ({}));
      return data.error || 'Unauthorized';
    }
  } catch {
    // ignore
  }
  return null;
}

export const STAT_EVENT_LABELS: Record<string, string> = {
  mode_selected: 'Entered app',
  session_ping: 'Active session',
  sub_added: 'Added subscription',
  sub_edited: 'Edited subscription',
  sub_deleted: 'Deleted subscription',
  status_cycled: 'Changed audit tag',
  calendar_google: 'Opened Google Calendar',
  calendar_ics: 'Downloaded .ics alert',
  csv_exported: 'Exported CSV',
};

export interface AggregatedStats {
  totalVisitors: number;
  signedInUsers: number;
  demoVisitors: number;
  totalInteractions: number;
  avgActiveSec: number;
  dailySeries: { date: string; users: number; interactions: number }[];
  featureSeries: { feature: string; count: number }[];
  userRows: {
    visitorId: string;
    displayName: string;
    mode: UserMode;
    subCount: number;
    monthlyInr: number;
    interactions: number;
    activeSec: number;
    lastActive: string;
  }[];
  recentEvents: (StatEvent & { displayName: string })[];
}

export function aggregateStats(events: StatEvent[]): AggregatedStats {
  const visitorOrder: string[] = [];
  const visitorName = new Map<string, string>();
  const visitorMode = new Map<string, UserMode>();
  const visitorSubs = new Map<string, number>();
  const visitorMonthly = new Map<string, number>();
  const visitorInteractions = new Map<string, number>();
  const visitorDuration = new Map<string, number>();
  const visitorLast = new Map<string, string>();

  const sessions = new Set<string>();
  const sessionDuration = new Map<string, number>();
  let totalInteractions = 0;

  const featureCounts: Record<string, number> = {
    'Add Sub': 0,
    'Audit Tag': 0,
    'Google Cal': 0,
    '.ics Alert': 0,
    'CSV Export': 0,
  };

  const toLocalDateKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayKeys: string[] = [];
  const dayUsers = new Map<string, Set<string>>();
  const dayInteractions = new Map<string, number>();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toLocalDateKey(d);
    dayKeys.push(key);
    dayUsers.set(key, new Set());
    dayInteractions.set(key, 0);
  }

  for (const e of events) {
    if (!visitorOrder.includes(e.visitorId)) {
      visitorOrder.push(e.visitorId);
    }
    if (e.userName && e.userName.trim()) {
      visitorName.set(e.visitorId, e.userName.trim());
    }
    if (e.mode === 'account') {
      visitorMode.set(e.visitorId, 'account');
    } else if (!visitorMode.has(e.visitorId)) {
      visitorMode.set(e.visitorId, 'demo');
    }

    if (typeof e.subCount === 'number') visitorSubs.set(e.visitorId, e.subCount);
    if (typeof e.monthlyInr === 'number') visitorMonthly.set(e.visitorId, e.monthlyInr);

    const prevLast = visitorLast.get(e.visitorId);
    if (!prevLast || e.timestamp > prevLast) visitorLast.set(e.visitorId, e.timestamp);

    sessions.add(e.sessionId);

    if (e.event === 'session_ping' && typeof e.durationSec === 'number') {
      sessionDuration.set(e.sessionId, (sessionDuration.get(e.sessionId) ?? 0) + e.durationSec);
      visitorDuration.set(e.visitorId, (visitorDuration.get(e.visitorId) ?? 0) + e.durationSec);
    }

    const parsedTs = new Date(e.timestamp);
    const dayKey = Number.isNaN(parsedTs.getTime()) ? e.timestamp.slice(0, 10) : toLocalDateKey(parsedTs);
    if (dayUsers.has(dayKey)) dayUsers.get(dayKey)!.add(e.visitorId);

    const isAction = e.event !== 'session_ping' && e.event !== 'mode_selected';
    if (isAction) {
      totalInteractions++;
      visitorInteractions.set(e.visitorId, (visitorInteractions.get(e.visitorId) ?? 0) + 1);
      if (dayInteractions.has(dayKey)) {
        dayInteractions.set(dayKey, (dayInteractions.get(dayKey) ?? 0) + 1);
      }
    }

    if (e.event === 'sub_added') featureCounts['Add Sub']++;
    else if (e.event === 'status_cycled') featureCounts['Audit Tag']++;
    else if (e.event === 'calendar_google') featureCounts['Google Cal']++;
    else if (e.event === 'calendar_ics') featureCounts['.ics Alert']++;
    else if (e.event === 'csv_exported') featureCounts['CSV Export']++;
  }

  const getDisplayName = (vid: string) => {
    const named = visitorName.get(vid);
    if (named) return named;
    const idx = visitorOrder.indexOf(vid) + 1;
    return `Guest #${idx || 1}`;
  };

  let signedInUsers = 0;
  let demoVisitors = 0;
  for (const vid of visitorOrder) {
    if (visitorMode.get(vid) === 'account') signedInUsers++;
    else demoVisitors++;
  }

  const totalDur = Array.from(sessionDuration.values()).reduce((a, b) => a + b, 0);
  const avgActiveSec = sessions.size > 0 ? Math.round(totalDur / sessions.size) : 0;

  const dailySeries = dayKeys.map((key) => {
    const [, m, d] = key.split('-');
    return {
      date: `${d}/${m}`,
      users: dayUsers.get(key)?.size ?? 0,
      interactions: dayInteractions.get(key) ?? 0,
    };
  });

  const featureSeries = Object.entries(featureCounts)
    .map(([feature, count]) => ({ feature, count }))
    .sort((a, b) => b.count - a.count);

  const userRows = visitorOrder
    .map((vid) => ({
      visitorId: vid,
      displayName: getDisplayName(vid),
      mode: visitorMode.get(vid) ?? 'demo',
      subCount: visitorSubs.get(vid) ?? 0,
      monthlyInr: visitorMonthly.get(vid) ?? 0,
      interactions: visitorInteractions.get(vid) ?? 0,
      activeSec: visitorDuration.get(vid) ?? 0,
      lastActive: visitorLast.get(vid) ?? '',
    }))
    .sort((a, b) => {
      if (a.mode !== b.mode) return a.mode === 'account' ? -1 : 1;
      return b.interactions - a.interactions;
    });

  const recentEvents = [...events]
    .filter((e) => e.event !== 'session_ping')
    .reverse()
    .slice(0, 12)
    .map((e) => ({
      ...e,
      displayName: getDisplayName(e.visitorId),
    }));

  return {
    totalVisitors: visitorOrder.length,
    signedInUsers,
    demoVisitors,
    totalInteractions,
    avgActiveSec,
    dailySeries,
    featureSeries,
    userRows,
    recentEvents,
  };
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}
