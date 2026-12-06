export type BillingCycle = 'monthly' | 'yearly' | 'weekly';

export type AuditStatus = 'keep' | 'review' | 'cancel';

export type Category =
  | 'Entertainment'
  | 'Productivity'
  | 'Cloud & AI'
  | 'Health'
  | 'Utilities'
  | 'Other';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export interface Subscription {
  id: string;
  name: string;
  price: number;
  cycle: BillingCycle;
  nextRenewal: string; // YYYY-MM-DD
  category: Category;
  isTrial: boolean;
  status: AuditStatus;
  notes?: string;
}

export const CATEGORIES: Category[] = [
  'Entertainment',
  'Productivity',
  'Cloud & AI',
  'Health',
  'Utilities',
  'Other',
];

export const CURRENCIES: Record<CurrencyCode, { symbol: string; locale: string }> = {
  INR: { symbol: '₹', locale: 'en-IN' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
};

export interface PresetService {
  name: string;
  price: number;
  cycle: BillingCycle;
  category: Category;
  isTrial?: boolean;
}

export const PRESET_SERVICES: PresetService[] = [
  { name: 'Spotify Student', price: 59, cycle: 'monthly', category: 'Entertainment' },
  { name: 'YouTube Premium Student', price: 89, cycle: 'monthly', category: 'Entertainment' },
  { name: 'Netflix Mobile', price: 149, cycle: 'monthly', category: 'Entertainment' },
  { name: 'Swiggy One', price: 149, cycle: 'monthly', category: 'Utilities' },
  { name: 'ChatGPT Go', price: 399, cycle: 'monthly', category: 'Cloud & AI' },
  { name: 'Google One 100GB', price: 130, cycle: 'monthly', category: 'Cloud & AI' },
  { name: 'Local Gym', price: 500, cycle: 'monthly', category: 'Health' },
];

function offsetDate(daysFromNow: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function createSampleSubscriptions(): Subscription[] {
  return [
    {
      id: 'sample-1',
      name: 'Canva Pro',
      price: 500,
      cycle: 'monthly',
      nextRenewal: offsetDate(2),
      category: 'Productivity',
      isTrial: true,
      status: 'cancel',
      notes: '14-day free trial started for college fest posters — cancel UPI AutoPay before billing.',
    },
    {
      id: 'sample-2',
      name: 'Spotify Student',
      price: 59,
      cycle: 'monthly',
      nextRenewal: offsetDate(5),
      category: 'Entertainment',
      isTrial: false,
      status: 'keep',
      notes: 'Daily commute and study playlists.',
    },
    {
      id: 'sample-3',
      name: 'ChatGPT Go',
      price: 399,
      cycle: 'monthly',
      nextRenewal: offsetDate(11),
      category: 'Cloud & AI',
      isTrial: false,
      status: 'keep',
      notes: 'Used for coding assignments and exam prep.',
    },
    {
      id: 'sample-4',
      name: 'Netflix Mobile',
      price: 149,
      cycle: 'monthly',
      nextRenewal: offsetDate(14),
      category: 'Entertainment',
      isTrial: false,
      status: 'review',
      notes: 'Barely watched since mid-sem exams started.',
    },
    {
      id: 'sample-5',
      name: 'Amazon Prime Lite',
      price: 799,
      cycle: 'yearly',
      nextRenewal: offsetDate(42),
      category: 'Utilities',
      isTrial: false,
      status: 'keep',
    },
    {
      id: 'sample-6',
      name: 'Local Gym',
      price: 500,
      cycle: 'monthly',
      nextRenewal: offsetDate(6),
      category: 'Health',
      isTrial: false,
      status: 'review',
      notes: 'Check attendance before next month’s UPI debit.',
    },
    {
      id: 'sample-7',
      name: 'Swiggy One',
      price: 149,
      cycle: 'monthly',
      nextRenewal: offsetDate(3),
      category: 'Utilities',
      isTrial: true,
      status: 'cancel',
      notes: 'Intro offer renewing soon — check if worth keeping.',
    },
  ];
}
