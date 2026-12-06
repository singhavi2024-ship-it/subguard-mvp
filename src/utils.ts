import { AuditStatus, BillingCycle, CURRENCIES, CurrencyCode, Subscription } from './types';

export function toMonthlyCost(price: number, cycle: BillingCycle): number {
  if (cycle === 'yearly') return price / 12;
  if (cycle === 'weekly') return (price * 52) / 12;
  return price;
}

export function toAnnualCost(price: number, cycle: BillingCycle): number {
  if (cycle === 'yearly') return price;
  if (cycle === 'weekly') return price * 52;
  return price * 12;
}

export function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return 999;
  const target = new Date(year, month - 1, day);
  target.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const config = CURRENCIES[currency];
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatRenewalLabel(dateStr: string): string {
  const days = daysUntil(dateStr);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

export function nextStatus(current: AuditStatus): AuditStatus {
  if (current === 'keep') return 'review';
  if (current === 'review') return 'cancel';
  return 'keep';
}

export function exportCsv(subscriptions: Subscription[], currency: CurrencyCode): void {
  const headers = [
    'Name',
    'Price',
    'Currency',
    'Cycle',
    'Monthly Equivalent',
    'Annual Equivalent',
    'Next Renewal',
    'Category',
    'Free Trial',
    'Audit Status',
    'Notes',
  ];

  const rows = subscriptions.map((s) => [
    `"${s.name.replace(/"/g, '""')}"`,
    s.price.toFixed(2),
    currency,
    s.cycle,
    toMonthlyCost(s.price, s.cycle).toFixed(2),
    toAnnualCost(s.price, s.cycle).toFixed(2),
    s.nextRenewal,
    s.category,
    s.isTrial ? 'Yes' : 'No',
    s.status,
    `"${(s.notes ?? '').replace(/"/g, '""')}"`,
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  downloadFile(csv, `subguard-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
}

export function statusLabel(status: AuditStatus): string {
  if (status === 'keep') return 'Keeping';
  if (status === 'review') return 'Reviewing';
  return 'Plan to Cancel';
}

const AVATAR_PALETTE = [
  { bg: '#dbeafe', fg: '#1d4ed8' },
  { bg: '#d1fae5', fg: '#047857' },
  { bg: '#ede9fe', fg: '#6d28d9' },
  { bg: '#fee2e2', fg: '#b91c1c' },
  { bg: '#fef3c7', fg: '#b45309' },
  { bg: '#e0f2fe', fg: '#0369a1' },
];

export function getServiceBadge(name: string): { initials: string; bg: string; fg: string } {
  const clean = name.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase() || 'SG';
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) | 0;
  }
  const color = AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
  return { initials, ...color };
}

export function exportCalendarReminder(
  sub: Subscription,
  currency: CurrencyCode,
  reminderDays: number = 3
): void {
  const dateCompact = sub.nextRenewal.replace(/-/g, '');
  const title = sub.isTrial
    ? `Cancel or review free trial: ${sub.name}`
    : `Subscription renewal: ${sub.name} (${formatMoney(sub.price, currency)})`;
  const description = sub.notes
    ? `SubGuard reminder — ${sub.notes}`
    : `SubGuard renewal reminder for ${sub.name} (${sub.cycle}).`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SubGuard//MVP//EN',
    'BEGIN:VEVENT',
    `UID:${sub.id}@subguard.local`,
    `DTSTART;VALUE=DATE:${dateCompact}`,
    `DTEND;VALUE=DATE:${dateCompact}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    `TRIGGER:-P${reminderDays}D`,
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const safeName = sub.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadFile(ics, `subguard-${safeName}-reminder.ics`, 'text/calendar;charset=utf-8;');
}

export function buildGoogleCalendarUrl(
  sub: Subscription,
  currency: CurrencyCode,
  reminderDays: number = 3
): string {
  const [year, month, day] = sub.nextRenewal.split('-').map(Number);
  const eventDate = new Date(year, (month || 1) - 1, day || 1);
  eventDate.setDate(eventDate.getDate() - reminderDays);
  const nextDay = new Date(eventDate);
  nextDay.setDate(nextDay.getDate() + 1);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

  const title = sub.isTrial
    ? `Cancel/review trial: ${sub.name} (renews ${sub.nextRenewal})`
    : `Renewal in ${reminderDays}d: ${sub.name} (${formatMoney(sub.price, currency)})`;
  const details = sub.notes
    ? `SubGuard reminder (${reminderDays} day(s) before ${sub.nextRenewal}) — ${sub.notes}`
    : `SubGuard reminder: ${sub.name} renews on ${sub.nextRenewal} (${formatMoney(sub.price, currency)} / ${sub.cycle}).`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${fmt(eventDate)}/${fmt(nextDay)}`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
