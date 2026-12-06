import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Download,
  LogOut,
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
  Category,
  CurrencyCode,
  Subscription,
  createSampleSubscriptions,
} from './types';
import {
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
import { PolarOverviewCard } from './components/PolarOverviewCard';
import { DetailInspector } from './components/DetailInspector';
import { UserMode, trackStat } from './stats';

const LiveStatsModal = lazy(() => import('./components/LiveStatsModal'));

const STORAGE_KEY = 'subguard_subscriptions_v1';
const CURRENCY_KEY = 'subguard_currency_v1';
const REMINDER_DAYS_KEY = 'subguard_reminder_days_v1';
const MODE_KEY = 'subguard_mode_v1';
const USER_NAME_KEY = 'subguard_user_name_v1';

type NavFilter = 'all' | 'due-soon' | 'trials' | AuditStatus;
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
  const [navFilter, setNavFilter] = useState<NavFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('renewal');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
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
      // ignore
    }
  }, [subscriptions, userMode, userName]);

  // Sync custom ledger with Netlify Blobs so data persists across refreshes & devices
  useEffect(() => {
    if (userMode !== 'account' || !userName.trim()) return;
    let cancelled = false;
    fetch(`/api/ledger?user=${encodeURIComponent(userName.trim())}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.subscriptions)) return;
        setSubscriptions((localSubs) => {
          if (localSubs.length === 0 && data.subscriptions.length > 0) {
            return data.subscriptions;
          }
          return localSubs;
        });
      })
      .catch(() => {
        // Local dev fallback
      });
    return () => {
      cancelled = true;
    };
  }, [userMode, userName]);

  const syncCloudLedger = (nextSubs: Subscription[], nameOverride?: string) => {
    const targetName = (nameOverride ?? userName).trim();
    if (!targetName) return;
    fetch(`/api/ledger?user=${encodeURIComponent(targetName)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscriptions: nextSubs }),
      keepalive: true,
    }).catch(() => {
      // Local dev fallback
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(REMINDER_DAYS_KEY, String(reminderDays));
    } catch {
      // ignore
    }
  }, [reminderDays]);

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
    let dueSoonCount = 0;
    let dueSoonAmount = 0;
    let trialsCount = 0;
    let cancelCount = 0;

    for (const sub of subscriptions) {
      const m = toMonthlyCost(sub.price, sub.cycle);
      const a = toAnnualCost(sub.price, sub.cycle);
      monthlyTotal += m;
      annualTotal += a;
      if (sub.status === 'cancel') {
        potentialAnnualSavings += a;
        cancelCount++;
      }
      if (sub.isTrial) trialsCount++;
      if (daysUntil(sub.nextRenewal) <= 7) {
        dueSoonCount++;
        dueSoonAmount += sub.price;
      }
    }

    return {
      monthlyTotal,
      annualTotal,
      potentialAnnualSavings,
      dueSoonCount,
      dueSoonAmount,
      trialsCount,
      cancelCount,
    };
  }, [subscriptions]);

  const categoryBreakdown = useMemo(() => {
    const totals = new Map<Category, number>();
    for (const cat of CATEGORIES) totals.set(cat, 0);
    for (const sub of subscriptions) {
      totals.set(sub.category, (totals.get(sub.category) ?? 0) + toMonthlyCost(sub.price, sub.cycle));
    }
    return Array.from(totals.entries())
      .filter(([, amount]) => amount > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
        percent: summary.monthlyTotal > 0 ? Math.round((amount / summary.monthlyTotal) * 100) : 0,
      }));
  }, [subscriptions, summary.monthlyTotal]);

  const filteredSubs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subscriptions
      .filter((sub) => {
        if (navFilter === 'due-soon' && daysUntil(sub.nextRenewal) > 7) return false;
        if (navFilter === 'trials' && !sub.isTrial) return false;
        if ((navFilter === 'keep' || navFilter === 'review' || navFilter === 'cancel') && sub.status !== navFilter) {
          return false;
        }
        if (categoryFilter && sub.category !== categoryFilter) return false;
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
  }, [subscriptions, navFilter, categoryFilter, search, sortBy]);

  const selectedSub = useMemo(() => {
    if (filteredSubs.length === 0) return null;
    const found = filteredSubs.find((s) => s.id === selectedId);
    return found ?? filteredSubs[0];
  }, [filteredSubs, selectedId]);

  const handleChooseDemo = () => {
    setUserMode('demo');
    setUserName('');
    setSubscriptions(loadSubscriptionsFor('demo', ''));
    setNavFilter('all');
    setCategoryFilter(null);
    setSearch('');
    trackStat('mode_selected', { mode: 'demo' });
  };

  const handleSignIn = (name: string) => {
    const clean = name.trim();
    const existing = loadSubscriptionsFor('account', clean);
    const monthly = Math.round(existing.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
    setUserMode('account');
    setUserName(clean);
    setSubscriptions(existing);
    setNavFilter('all');
    setCategoryFilter(null);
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
      setSelectedId(existingId);
      if (mode === 'account') syncCloudLedger(next);
      const monthly = Math.round(next.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
      trackStat('sub_edited', { mode, userName, subCount: next.length, monthlyInr: monthly, meta: { name: data.name } });
      showToast(`Updated ${data.name}`);
    } else {
      const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const next = [{ ...data, id }, ...subscriptions];
      setSubscriptions(next);
      setSelectedId(id);
      if (mode === 'account') syncCloudLedger(next);
      const monthly = Math.round(next.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
      trackStat('sub_added', { mode, userName, subCount: next.length, monthlyInr: monthly, meta: { name: data.name } });
      showToast(`Added ${data.name}`);
    }
  };

  const handleDelete = (sub: Subscription) => {
    const next = subscriptions.filter((s) => s.id !== sub.id);
    setSubscriptions(next);
    if (userMode === 'account') syncCloudLedger(next);
    setMobileInspectorOpen(false);
    const monthly = Math.round(next.reduce((acc, s) => acc + toMonthlyCost(s.price, s.cycle), 0));
    trackStat('sub_deleted', { mode: userMode ?? 'demo', userName, subCount: next.length, monthlyInr: monthly, meta: { name: sub.name } });
    showToast(`Removed ${sub.name}`, sub);
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) return;
    const restored = lastDeleted;
    const next = [restored, ...subscriptions];
    setSubscriptions(next);
    if (userMode === 'account') syncCloudLedger(next);
    setSelectedId(restored.id);
    showToast(`Restored ${restored.name}`);
  };

  const handleSetStatus = (id: string, status: AuditStatus) => {
    const next = subscriptions.map((s) => {
      if (s.id !== id) return s;
      trackStat('status_cycled', { mode: userMode ?? 'demo', userName, meta: { name: s.name, status } });
      return { ...s, status };
    });
    setSubscriptions(next);
    if (userMode === 'account') syncCloudLedger(next);
  };

  const handleCycleStatus = (id: string) => {
    const sub = subscriptions.find((s) => s.id === id);
    if (!sub) return;
    handleSetStatus(id, nextStatus(sub.status));
  };

  const handleLoadDemo = () => {
    setSubscriptions(createSampleSubscriptions());
    setNavFilter('all');
    setCategoryFilter(null);
    setSearch('');
    showToast('Loaded sample subscriptions');
  };

  const handleClearAll = () => {
    setSubscriptions([]);
    if (userMode === 'account') syncCloudLedger([]);
    setMobileInspectorOpen(false);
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
        <WelcomeScreen
          onChooseDemo={handleChooseDemo}
          onSignIn={handleSignIn}
          onOpenStats={() => setStatsOpen(true)}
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
      </>
    );
  }

  return (
    <div className="polar-app">
      {/* Structured Polar Top Navigation Bar */}
      <header className="polar-app-nav">
        <div className="polar-app-nav-inner">
          <div className="polar-nav-left">
            <span className="polar-logo-mark" aria-hidden="true">
              <ShieldCheck size={15} />
            </span>
            <span className="polar-logo-text">SubGuard</span>

            <nav className="polar-top-links" aria-label="Filter subscriptions">
              {(
                [
                  ['all', 'Overview', subscriptions.length],
                  ['due-soon', 'Due 7d', summary.dueSoonCount],
                  ['trials', 'Free Trials', summary.trialsCount],
                  ['cancel', 'Plan to Cancel', summary.cancelCount],
                ] as [NavFilter, string, number][]
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  className={`polar-top-link ${navFilter === key && !categoryFilter ? 'active' : ''}`}
                  onClick={() => {
                    setNavFilter(key);
                    setCategoryFilter(null);
                  }}
                >
                  <span>{label}</span>
                  <span className="polar-top-count mono">{count}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="polar-nav-right">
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
              className="polar-link-ghost"
              disabled={subscriptions.length === 0}
              onClick={() => {
                exportCsv(subscriptions, currency);
                trackStat('csv_exported', { mode: userMode, userName });
                showToast('Exported CSV report');
              }}
              title="Download CSV"
            >
              <Download size={14} />
              <span>CSV</span>
            </button>

            <button type="button" className="polar-link-ghost" onClick={handleSwitchMode}>
              <LogOut size={14} />
              <span>{userMode === 'account' ? userName : 'Demo'}</span>
            </button>

            <button type="button" className="polar-pill-white" onClick={openAdd}>
              <Plus size={14} />
              <span>Add</span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Structured 1160px Polar Container */}
      <main className="polar-app-container">
        <PolarOverviewCard
          subscriptions={subscriptions}
          monthlyTotal={summary.monthlyTotal}
          annualTotal={summary.annualTotal}
          potentialAnnualSavings={summary.potentialAnnualSavings}
          dueSoonCount={summary.dueSoonCount}
          dueSoonAmount={summary.dueSoonAmount}
          currency={currency}
          userLabel={userMode === 'account' ? `${userName}’s ledger` : 'Demo workspace'}
          onSelectSub={(id) => {
            setSelectedId(id);
            setMobileInspectorOpen(true);
          }}
        />

        {/* Structured 2-Column Bento Workspace */}
        <div className="polar-bento-grid">
          {/* Left 66%: Structured Subscriptions Ledger + Category Breakdown */}
          <div className="polar-left-stack">
          <section className="polar-ledger-box" aria-label="Subscriptions ledger">
            <div className="polar-ledger-toolbar">
              <div className="search-box">
                <Search size={14} className="search-icon" />
                <input
                  id="search-subscriptions"
                  name="search"
                  type="text"
                  placeholder="Filter by service, category, or notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="polar-toolbar-right">
                <select
                  id="sort-subscriptions"
                  name="sort"
                  aria-label="Sort subscriptions"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                >
                  <option value="renewal">Sort: Renewal</option>
                  <option value="cost-desc">Sort: Highest cost</option>
                  <option value="name">Sort: Name</option>
                </select>
              </div>
            </div>

            {categoryFilter && (
              <div className="polar-active-filter">
                <span>
                  Category: <strong>{categoryFilter}</strong>
                </span>
                <button type="button" onClick={() => setCategoryFilter(null)}>
                  Clear
                </button>
              </div>
            )}

            {subscriptions.length === 0 ? (
              <div className="polar-empty-state">
                <h3>No subscriptions tracked yet</h3>
                <p>
                  {userMode === 'demo'
                    ? 'Add a recurring service or reload sample test data.'
                    : 'Add your first recurring app or free trial to start tracking renewals.'}
                </p>
                <div className="empty-actions">
                  <button type="button" className="polar-pill-white" onClick={openAdd}>
                    <Plus size={14} />
                    <span>Add subscription</span>
                  </button>
                  {userMode === 'demo' && (
                    <button type="button" className="polar-pill-dark" onClick={handleLoadDemo}>
                      Load sample data
                    </button>
                  )}
                </div>
              </div>
            ) : filteredSubs.length === 0 ? (
              <div className="polar-empty-state">
                <h3>No matching subscriptions</h3>
                <p>Clear your search or switch back to Overview.</p>
                <button
                  type="button"
                  className="polar-pill-dark"
                  onClick={() => {
                    setSearch('');
                    setNavFilter('all');
                    setCategoryFilter(null);
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="polar-table-wrap">
                <table className="polar-ledger-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Renewal</th>
                      <th>Audit tag</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubs.map((sub, idx) => {
                      const badge = getServiceBadge(sub.name);
                      const days = daysUntil(sub.nextRenewal);
                      const isSelected = selectedSub?.id === sub.id;
                      return (
                        <tr
                          key={sub.id}
                          style={{ animationDelay: `${Math.min(idx, 10) * 32}ms` }}
                          className={`polar-tr ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedId(sub.id);
                            setMobileInspectorOpen(true);
                          }}
                        >
                          <td>
                            <div className="polar-service-cell">
                              <span className="polar-mono-avatar" aria-hidden="true">
                                {badge.initials}
                              </span>
                              <div>
                                <div className="service-title-row">
                                  <span className="service-name">{sub.name}</span>
                                  {sub.isTrial && <span className="trial-badge">Trial</span>}
                                </div>
                                <span className="polar-cell-sub">
                                  {sub.category} · {sub.cycle}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="mono">
                            <span className={days <= 3 ? 'text-urgent' : days <= 7 ? 'text-caution' : ''}>
                              {formatRenewalLabel(sub.nextRenewal)}
                            </span>
                            <div className="polar-cell-sub">{sub.nextRenewal}</div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`status-pill status-${sub.status}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCycleStatus(sub.id);
                              }}
                              title="Personal audit tag only — click to cycle"
                            >
                              {statusLabel(sub.status)}
                            </button>
                          </td>
                          <td className="mono" style={{ textAlign: 'right' }}>
                            <strong>{formatMoney(sub.price, currency)}</strong>
                            <div className="polar-cell-sub">
                              /{sub.cycle === 'yearly' ? 'yr' : sub.cycle === 'weekly' ? 'wk' : 'mo'}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {(userMode === 'demo' || subscriptions.length > 0) && (
              <div className="polar-ledger-footer">
                <span className="polar-dim">
                  {filteredSubs.length} of {subscriptions.length} services · stored locally
                </span>
                <div className="polar-ledger-footer-actions">
                  {userMode === 'demo' && (
                    <button type="button" className="rail-link-btn" onClick={handleLoadDemo}>
                      <RotateCcw size={12} />
                      <span>Reset demo</span>
                    </button>
                  )}
                  {subscriptions.length > 0 && (
                    <button type="button" className="rail-link-btn" onClick={handleClearAll}>
                      <Trash2 size={12} />
                      <span>Clear all</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

            <section className="polar-category-card" aria-label="Category spend breakdown">
              <div className="polar-card-title-row">
                <h3>Spend by category</h3>
                <span className="polar-dim mono">monthly</span>
              </div>
              {categoryBreakdown.length === 0 ? (
                <p className="polar-dim" style={{ margin: 0, fontSize: 12 }}>
                  Add services to see category distribution.
                </p>
              ) : (
                <div className="polar-cat-grid">
                  {categoryBreakdown.map((item) => (
                    <button
                      key={item.category}
                      type="button"
                      className={`rail-cat-row ${categoryFilter === item.category ? 'active' : ''}`}
                      onClick={() =>
                        setCategoryFilter((prev) => (prev === item.category ? null : item.category))
                      }
                    >
                      <div className="rail-cat-top">
                        <span>{item.category}</span>
                        <span className="mono">
                          {formatMoney(item.amount, currency)} ({item.percent}%)
                        </span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.max(item.percent, 4)}%` }} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 34%: Structured Detail Inspector */}
          <div className="polar-right-stack">
            <div className={`polar-inspector-card ${mobileInspectorOpen ? 'mobile-open' : ''}`}>
              <div
                className="inspector-mobile-backdrop"
                onClick={() => setMobileInspectorOpen(false)}
                aria-hidden="true"
              />
              <DetailInspector
                sub={selectedSub}
                currency={currency}
                reminderDays={reminderDays}
                onChangeReminderDays={setReminderDays}
                onSetStatus={handleSetStatus}
                onEdit={openEdit}
                onDelete={handleDelete}
                onExportIcs={(sub) => {
                  exportCalendarReminder(sub, currency, reminderDays);
                  trackStat('calendar_ics', { mode: userMode, userName, meta: { name: sub.name } });
                  showToast(`Saved ${reminderDays}d-before .ics alert for ${sub.name}`);
                }}
                onGoogleCalClick={(sub) => {
                  trackStat('calendar_google', { mode: userMode, userName, meta: { name: sub.name } });
                }}
                onCloseMobile={() => setMobileInspectorOpen(false)}
              />
            </div>
          </div>
        </div>
      </main>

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
