import { useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CurrencyCode, Subscription } from '../types';
import { daysUntil, formatMoney, formatRenewalLabel, toMonthlyCost } from '../utils';

interface PolarOverviewCardProps {
  subscriptions: Subscription[];
  monthlyTotal: number;
  annualTotal: number;
  potentialAnnualSavings: number;
  dueSoonCount: number;
  dueSoonAmount: number;
  currency: CurrencyCode;
  userLabel: string;
  onSelectSub: (id: string) => void;
}

function useCountUp(target: number, durationMs = 460): number {
  const [val, setVal] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const start = fromRef.current;
    if (Math.abs(target - start) < 0.01) {
      setVal(target);
      fromRef.current = target;
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(start + (target - start) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      fromRef.current = target;
    };
  }, [target, durationMs]);

  return val;
}

export function PolarOverviewCard({
  subscriptions,
  monthlyTotal,
  annualTotal,
  potentialAnnualSavings,
  dueSoonCount,
  dueSoonAmount,
  currency,
  userLabel,
  onSelectSub,
}: PolarOverviewCardProps) {
  const animMonthly = useCountUp(monthlyTotal);
  const animAnnual = useCountUp(annualTotal);
  const animSavings = useCountUp(potentialAnnualSavings);
  const saveablePct = annualTotal > 0 ? Math.round((potentialAnnualSavings / annualTotal) * 100) : 0;
  const animPct = Math.round(useCountUp(saveablePct));

  const upcomingPreview = useMemo(() => {
    return [...subscriptions]
      .sort((a, b) => daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal))
      .slice(0, 4);
  }, [subscriptions]);

  // Build 12-month cumulative trajectory points (Current vs. After cancelling flagged items)
  const chartPaths = useMemo(() => {
    const w = 440;
    const h = 152;
    const padX = 12;
    const padY = 16;
    const maxVal = Math.max(annualTotal, 1);
    const afterAnnual = Math.max(0, annualTotal - potentialAnnualSavings);

    const ptsCurrent: string[] = [];
    const ptsAfter: string[] = [];

    for (let m = 0; m <= 12; m++) {
      const x = padX + (m / 12) * (w - padX * 2);
      const curY = h - padY - ((annualTotal * (m / 12)) / maxVal) * (h - padY * 2);
      const aftY = h - padY - ((afterAnnual * (m / 12)) / maxVal) * (h - padY * 2);
      ptsCurrent.push(`${m === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${curY.toFixed(1)}`);
      ptsAfter.push(`${m === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${aftY.toFixed(1)}`);
    }

    const currentLine = ptsCurrent.join(' ');
    const afterLine = ptsAfter.join(' ');
    const areaPath = `${currentLine} L ${(w - padX).toFixed(1)} ${(h - padY).toFixed(1)} L ${padX} ${(h - padY).toFixed(1)} Z`;

    const endCurY = h - padY - (annualTotal / maxVal) * (h - padY * 2);
    const endAftY = h - padY - (afterAnnual / maxVal) * (h - padY * 2);

    return {
      w,
      h,
      currentLine,
      afterLine,
      areaPath,
      endX: w - padX,
      endCurY,
      endAftY,
      afterAnnual,
    };
  }, [annualTotal, potentialAnnualSavings]);

  return (
    <section className="polar-overview-shell" aria-label="Billing overview and 12-month projection">
      <div className="polar-overview-header">
        <div className="polar-overview-brand">
          <ShieldCheck size={14} />
          <span>SubGuard Ledger</span>
          <span className="polar-dot">·</span>
          <span className="polar-dim">{userLabel}</span>
        </div>
        <span className="polar-dim mono">12-month cycle</span>
      </div>

      <div className="polar-overview-grid">
        {/* Left: Structured Billing Breakdown (Polar left panel) */}
        <div className="polar-overview-left">
          <div className="polar-kpi-pair">
            <div>
              <span className="polar-micro-label">Active services</span>
              <strong className="polar-kpi-num mono">{subscriptions.length}</strong>
            </div>
            <div>
              <span className="polar-micro-label">Monthly spend</span>
              <strong className="polar-kpi-num mono">{formatMoney(animMonthly, currency)}</strong>
            </div>
          </div>

          <div className="polar-breakdown-list mono">
            {upcomingPreview.length === 0 ? (
              <div className="polar-empty-line">No recurring services logged yet.</div>
            ) : (
              upcomingPreview.map((sub) => {
                const days = daysUntil(sub.nextRenewal);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    className="polar-breakdown-row"
                    onClick={() => onSelectSub(sub.id)}
                  >
                    <span className="polar-breakdown-name">
                      {sub.name.toLowerCase().replace(/\s+/g, '.')}
                    </span>
                    <span className={days <= 3 ? 'text-urgent' : days <= 7 ? 'text-caution' : 'polar-dim'}>
                      {formatRenewalLabel(sub.nextRenewal)}
                    </span>
                    <span className="polar-breakdown-amt">
                      {formatMoney(toMonthlyCost(sub.price, sub.cycle), currency)}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="polar-overview-foot">
            <div className="polar-foot-meta">
              <span className={dueSoonCount > 0 ? 'text-urgent' : 'polar-dim'}>
                {dueSoonCount > 0
                  ? `${dueSoonCount} renewing within 7 days (${formatMoney(dueSoonAmount, currency)})`
                  : 'No renewals due within 7 days'}
              </span>
            </div>
            <div className="polar-foot-total">
              <span>Annual total</span>
              <strong className="mono">{formatMoney(animAnnual, currency)}</strong>
            </div>
          </div>
        </div>

        {/* Right: 12-Month Spend vs. After-Audit Curve (Polar right panel) */}
        <div className="polar-overview-right">
          <div className="polar-kpi-pair">
            <div>
              <span className="polar-micro-label">Saveable margin</span>
              <strong className="polar-kpi-num mono text-savings">{animPct}%</strong>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="polar-micro-label">Potential annual savings</span>
              <strong className="polar-kpi-num mono">
                {formatMoney(animSavings, currency)}
              </strong>
            </div>
          </div>

          <div className="polar-chart-stage">
            <svg
              viewBox={`0 0 ${chartPaths.w} ${chartPaths.h}`}
              className="polar-main-chart"
              role="img"
              aria-label="12-month cumulative spend trajectory"
            >
              <defs>
                <linearGradient id="polarChartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Subtle horizontal hairlines */}
              <line x1="12" y1="36" x2="428" y2="36" stroke="rgba(255,255,255,0.05)" />
              <line x1="12" y1="84" x2="428" y2="84" stroke="rgba(255,255,255,0.05)" />
              <line x1="12" y1="136" x2="428" y2="136" stroke="rgba(255,255,255,0.08)" />

              {annualTotal > 0 && (
                <>
                  <path d={chartPaths.areaPath} fill="url(#polarChartFill)" />
                  <path
                    d={chartPaths.currentLine}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    className="polar-curve-draw"
                  />
                  <path
                    d={chartPaths.afterLine}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="polar-curve-after"
                  />
                  <circle cx={chartPaths.endX} cy={chartPaths.endCurY} r="3.5" fill="#ffffff" />
                  <circle cx={chartPaths.endX} cy={chartPaths.endAftY} r="3.5" fill="#34d399" />
                </>
              )}
            </svg>
          </div>

          <div className="polar-chart-legend mono">
            <span>
              <i className="legend-solid" /> Current {formatMoney(annualTotal, currency)}/yr
            </span>
            <span>
              <i className="legend-dashed" /> After audit{' '}
              {formatMoney(Math.max(0, annualTotal - potentialAnnualSavings), currency)}/yr
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
