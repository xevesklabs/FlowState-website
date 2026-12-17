import { Shield, Zap, Database, RefreshCw } from 'lucide-react';
import './Stats.css';

const stats = [
  { icon: Database,  label: 'Local SQLite Storage', desc: 'Your workspace stays on your device' },
  { icon: Zap,       label: 'Zero Cloud Latency',   desc: 'Instant reads without server round-trips' },
  { icon: Shield,    label: 'Privacy Controlled',   desc: 'Optional launch ping with 1-click opt-out' },
  { icon: RefreshCw, label: 'Signed v1.0 Updates',  desc: 'Free desktop app with JSON backups' },
];

export default function Stats() {
  return (
    <section className="stats" aria-label="Key capabilities">
      <hr className="divider" />
      <div className="container stats__inner">
        {stats.map(({ icon: Icon, label, desc }, i) => (
          <div
            key={label}
            className={`stats__item reveal reveal-delay-${i + 1}`}
          >
            <Icon size={18} strokeWidth={1.5} className="stats__icon" />
            <div>
              <p className="stats__label">{label}</p>
              <p className="stats__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>
      <hr className="divider" />
    </section>
  );
}
