import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  AuditStatus,
  BillingCycle,
  CATEGORIES,
  Category,
  CURRENCIES,
  CurrencyCode,
  PRESET_SERVICES,
  PresetService,
  Subscription,
} from '../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  editing: Subscription | null;
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (sub: Omit<Subscription, 'id'>, existingId?: string) => void;
}

function defaultDate(daysFromNow: number = 30): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function SubscriptionModal({
  isOpen,
  editing,
  currency,
  onClose,
  onSave,
}: SubscriptionModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [nextRenewal, setNextRenewal] = useState(defaultDate(30));
  const [dateTouched, setDateTouched] = useState(false);
  const [category, setCategory] = useState<Category>('Productivity');
  const [isTrial, setIsTrial] = useState(false);
  const [status, setStatus] = useState<AuditStatus>('keep');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editing) {
      setName(editing.name);
      setPrice(String(editing.price));
      setCycle(editing.cycle);
      setNextRenewal(editing.nextRenewal);
      setDateTouched(true);
      setCategory(editing.category);
      setIsTrial(editing.isTrial);
      setStatus(editing.status);
      setNotes(editing.notes ?? '');
    } else {
      setName('');
      setPrice('');
      setCycle('monthly');
      setNextRenewal(defaultDate(30));
      setDateTouched(false);
      setCategory('Productivity');
      setIsTrial(false);
      setStatus('keep');
      setNotes('');
    }
  }, [isOpen, editing]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyPreset = (preset: PresetService) => {
    setName(preset.name);
    setPrice(String(preset.price));
    setCycle(preset.cycle);
    setCategory(preset.category);
    setIsTrial(Boolean(preset.isTrial));
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setError('Enter a service name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Enter a valid price greater than 0.');
      return;
    }
    if (!nextRenewal) {
      setError('Choose the next renewal or trial end date.');
      return;
    }

    onSave(
      {
        name: trimmedName,
        price: Math.round(numericPrice * 100) / 100,
        cycle,
        nextRenewal,
        category,
        isTrial,
        status,
        notes: notes.trim() || undefined,
      },
      editing?.id
    );
    onClose();
  };

  const symbol = CURRENCIES[currency].symbol;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="modal-title">{editing ? 'Edit subscription' : 'Add subscription'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {!editing && (
          <div className="preset-bar">
            <span className="preset-label">Quick fill:</span>
            <div className="preset-chips">
              {PRESET_SERVICES.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className="preset-chip"
                  onClick={() => applyPreset(p)}
                >
                  {p.name}{currency === 'INR' ? ` · ₹${p.price}` : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="field">
            <label htmlFor="sub-name">Service name</label>
            <input
              id="sub-name"
              type="text"
              placeholder="e.g. Spotify Student, Swiggy One, Canva, Netflix, Gym"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="sub-price">Price ({symbol})</label>
              <input
                id="sub-price"
                type="number"
                step="0.01"
                min="0.01"
                placeholder={currency === 'INR' ? '149' : '15.00'}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="sub-cycle">Billing cycle</label>
              <select
                id="sub-cycle"
                value={cycle}
                onChange={(e) => setCycle(e.target.value as BillingCycle)}
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="sub-date">Next renewal date</label>
              <input
                id="sub-date"
                type="date"
                value={nextRenewal}
                onChange={(e) => {
                  setNextRenewal(e.target.value);
                  setDateTouched(true);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="sub-category">Category</label>
              <select
                id="sub-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isTrial}
              onChange={(e) => {
                const checked = e.target.checked;
                setIsTrial(checked);
                if (!editing && !dateTouched) {
                  setNextRenewal(defaultDate(checked ? 7 : 30));
                }
              }}
            />
            <span>This is a free trial (defaults renewal to 7 days from today)</span>
          </label>

          <div className="field">
            <span className="field-label">Audit decision (personal tag only — does not cancel UPI/bank mandates)</span>
            <div className="segmented-group">
              {(['keep', 'review', 'cancel'] as AuditStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`segment-btn status-${s} ${status === s ? 'active' : ''}`}
                  onClick={() => setStatus(s)}
                >
                  {s === 'keep' ? 'Keeping' : s === 'review' ? 'Reviewing' : 'Plan to Cancel'}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="sub-notes">Notes (optional)</label>
            <input
              id="sub-notes"
              type="text"
              placeholder="e.g. Cancel before Friday or switch to annual plan"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save changes' : 'Add subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
