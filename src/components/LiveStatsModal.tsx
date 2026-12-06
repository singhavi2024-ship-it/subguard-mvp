import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, Clock, Lock, RefreshCw, Trash2, Users, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  STAT_EVENT_LABELS,
  StatEvent,
  aggregateStats,
  clearStatEvents,
  fetchStatEvents,
  formatDuration,
} from '../stats';

interface LiveStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const FEATURE_COLORS = ['#1d4ed8', '#047857', '#b45309', '#7c3aed', '#b91c1c'];

const SESSION_KEY_STORAGE = 'subguard_admin_key_session';

export default function LiveStatsModal({ isOpen, onClose, onNotify }: LiveStatsModalProps) {
  const [events, setEvents] = useState<StatEvent[]>([]);
  const [source, setSource] = useState<'cloud' | 'local'>('local');
  const [loading, setLoading] = useState(false);
  const [adminKey, setAdminKey] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY_STORAGE) ?? '';
    } catch {
      return '';
    }
  });
  const [keyInput, setKeyInput] = useState(adminKey);
  const [authError, setAuthError] = useState<string | null>(null);

  const refresh = useCallback(async (overrideKey?: string) => {
    const keyToUse = overrideKey !== undefined ? overrideKey : adminKey;
    setLoading(true);
    const res = await fetchStatEvents(keyToUse);
    setEvents(res.events);
    setSource(res.source);
    setAuthError(res.authError ?? null);
    setLoading(false);
  }, [adminKey]);

  useEffect(() => {
    if (!isOpen) return;
    refresh();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, refresh, onClose]);

  const stats = useMemo(() => aggregateStats(events), [events]);

  if (!isOpen) return null;

  const handleClear = async () => {
    const err = await clearStatEvents(adminKey);
    if (err) {
      setAuthError(err);
      return;
    }
    await refresh();
    onNotify('Cleared recorded stats');
  };

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    setAdminKey(trimmed);
    try {
      sessionStorage.setItem(SESSION_KEY_STORAGE, trimmed);
    } catch {
      // ignore
    }
    await refresh(trimmed);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Real User Stats"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="stats-modal-panel">
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>Real User Stats &amp; Charts</h2>
            <span className={`source-badge ${source === 'cloud' ? 'source-cloud' : 'source-local'}`}>
              {source === 'cloud' ? 'Live Multi-User Sync (Netlify)' : 'Local Browser Fallback'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="btn-secondary" onClick={() => refresh()} disabled={loading}>
              <RefreshCw size={14} />
              <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <button type="button" className="btn-ghost" onClick={handleClear} title="Reset stats">
              <Trash2 size={14} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close stats">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="stats-modal-body">
          {authError ? (
            <form onSubmit={handleUnlock} className="side-card" style={{ maxWidth: 420, margin: '24px auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Lock size={18} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Owner Passcode Required</h3>
              </div>
              <p className="muted-copy" style={{ marginBottom: 12 }}>{authError}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="password"
                  placeholder="Enter STATS_ADMIN_KEY"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  style={{
                    flex: 1,
                    height: 36,
                    padding: '0 10px',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 8,
                  }}
                  autoFocus
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                  Unlock
                </button>
              </div>
            </form>
          ) : (
          <>
          <div className="metrics-grid" style={{ marginBottom: 16 }}>
            <div className="metric-cell">
              <span className="metric-label">
                <Users size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Total Visitors
              </span>
              <strong className="metric-value mono">{stats.totalVisitors}</strong>
              <span className="metric-sub">
                {stats.signedInUsers} signed in · {stats.demoVisitors} demo
              </span>
            </div>

            <div className="metric-cell">
              <span className="metric-label">
                <Activity size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Real Sign-Ins
              </span>
              <strong className="metric-value mono text-savings">{stats.signedInUsers}</strong>
              <span className="metric-sub">Users tracking their own apps</span>
            </div>

            <div className="metric-cell">
              <span className="metric-label">
                <BarChart3 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Total Interactions
              </span>
              <strong className="metric-value mono">{stats.totalInteractions}</strong>
              <span className="metric-sub">Adds, audits, calendar, CSV</span>
            </div>

            <div className="metric-cell">
              <span className="metric-label">
                <Clock size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Avg. Active Time
              </span>
              <strong className="metric-value mono">{formatDuration(stats.avgActiveSec)}</strong>
              <span className="metric-sub">Per session</span>
            </div>
          </div>

          <div className="charts-grid">
            <div className="chart-card">
              <h3>Daily Visitors &amp; Interactions</h3>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={stats.dailySeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="interactions" name="Interactions" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="users" name="Visitors" fill="#047857" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <h3>Feature Usage</h3>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={stats.featureSeries}
                    layout="vertical"
                    margin={{ top: 8, right: 16, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="feature" width={85} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Uses" radius={[0, 4, 4, 0]}>
                      {stats.featureSeries.map((entry, i) => (
                        <Cell key={entry.feature} fill={FEATURE_COLORS[i % FEATURE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="stats-tables-grid">
            <div className="ledger-panel">
              <div className="stats-table-head">
                <h3>Users ({stats.userRows.length})</h3>
              </div>
              {stats.userRows.length === 0 ? (
                <p className="muted-copy" style={{ padding: 16 }}>
                  No user sessions recorded yet.
                </p>
              ) : (
                <div className="table-wrap">
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Mode</th>
                        <th>Subs</th>
                        <th>Monthly</th>
                        <th>Clicks</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.userRows.map((u) => (
                        <tr key={u.visitorId}>
                          <td><strong>{u.displayName}</strong></td>
                          <td>
                            <span className={`status-pill ${u.mode === 'account' ? 'status-keep' : 'status-review'}`}>
                              {u.mode === 'account' ? 'Signed in' : 'Demo'}
                            </span>
                          </td>
                          <td className="mono">{u.subCount}</td>
                          <td className="mono">₹{u.monthlyInr}</td>
                          <td className="mono">{u.interactions}</td>
                          <td className="mono">{formatDuration(u.activeSec)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="side-card">
              <h2>Recent Actions</h2>
              {stats.recentEvents.length === 0 ? (
                <p className="muted-copy">No actions yet.</p>
              ) : (
                <ul className="activity-feed">
                  {stats.recentEvents.map((e) => (
                    <li key={e.id} className="activity-item">
                      <div>
                        <strong>{e.displayName}</strong> {STAT_EVENT_LABELS[e.event] ?? e.event}
                        {e.meta?.name ? ` (${e.meta.name})` : ''}
                      </div>
                      <span className="activity-time mono">
                        {new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
