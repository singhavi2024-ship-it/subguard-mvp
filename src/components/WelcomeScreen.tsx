import { FormEvent, useState } from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';

interface WelcomeScreenProps {
  onChooseDemo: () => void;
  onSignIn: (name: string) => void;
}

export function WelcomeScreen({ onChooseDemo, onSignIn }: WelcomeScreenProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError('Enter a test nickname or alias to open an empty ledger.');
      return;
    }
    onSignIn(clean);
  };

  return (
    <div className="polar-landing">
      <header className="polar-nav">
        <div className="polar-nav-left">
          <span className="polar-logo-mark" aria-hidden="true">
            <ShieldCheck size={16} />
          </span>
          <span className="polar-logo-text">SubGuard</span>
          <span className="polar-nav-pill">INR · UPI AutoPay</span>
        </div>
        <div className="polar-nav-right">
          <button type="button" className="polar-link-ghost" onClick={onChooseDemo}>
            Preview demo
          </button>
          <a href="#start-custom" className="polar-pill-white">
            <span>Get Started</span>
            <ChevronRight size={14} />
          </a>
        </div>
      </header>

      <main className="polar-hero-wrap">
        <div className="polar-hero-copy">
          <h1>
            <span className="polar-title-bright">Meet SubGuard</span>
            <span className="polar-title-muted">
              Modern subscription &amp; free-trial tracking for Indian students
            </span>
          </h1>
          <div className="polar-hero-ctas">
            <button type="button" className="polar-pill-white polar-pill-lg" onClick={onChooseDemo}>
              <span>Preview Demo</span>
              <ChevronRight size={15} />
            </button>
            <a href="#start-custom" className="polar-pill-dark polar-pill-lg">
              <span>Start Custom Ledger</span>
            </a>
          </div>
        </div>

        <div className="polar-showcase-grid">
          <div className="polar-fluted-frame">
            <div className="polar-billing-card">
              <div className="polar-card-head">
                <span className="polar-card-brand">
                  <ShieldCheck size={14} />
                  <span>SubGuard</span>
                </span>
                <span className="polar-card-cycle">Current cycle</span>
              </div>

              <div className="polar-card-split">
                <div className="polar-card-left">
                  <div className="polar-card-kpis">
                    <div>
                      <span className="polar-micro-label">Active apps</span>
                      <strong className="mono">7</strong>
                    </div>
                    <div>
                      <span className="polar-micro-label">Monthly spend</span>
                      <strong className="mono">₹1,822</strong>
                    </div>
                  </div>

                  <div className="polar-line-items mono">
                    <div className="polar-line-row">
                      <span>canva.pro</span>
                      <span className="polar-dim">trial · 2d</span>
                      <span>₹500</span>
                    </div>
                    <div className="polar-line-row">
                      <span>chatgpt.go</span>
                      <span className="polar-dim">monthly</span>
                      <span>₹399</span>
                    </div>
                    <div className="polar-line-row">
                      <span>swiggy.one</span>
                      <span className="polar-dim">trial · 3d</span>
                      <span>₹149</span>
                    </div>
                    <div className="polar-line-row">
                      <span>spotify.student</span>
                      <span className="polar-dim">monthly</span>
                      <span>₹59</span>
                    </div>
                  </div>

                  <div className="polar-card-total">
                    <span>Projected annual</span>
                    <strong className="mono">₹21,871</strong>
                  </div>
                </div>

                <div className="polar-card-right">
                  <div className="polar-card-kpis">
                    <div>
                      <span className="polar-micro-label">Saveable</span>
                      <strong className="mono text-savings">36%</strong>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="polar-micro-label">Annual savings</span>
                      <strong className="mono">₹7,788</strong>
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 260 112"
                    className="polar-sparkline"
                    role="img"
                    aria-label="Annual spend vs. spend after audit"
                  >
                    <defs>
                      <linearGradient id="polarArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 6 98 L 46 86 L 86 74 L 126 60 L 166 44 L 206 30 L 250 14 L 250 106 L 6 106 Z"
                      fill="url(#polarArea)"
                    />
                    <path
                      d="M 6 98 L 46 86 L 86 74 L 126 60 L 166 44 L 206 30 L 250 14"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.8"
                      className="polar-line-draw"
                    />
                    <path
                      d="M 6 98 L 46 91 L 86 84 L 126 76 L 166 67 L 206 58 L 250 49"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="1.4"
                      strokeDasharray="3 4"
                    />
                    <circle cx="250" cy="14" r="3" fill="#ffffff" />
                    <circle cx="250" cy="49" r="3" fill="#34d399" />
                  </svg>

                  <div className="polar-legend mono">
                    <span>
                      <i className="legend-solid" /> Current ₹21.8k/yr
                    </span>
                    <span>
                      <i className="legend-dashed" /> After audit ₹14.1k/yr
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="polar-side-column" id="start-custom">
            <div className="polar-editorial-block">
              <h2>
                <span className="polar-title-bright">Audit every renewal today.</span>
                <span className="polar-title-muted">
                  Zero bank login, instant INR totals &amp; calendar alerts, built in.
                </span>
              </h2>
              <ul className="polar-feature-list">
                <li>7-day free-trial &amp; UPI AutoPay radar</li>
                <li>1 / 3 / 7-day Google Calendar &amp; .ics alerts</li>
                <li>One-click Keeping / Reviewing / Plan to Cancel</li>
                <li>Instant CSV export &amp; local browser privacy</li>
              </ul>
            </div>

            <form className="polar-start-card" onSubmit={handleSubmit}>
              <label htmlFor="custom-nickname" className="polar-micro-label">
                Start your own empty ledger (test nickname only — no passwords or bank details)
              </label>
              <div className="polar-start-row">
                <input
                  id="custom-nickname"
                  name="nickname"
                  type="text"
                  placeholder="Test nickname (e.g. Akshay, Tester 1)"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  maxLength={40}
                />
                <button type="submit" className="polar-pill-white">
                  <span>Open</span>
                  <ChevronRight size={14} />
                </button>
              </div>
              {error && <span className="welcome-error">{error}</span>}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
