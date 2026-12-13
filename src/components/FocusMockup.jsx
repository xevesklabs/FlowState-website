import './FocusMockup.css';

export function FocusMockup() {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progress = 0.72; // 72% complete for visual demo

  return (
    <div className="focus-mockup">
      {/* Mode tabs */}
      <div className="focus-tabs">
        {['Focus', 'Short Break', 'Long Break'].map((label, i) => (
          <div key={label} className={`focus-tab ${i === 0 ? 'focus-tab--active' : ''}`}>
            {label}
          </div>
        ))}
      </div>

      {/* SVG ring timer */}
      <div className="focus-ring-wrap">
        <svg className="focus-ring" viewBox="0 0 120 120" aria-hidden="true">
          {/* Background track */}
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke="var(--border-dim)"
            strokeWidth="3.5"
          />
          {/* Progress arc */}
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke="var(--accent-green)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform="rotate(-90 60 60)"
            style={{ filter: 'drop-shadow(0 0 8px rgba(92,138,99,0.6))' }}
          />
        </svg>

        {/* Time display inside ring */}
        <div className="focus-ring-inner">
          <div className="focus-time font-mono">18:02</div>
          <div className="focus-mode font-mono">FOCUS</div>
        </div>
      </div>

      {/* Controls */}
      <div className="focus-controls">
        <button className="focus-btn focus-btn--primary">
          <span>⏸</span> Pause
        </button>
        <button className="focus-btn focus-btn--ghost">Reset</button>
      </div>

      {/* Daily stats */}
      <div className="focus-stats">
        <div className="focus-stat">
          <span className="focus-stat__value font-mono">4</span>
          <span className="focus-stat__label font-mono">TODAY</span>
        </div>
        <div className="focus-stat-divider" />
        <div className="focus-stat">
          <span className="focus-stat__value font-mono">1h 40m</span>
          <span className="focus-stat__label font-mono">FOCUSED</span>
        </div>
        <div className="focus-stat-divider" />
        <div className="focus-stat">
          <span className="focus-stat__value font-mono">2</span>
          <span className="focus-stat__label font-mono">STREAK</span>
        </div>
      </div>
    </div>
  );
}
