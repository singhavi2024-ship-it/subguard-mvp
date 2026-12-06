import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Download,
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  AuditStatus,
  CATEGORIES,
  CURRENCIES,
  CurrencyCode,
  Subscription,
  createSampleSubscriptions,
} from './types';
import {
  buildGoogleCalendarUrl,
  daysUntil,
  exportCalendarReminder,
  exportCsv,
  formatMoney,
  formatRenewalLabel,
  getServiceBadge,
  nextStatus,
  statusLabel,
  toAnnualCost,
  toMonthlyCost,
} from './utils';
import { SubscriptionModal } from './components/SubscriptionModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { UserMode, trackStat } from './stats';

const LiveStatsModal = lazy(() => import('./components/LiveStatsModal'));

const STORAGE_KEY = 'subguard_subscriptions_v1';
const CURRENCY_KEY = 'subguard_currency_v1';
const REMINDER_DAYS_KEY = 'subguard_reminder_days_v1';
const MODE_KEY = 'subguard_mode_v1';
const USER_NAME_KEY = 'subguard_user_name_v1';

type FilterTab = 'all' | AuditStatus | 'trials';
type SortOption = 'renewal' | 'cost-desc' | 'name';
type ReminderLeadDays = 1 | 3 | 7;

function accountStorageKey(name: string): string {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'default';
  return `subguard_subs_${slug}_v1`;
}

function loadInitialMode(): UserMode | null {
  try {
    const raw = localStorage.getItem(MODE_KEY);
    return raw === 'demo' || raw === 'account' ? raw : null;
  } catch {
    return null;
  }
}

function loadInitialUserName(): string {
  try {
    return localStorage.getItem(USER_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

function loadSubscriptionsFor(mode: UserMode | null, userName: string): Subscription[] {
  if (mode === 'demo') {
    return createSampleSubscriptions();
  }
  if (mode === 'account' && userName.trim()) {
    try {
      const raw = localStorage.getItem(accountStorageKey(userName));
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleSubscriptions();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createSampleSubscriptions();
  } catch {
    return createSampleSubscriptions();
  }
}

function loadInitialCurrency(): CurrencyCode {
  try {
    const raw = localStorage.getItem(CURRENCY_KEY) as CurrencyCode | null;
    return raw && raw in CURRENCIES ? raw : 'INR';
  } catch {
    return 'INR';
  }
}

function loadInitialReminderDays(): ReminderLeadDays {
  try {
    const raw = Number(localStorage.getItem(REMINDER_DAYS_KEY));
    return raw === 1 || raw === 3 || raw === 7 ? raw : 3;
  } catch {
    return 3;
  }
}

export default function App() {
  const [userMode, setUserMode] = useState<UserMode | null>(loadInitialMode);
  const [userName, setUserName] = useState<string>(loadInitialUserName);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() =>
    loadSubscriptionsFor(loadInitialMode(), loadInitialUserName())
  );
  const [currency, setCurrency] = useState<CurrencyCode>(loadInitialCurrency);
  const [reminderDays, setReminderDays] = useState<ReminderLeadDays>(loadInitialReminderDays);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('renewal');
  const [modalOpen, setModalOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('stats') === '1';
    } catch {
      return false;
    }
  });
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lastDeleted, setLastDeleted] = useState<Subscription | null>(null);

  useEffect(() => {
    if (!userMode) return;
    try {
      localStorage.setItem(MODE_KEY, userMode);
      if (userMode === 'account' && userName.trim()) {
        localStorage.setItem(USER_NAME_KEY, userName.trim());
        localStorage.setItem(accountStorageKey(userName), JSON.stringify(subscriptions));
      } else if (userMode === 'demo') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [subscriptions, userMode, userName]);

  useEffect(() => {
    if (!userMode) return;
    let lastPing = Date.now();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        const elapsed = Math.max(1, Math.round((Date.now() - lastPing) / 1000));
        lastPing = Date.now();
        trackStat('session_ping', { mode: userMode, userName, durationSec: elapsed });
      } else {
        lastPing = Date.now();
      }
    }, 15000);

    const handleHide = () => {
      if (document.visibilityState === 'hidden') {
        const elapsed = Math.round((Date.now() - lastPing) / 1000);
        if (elapsed >= 2) {
          lastPing = Date.now();
          trackStat('session_ping', { mode: userMode, userName, durationSec: elapsed, useBeacon: true });
        }
      } else {
        lastPing = Date.now();
      }
    };

    document.addEventListener('visibilitychange', handleHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleHide);
    };
  }, [userMode, userName]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      // Ignore storage quota issues
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(REMINDER_DAYS_KEY, String(reminderDays));
    } catch {
      // Ignore storage quota issues
    }
  }, [reminderDays]);

  const showToast = (msg: string, deletedItem: Subscription | null = null) => {
    setToast(msg);
    setLastDeleted(deletedItem);
    window.clearTimeout((window as unknown as { __sgToast?: number }).__sgToast);
    (window as unknown as { __sgToast?: number }).__sgToast = window.setTimeout(() => {
      setToast(null);
      setLastDeleted(null);
    }, deletedItem ? 4200 : 2800);
  };

  const summary = useMemo(() => {
    let monthlyTotal = 0;
    let annualTotal = 0;
    let potentialAnnualSavings = 0;
    const dueSoon: Subscription[] = [];

    for (const sub of subscriptions) {
      const m = toMonthlyCost(sub.price, sub.cycle);
      const a = toAnnualCost(sub.price, sub.cycle);
      monthlyTotal += m;
      annualTotal += a;
      if (sub.status === 'cancel') {
        potentialAnnualSavings += a;
      }
      const d = daysUntil(sub.nextRenewal);
      if (d <= 7) {
        dueSoon.push(sub);
      }
    }

    dueSoon.sort((a, b) => daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal));
    const dueSoonAmount = dueSoon.reduce((acc, s) => acc + s.price, 0);

    return {
      monthlyTotal,
      annualTotal,
      potentialAnnualSavings,
      dueSoon,
      dueSoonAmount,
    };
  }, [subscriptions]);

  const categoryBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    for (const cat of CATEGORIES) totals.set(cat, 0);
    for (const sub of subscriptions) {
      totals.set(sub.category, (totals.get(sub.category) ?? 0) + toMonthlyCost(sub.price, sub.cycle));
    }
    const entries = Array.from(totals.entries())
      .filter(([, amount]) => amount > 0)
      .sort((a, b) => b[1] - a[1]);
    const total = summary.monthlyTotal || 1;
    return entries.map(([category, amount]) => ({
      category,
      amount,
      percent: Math.round((amount / total) * 100),
    }));
  }, [subscriptions, summary.monthlyTotal]);

  const filteredSubs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subscriptions
      .filter((sub) => {
        if (filterTab === 'trials' && !sub.isTrial) return false;
        if ((filterTab === 'keep' || filterTab === 'review' || filterTab === 'cancel') && sub.status !== filterTab) {
          return false;
        }
        if (query) {
          const hay = `${sub.name} ${sub.category} ${sub.notes ?? ''}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-desc') {
          return toMonthlyCost(b.price, b.cycle) - toMonthlyCost(a.price, a.cycle);
        }
        if (sortBy === 'name') {
          return a.name.localeCompare(b.name);
        }
        return daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal);
      });
  }, [subscriptions, filterTab, search, sortBy]);

  const handleChooseDemo = () => {
    setUserMode('demo');
    setUserName('');
    const demoSubs = createSampleSubscriptions();
    setSubscriptions(demoSubs);
    setFilterTab('all');
    setSearch('');
    trackStat('mode_selected', { mode: 'demo' });
  };

  const handleSignIn = (name: string) => {
    const clean = name.trim();
    const existing = loadSubscriptionsFor('account', clean);
    const monthly = Math.round(
      existing.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0)
    );
    setUserMode('account');
    setUserName(clean);
    setSubscriptions(existing);
    setFilterTab('all');
    setSearch('');
    trackStat('mode_selected', {
      mode: 'account',
      userName: clean,
      subCount: existing.length,
      monthlyInr: monthly,
    });
    showToast(`Welcome, ${clean}! Add your subscriptions to start tracking.`);
  };

  const handleSwitchMode = () => {
    try {
      localStorage.removeItem(MODE_KEY);
    } catch {
      // ignore
    }
    setUserMode(null);
  };

  const handleSave = (data: Omit<Subscription, 'id'>, existingId?: string) => {
    const mode = userMode ?? 'demo';
    if (existingId) {
      const next = subscriptions.map((s) => (s.id === existingId ? { ...data, id: existingId } : s));
      setSubscriptions(next);
      const monthly = Math.round(next.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
      trackStat('sub_edited', {
        mode,
        userName,
        subCount: next.length,
        monthlyInr: monthly,
        meta: { name: data.name },
      });
      showToast(`Updated ${data.name}`);
    } else {
      const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const next = [{ ...data, id }, ...subscriptions];
      setSubscriptions(next);
      const monthly = Math.round(next.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
      trackStat('sub_added', {
        mode,
        userName,
        subCount: next.length,
        monthlyInr: monthly,
        meta: { name: data.name },
      });
      showToast(`Added ${data.name}`);
    }
  };

  const handleDelete = (sub: Subscription) => {
    const next = subscriptions.filter((s) => s.id !== sub.id);
    setSubscriptions(next);
    const monthly = Math.round(next.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
    trackStat('sub_deleted', {
      mode: userMode ?? 'demo',
      userName,
      subCount: next.length,
      monthlyInr: monthly,
      meta: { name: sub.name },
    });
    showToast(`Removed ${sub.name}`, sub);
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) return;
    const restored = lastDeleted;
    setSubscriptions((prev) => [restored, ...prev]);
    showToast(`Restored ${restored.name}`);
  };

  const handleCycleStatus = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = nextStatus(s.status);
        trackStat('status_cycled', {
          mode: userMode ?? 'demo',
          userName,
          meta: { name: s.name, status: next },
        });
        return { ...s, status: next };
      })
    );
  };

  const handleLoadDemo = () => {
    setSubscriptions(createSampleSubscriptions());
    setFilterTab('all');
    setSearch('');
    showToast('Loaded sample subscriptions');
  };

  const handleClearAll = () => {
    setSubscriptions([]);
    showToast('Cleared all subscriptions');
  };

  const openAdd = () => {
    setEditingSub(null);
    setModalOpen(true);
  };

  const openEdit = (sub: Subscription) => {
    setEditingSub(sub);
    setModalOpen(true);
  };

  if (!userMode) {
    return (
      <>
        <WelcomeScreen onChooseDemo={handleChooseDemo} onSignIn={handleSignIn} />
        {statsOpen && (
          <Suspense fallback={null}>
            <LiveStatsModal
              isOpen={statsOpen}
              onClose={() => setStatsOpen(false)}
              onNotify={(m) => showToast(m)}
            />
          </Suspense>
        )}
      </>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <ShieldCheck size={22} className="brand-icon" />
            <div>
              <h1 className="brand-name">SubGuard</h1>
              <p className="brand-tagline">
                {userMode === 'account'
                  ? `Workspace: ${userName} — stored locally on your device (no personal/payment data)`
                  : 'Demo Preview — sample Indian student test data'}
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={handleSwitchMode}
              title="Switch between Demo Preview and Personal Sign-In"
            >
              <LogOut size={14} />
              <span>{userMode === 'account' ? 'Switch mode' : 'Start custom ledger'}</span>
            </button>
            <select
              id="currency-select"
              name="currency"
              aria-label="Currency"
              className="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            >
              {Object.keys(CURRENCIES).map((code) => (
                <option key={code} value={code}>
                  {code} ({CURRENCIES[code as CurrencyCode].symbol})
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn-secondary"
              disabled={subscriptions.length === 0}
              onClick={() => {
                exportCsv(subscriptions, currency);
                trackStat('csv_exported', { mode: userMode, userName });
                showToast('Exported CSV report');
              }}
            >
              <Download size={15} />
              <span>Export CSV</span>
            </button>

            <button type="button" className="btn-primary" onClick={openAdd}>
              <Plus size={16} />
              <span>Add subscription</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <section className="metrics-grid" aria-label="Spending summary">
          <div className="metric-cell">
            <span className="metric-label">Monthly spend</span>
            <strong className="metric-value mono">{formatMoney(summary.monthlyTotal, currency)}</strong>
            <span className="metric-sub">{subscriptions.length} active services</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Annual total</span>
            <strong className="metric-value mono">{formatMoney(summary.annualTotal, currency)}</strong>
            <span className="metric-sub">Projected 12-month cost</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Due in 7 days</span>
            <strong className={`metric-value mono ${summary.dueSoon.length > 0 ? 'text-urgent' : ''}`}>
              {summary.dueSoon.length} {summary.dueSoon.length === 1 ? 'renewal' : 'renewals'}
            </strong>
            <span className="metric-sub mono">{formatMoney(summary.dueSoonAmount, currency)} upcoming</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Potential annual savings</span>
            <strong className="metric-value mono text-savings">
              {formatMoney(summary.potentialAnnualSavings, currency)}
            </strong>
            <span className="metric-sub">From items tagged Plan to Cancel</span>
          </div>
        </section>

        {summary.dueSoon.length > 0 && (
          <section className="radar-panel" aria-label="Upcoming renewals">
            <div className="radar-header">
              <div className="radar-title-row">
                <AlertTriangle size={17} className="text-urgent" />
                <h2>Renewing within 7 days</h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <label htmlFor="reminder-lead-select" className="radar-hint">
                  Alert lead time:
                </label>
                <select
                  id="reminder-lead-select"
                  className="sort-select"
                  value={reminderDays}
                  onChange={(e) => setReminderDays(Number(e.target.value) as ReminderLeadDays)}
                  aria-label="Calendar reminder lead time"
                >
                  <option value={1}>1 day before</option>
                  <option value={3}>3 days before</option>
                  <option value={7}>7 days before</option>
                </select>
              </div>
            </div>

            <div className="radar-list">
              {summary.dueSoon.map((sub) => {
                const days = daysUntil(sub.nextRenewal);
                const urgent = days <= 3;
                const badge = getServiceBadge(sub.name);
                return (
                  <div key={sub.id} className="radar-item">
                    <div className="radar-item-left">
                      <span
                        className="service-avatar"
                        style={{ background: badge.bg, color: badge.fg }}
                        aria-hidden="true"
                      >
                        {badge.initials}
                      </span>
                      <div className="radar-item-info">
                        <div className="radar-name-line">
                          <strong>{sub.name}</strong>
                          {sub.isTrial && <span className="trial-badge">Free trial</span>}
                          <span className={`due-pill ${urgent ? 'due-urgent' : 'due-soon'}`}>
                            {formatRenewalLabel(sub.nextRenewal)}
                          </span>
                        </div>
                        <span className="radar-meta">
                          <span className="mono">{formatMoney(sub.price, currency)}</span> / {sub.cycle}
                          {sub.notes ? ` — ${sub.notes}` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="radar-item-actions">
                      <button
                        type="button"
                        className={`status-pill status-${sub.status}`}
                        onClick={() => handleCycleStatus(sub.id)}
                        title="Personal audit tag only — does not cancel UPI/bank mandates. Click to cycle."
                      >
                        {statusLabel(sub.status)}
                      </button>
                      <a
                        className="btn-ghost"
                        href={buildGoogleCalendarUrl(sub, currency, reminderDays)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackStat('calendar_google', { mode: userMode, userName, meta: { name: sub.name } })}
                        title={`Add ${reminderDays}-day-before alert directly to Google Calendar`}
                      >
                        <ExternalLink size={14} />
                        <span>Google Cal</span>
                      </a>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          exportCalendarReminder(sub, currency, reminderDays);
                          trackStat('calendar_ics', { mode: userMode, userName, meta: { name: sub.name } });
                          showToast(`Saved ${reminderDays}d-before .ics alert for ${sub.name}`);
                        }}
                        title={`Download ${reminderDays}-day-before .ics calendar reminder`}
                      >
                        <CalendarPlus size={15} />
                        <span>.ics</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="workspace-grid">
          <section className="ledger-panel" aria-label="Subscriptions ledger">
            <div className="ledger-toolbar">
              <div className="search-box">
                <Search size={15} className="search-icon" />
                <input
                  id="search-subscriptions"
                  name="search"
                  type="text"
                  placeholder="Search services or notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-row">
                <div className="filter-tabs" role="tablist" aria-label="Filter subscriptions">
                  {(
                    [
                      ['all', 'All'],
                      ['keep', 'Keeping'],
                      ['review', 'Reviewing'],
                      ['cancel', 'Plan to Cancel'],
                      ['trials', 'Trials'],
                    ] as [FilterTab, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={filterTab === key}
                      className={`filter-tab ${filterTab === key ? 'active' : ''}`}
                      onClick={() => setFilterTab(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <select
                  id="sort-subscriptions"
                  name="sort"
                  aria-label="Sort subscriptions"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                >
                  <option value="renewal">Sort: Renewal date</option>
                  <option value="cost-desc">Sort: Highest cost</option>
                  <option value="name">Sort: Name A-Z</option>
                </select>

                <button
                  type="button"
                  className="btn-secondary"
                  disabled={subscriptions.length === 0}
                  onClick={() => {
                    exportCsv(subscriptions, currency);
                    trackStat('csv_exported', { mode: userMode, userName });
                    showToast('Exported CSV report');
                  }}
                  title="Download all tracked apps as CSV"
                >
                  <Download size={14} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {subscriptions.length === 0 ? (
              <div className="empty-state">
                <h3>No subscriptions tracked yet</h3>
                <p>
                  {userMode === 'demo'
                    ? 'Add your first recurring service or load sample data to try out the audit workflow.'
                    : 'Add your first recurring service or free trial to start tracking.'}
                </p>
                <div className="empty-actions">
                  <button type="button" className="btn-primary" onClick={openAdd}>
                    <Plus size={15} />
                    <span>Add subscription</span>
                  </button>
                  {userMode === 'demo' && (
                    <button type="button" className="btn-secondary" onClick={handleLoadDemo}>
                      Load sample data
                    </button>
                  )}
                </div>
              </div>
            ) : filteredSubs.length === 0 ? (
              <div className="empty-state">
                <h3>No matching subscriptions</h3>
                <p>Try clearing your search or switching back to the All filter.</p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSearch('');
                    setFilterTab('all');
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Cost</th>
                      <th>Next renewal</th>
                      <th>Audit tag</th>
                      <th className="col-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubs.map((sub) => {
                      const days = daysUntil(sub.nextRenewal);
                      const monthly = toMonthlyCost(sub.price, sub.cycle);
                      const badge = getServiceBadge(sub.name);
                      return (
                        <tr key={sub.id}>
                          <td>
                            <div className="service-row-wrap">
                              <span
                                className="service-avatar"
                                style={{ background: badge.bg, color: badge.fg }}
                                aria-hidden="true"
                              >
                                {badge.initials}
                              </span>
                              <div className="service-cell">
                                <div className="service-title-row">
                                  <span className="service-name">{sub.name}</span>
                                  {sub.isTrial && <span className="trial-badge">Trial</span>}
                                </div>
                                <span className="service-meta">
                                  {sub.category}
                                  {sub.notes ? ` — ${sub.notes}` : ''}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="mono">
                            <div className="cost-primary">{formatMoney(sub.price, currency)}</div>
                            <div className="cost-sub">
                              {sub.cycle === 'monthly'
                                ? 'per month'
                                : `${formatMoney(monthly, currency)}/mo (${sub.cycle})`}
                            </div>
                          </td>
                          <td>
                            <div className={`renewal-badge ${days <= 3 ? 'text-urgent' : days <= 7 ? 'text-caution' : ''}`}>
                              {formatRenewalLabel(sub.nextRenewal)}
                            </div>
                            <div className="renewal-date mono">{sub.nextRenewal}</div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`status-pill status-${sub.status}`}
                              onClick={() => handleCycleStatus(sub.id)}
                              title="Personal audit tag only — does not cancel UPI/bank mandates. Click to cycle."
                            >
                              {statusLabel(sub.status)}
                            </button>
                          </td>
                          <td className="col-actions">
                            <div className="row-actions">
                              <a
                                className="icon-btn"
                                href={buildGoogleCalendarUrl(sub, currency, reminderDays)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => trackStat('calendar_google', { mode: userMode, userName, meta: { name: sub.name } })}
                                aria-label={`Add ${sub.name} to Google Calendar`}
                                title={`Add ${reminderDays}d-before reminder to Google Calendar`}
                              >
                                <ExternalLink size={15} />
                              </a>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => {
                                  exportCalendarReminder(sub, currency, reminderDays);
                                  trackStat('calendar_ics', { mode: userMode, userName, meta: { name: sub.name } });
                                  showToast(`Saved ${reminderDays}d-before .ics alert for ${sub.name}`);
                                }}
                                aria-label={`Calendar reminder for ${sub.name}`}
                                title={`Download ${reminderDays}d-before .ics reminder`}
                              >
                                <CalendarPlus size={15} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => openEdit(sub)}
                                aria-label={`Edit ${sub.name}`}
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn icon-btn-danger"
                                onClick={() => handleDelete(sub)}
                                aria-label={`Delete ${sub.name}`}
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <aside className="side-panel">
            <div className="side-card">
              <h2>Spend by category</h2>
              {categoryBreakdown.length === 0 ? (
                <p className="muted-copy">Add a subscription to see your monthly category breakdown.</p>
              ) : (
                <div className="category-list">
                  {categoryBreakdown.map((item) => (
                    <div key={item.category} className="category-row">
                      <div className="category-label-row">
                        <span>{item.category}</span>
                        <span className="mono">
                          {formatMoney(item.amount, currency)} ({item.percent}%)
                        </span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.max(item.percent, 4)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="side-card">
              <h2>2-minute audit guide</h2>
              <ol className="audit-steps">
                <li>Click any audit tag to cycle between Keeping, Reviewing, and Plan to Cancel (personal tag only — never touches your UPI/bank).</li>
                <li>Use Google Cal or .ics with your preferred lead time (1, 3, or 7 days before) so free trials never surprise you.</li>
                <li>Check Potential annual savings at the top to see what cancelling frees up.</li>
              </ol>

              {(userMode === 'demo' || subscriptions.length > 0) && (
                <div className="demo-controls">
                  {userMode === 'demo' && (
                    <button type="button" className="btn-secondary btn-full" onClick={handleLoadDemo}>
                      <RotateCcw size={14} />
                      <span>Reset sample data</span>
                    </button>
                  )}
                  {subscriptions.length > 0 && (
                    <button type="button" className="btn-ghost btn-full" onClick={handleClearAll}>
                      Clear all items
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      <footer className="app-footer">
        <span>SubGuard — Zero-login subscription &amp; free-trial tracker</span>
      </footer>

      <SubscriptionModal
        isOpen={modalOpen}
        editing={editingSub}
        currency={currency}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      {statsOpen && (
        <Suspense fallback={null}>
          <LiveStatsModal
            isOpen={statsOpen}
            onClose={() => setStatsOpen(false)}
            onNotify={(m) => showToast(m)}
          />
        </Suspense>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast}</span>
          {lastDeleted && (
            <button type="button" className="toast-undo-btn" onClick={handleUndoDelete}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
