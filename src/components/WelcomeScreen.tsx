import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, ShieldCheck, UserPlus } from 'lucide-react';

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
      setError('Enter a test nickname or alias to start an empty ledger.');
      return;
    }
    onSignIn(clean);
  };

  return (
    <div className="welcome-backdrop">
      <div className="welcome-container">
        <div className="welcome-brand">
          <ShieldCheck size={32} className="brand-icon" />
          <div>
            <h1>SubGuard</h1>
            <p>Catch forgotten free trials &amp; UPI AutoPay renewals before they debit</p>
          </div>
        </div>

        <div className="welcome-grid">
          <div className="welcome-card">
            <div className="welcome-card-badge">Quick Preview</div>
            <div className="welcome-card-icon">
              <Eye size={22} />
            </div>
            <h2>Check how it looks</h2>
            <p>
              Explore the dashboard with realistic Indian student sample data (Spotify Student, Canva Pro trial, Swiggy One, Gym) — no sign-in needed.
            </p>
            <button type="button" className="btn-secondary btn-full" onClick={onChooseDemo}>
              <span>Preview Demo</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <form className="welcome-card welcome-card-primary" onSubmit={handleSubmit}>
            <div className="welcome-card-badge badge-primary">Custom Ledger</div>
            <div className="welcome-card-icon icon-primary">
              <UserPlus size={22} />
            </div>
            <h2>Start your own ledger</h2>
            <p>
              Start a clean empty workspace to add and audit your own subscriptions. Test nickname only — no passwords, personal data, or payment details collected.
            </p>

            <div className="welcome-input-group">
              <input
                type="text"
                placeholder="Test nickname / alias (e.g. Tester 1, Akshay)"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                maxLength={40}
                autoFocus
              />
              {error && <span className="welcome-error">{error}</span>}
            </div>

            <button type="submit" className="btn-primary btn-full">
              <span>Open Custom Ledger</span>
              <ArrowRight size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
