import {
  CalendarPlus,
  ExternalLink,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AuditStatus, CurrencyCode, Subscription } from '../types';
import {
  buildGoogleCalendarUrl,
  daysUntil,
  formatMoney,
  formatRenewalLabel,
  getServiceBadge,
  statusLabel,
  toAnnualCost,
  toMonthlyCost,
} from '../utils';

interface DetailInspectorProps {
  sub: Subscription | null;
  currency: CurrencyCode;
  reminderDays: 1 | 3 | 7;
  onChangeReminderDays: (days: 1 | 3 | 7) => void;
  onSetStatus: (id: string, status: AuditStatus) => void;
  onEdit: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
  onExportIcs: (sub: Subscription) => void;
  onGoogleCalClick: (sub: Subscription) => void;
  onCloseMobile: () => void;
}

export function DetailInspector({
  sub,
  currency,
  reminderDays,
  onChangeReminderDays,
  onSetStatus,
  onEdit,
  onDelete,
  onExportIcs,
  onGoogleCalClick,
  onCloseMobile,
}: DetailInspectorProps) {
  if (!sub) {
    return (
      <aside className="inspector-pane inspector-empty" aria-label="Subscription details">
        <div className="inspector-empty-inner">
          <div className="inspector-empty-icon">
            <ShieldCheck size={22} />
          </div>
          <h3>Select a subscription</h3>
          <p>
            Click any item in your list to inspect its annual cost, switch its audit tag, or save a
            pre-renewal calendar reminder.
          </p>
        </div>
      </aside>
    );
  }

  const badge = getServiceBadge(sub.name);
  const monthly = toMonthlyCost(sub.price, sub.cycle);
  const annual = toAnnualCost(sub.price, sub.cycle);
  const days = daysUntil(sub.nextRenewal);
  const urgent = days <= 3;

  return (
    <aside className="inspector-pane" aria-label={`Details for ${sub.name}`}>
      <div className="inspector-top">
        <span className="category-chip">{sub.category}</span>
        <button
          type="button"
          className="icon-btn inspector-close-mobile"
          onClick={onCloseMobile}
          aria-label="Close inspector"
        >
          <X size={16} />
        </button>
      </div>

      <div className="inspector-hero">
        <span
          className="service-avatar service-avatar-lg"
          style={{ background: badge.bg, color: badge.fg }}
          aria-hidden="true"
        >
          {badge.initials}
        </span>
        <div className="inspector-title-block">
          <h2>{sub.name}</h2>
          <div className="inspector-badges">
            {sub.isTrial && <span className="trial-badge">Free trial</span>}
            <span className={`due-pill ${urgent ? 'due-urgent' : days <= 7 ? 'due-soon' : 'due-calm'}`}>
              {formatRenewalLabel(sub.nextRenewal)}
            </span>
          </div>
        </div>
      </div>

      <div className="inspector-price-strip">
        <div>
          <span className="inspector-label">Billing amount</span>
          <strong className="inspector-price mono">{formatMoney(sub.price, currency)}</strong>
          <span className="inspector-sub">per {sub.cycle.replace('ly', '')}</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="inspector-label">Next renewal</span>
          <strong className="inspector-date mono">{sub.nextRenewal}</strong>
          <span className="inspector-sub">{sub.isTrial ? 'Trial ends' : 'Auto-renews'}</span>
        </div>
      </div>

      <div className="inspector-section">
        <span className="inspector-label">Audit decision</span>
        <div className="inspector-status-group">
          {(['keep', 'review', 'cancel'] as AuditStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              className={`inspector-status-btn status-${st} ${sub.status === st ? 'active' : ''}`}
              onClick={() => onSetStatus(sub.id, st)}
            >
              {statusLabel(st)}
            </button>
          ))}
        </div>
        <span className="inspector-helper">
          Personal audit tag only — never cancels UPI/bank mandates automatically.
        </span>
      </div>

      <div className="inspector-section">
        <span className="inspector-label">Key metrics</span>
        <div className="inspector-kv-list">
          <div className="inspector-kv">
            <span>Monthly equivalent</span>
            <strong className="mono">{formatMoney(monthly, currency)}</strong>
          </div>
          <div className="inspector-kv">
            <span>Projected annual cost</span>
            <strong className="mono">{formatMoney(annual, currency)}</strong>
          </div>
          <div className="inspector-kv">
            <span>Billing cycle</span>
            <strong style={{ textTransform: 'capitalize' }}>{sub.cycle}</strong>
          </div>
        </div>
      </div>

      {sub.notes && (
        <div className="inspector-section">
          <span className="inspector-label">Notes</span>
          <p className="inspector-notes">{sub.notes}</p>
        </div>
      )}

      <div className="inspector-section">
        <div className="inspector-label-row">
          <span className="inspector-label">Renewal alert</span>
          <div className="lead-pills" role="group" aria-label="Reminder lead time">
            {([1, 3, 7] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={`lead-pill ${reminderDays === d ? 'active' : ''}`}
                onClick={() => onChangeReminderDays(d)}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
        <div className="inspector-cal-actions">
          <a
            className="btn-secondary btn-full"
            href={buildGoogleCalendarUrl(sub, currency, reminderDays)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onGoogleCalClick(sub)}
          >
            <ExternalLink size={14} />
            <span>Google Calendar</span>
          </a>
          <button
            type="button"
            className="btn-secondary btn-full"
            onClick={() => onExportIcs(sub)}
          >
            <CalendarPlus size={14} />
            <span>Download .ics</span>
          </button>
        </div>
      </div>

      <div className="inspector-footer">
        <button type="button" className="btn-secondary" onClick={() => onEdit(sub)}>
          <Pencil size={14} />
          <span>Edit</span>
        </button>
        <button
          type="button"
          className="btn-danger-ghost"
          onClick={() => onDelete(sub)}
        >
          <Trash2 size={14} />
          <span>Remove</span>
        </button>
      </div>
    </aside>
  );
}
