import './Philosophy.css';

export default function Philosophy() {
  return (
    <section className="philosophy" id="philosophy" aria-label="Philosophy">
      <div className="container">
        <div className="philosophy__inner reveal">
          <h2 className="philosophy__headline font-serif">
            Your data doesn&apos;t<br />
            need a server.
          </h2>
          <p className="philosophy__copy">
            Most productivity apps hold your notes and plans behind cloud accounts. FlowState keeps your tasks,
            notes, habits, focus history, and preferences in a local SQLite database on your PC — with one-click JSON
            backups and no subscription. Only optional anonymous app-launch telemetry (with built-in Settings opt-out)
            or explicit update checks connect externally.
          </p>

          <div className="philosophy__system reveal reveal-delay-2">
            <div className="philosophy__system-items">
              <span className="font-mono system-node">Tasks</span>
              <span className="font-mono system-node">Notes</span>
              <span className="font-mono system-node">Habits</span>
              <span className="font-mono system-node">Focus</span>
            </div>

            <div className="philosophy__flow">
              <div className="philosophy__line" />
              <div className="philosophy__arrow">↓</div>
            </div>

            <div className="philosophy__device font-mono">
              <span className="device-indicator" />
              Local SQLite on Your Device
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
