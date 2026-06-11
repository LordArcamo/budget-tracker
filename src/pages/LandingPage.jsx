import { ArrowRight, BarChart3, HandCoins, LockKeyhole, PiggyBank, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: WalletCards, title: "Plan every peso", copy: "Set flexible monthly budgets and see what remains before spending gets away from you." },
  { icon: HandCoins, title: "Stay ahead of payables", copy: "Track balances, priorities, partial payments, and due obligations in one calm workspace." },
  { icon: PiggyBank, title: "Grow bank savings", copy: "Keep separate goals for BPI, Metrobank, or any account you add later." },
];

export default function LandingPage() {
  return (
    <div className="marketing-page">
      <header className="marketing-nav">
        <Link className="marketing-brand" to="/"><span>P</span><strong>Peso</strong></Link>
        <nav><a href="#features">Features</a><a href="#security">Security</a></nav>
        <div><Link className="nav-login" to="/login">Log in</Link><Link className="primary-button" to="/login?mode=signup">Start tracking <ArrowRight size={16} /></Link></div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow">Personal finance, made personal</span>
            <h1>Know where your money goes. Decide where it goes next.</h1>
            <p>Budgets, payables, transactions, and savings in one private dashboard built for real life and Philippine pesos.</p>
            <div className="hero-actions">
              <Link className="primary-button hero-button" to="/login?mode=signup">Create your account <ArrowRight size={18} /></Link>
              <a className="secondary-button hero-button" href="#features">See how it works</a>
            </div>
            <small><LockKeyhole size={14} /> Your records are private to your account.</small>
          </div>
          <div className="hero-visual">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <article className="preview-card main-preview">
              <div><span>Monthly plan</span><BarChart3 size={19} /></div>
              <strong>₱55,199</strong>
              <p>Core budget</p>
              <div className="preview-bars"><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="preview-card floating-preview">
              <PiggyBank size={23} /><div><span>Savings goal</span><strong>72% funded</strong></div>
            </article>
          </div>
        </section>

        <section className="feature-section" id="features">
          <div className="section-intro"><span className="eyebrow">One clear system</span><h2>Less spreadsheet wrangling. More confident decisions.</h2></div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, copy }) => <article key={title}><div><Icon size={23} /></div><h3>{title}</h3><p>{copy}</p></article>)}
          </div>
        </section>

        <section className="security-section" id="security">
          <LockKeyhole size={28} />
          <div><span className="eyebrow">Built for privacy</span><h2>Your finances belong to you.</h2><p>Supabase authentication and row-level security keep each user’s records isolated.</p></div>
          <Link className="secondary-button" to="/login">Open your dashboard <ArrowRight size={16} /></Link>
        </section>
      </main>
      <footer className="marketing-footer"><span>© 2026 Peso</span><span>Built for better money days.</span></footer>
    </div>
  );
}
