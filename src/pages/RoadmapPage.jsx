import { useEffect } from 'react';
import { ShieldCheck, Wrench, Sparkles, MessageSquare } from 'lucide-react';
import { navigate } from '../lib/router.js';
import './Subpages.css';

const priorities = [
  {
    icon: ShieldCheck,
    tag: 'Priority 01 · Ongoing',
    title: 'Product Stability & Reliability',
    desc: 'Hardening day-to-day Windows desktop behavior, startup recovery, backup/restore reliability, and smooth updates across Windows 10 and 11 environments.',
  },
  {
    icon: Wrench,
    tag: 'Priority 02 · Ongoing',
    title: 'Bug Fixes & Quality Improvements',
    desc: 'Promptly resolving user-reported issues, edge-case UI glitches, installer feedback, and accessibility refinements in shipped v1.0.0 workflows.',
  },
  {
    icon: Sparkles,
    tag: 'Priority 03 · Near-Term',
    title: 'Usability Refinements',
    desc: 'Polishing existing Tasks, Habits, Focus, Notes, and Breath Bar interactions to reduce friction without breaking familiar shortcuts or data safety.',
  },
  {
    icon: MessageSquare,
    tag: 'Priority 04 · Community Input',
    title: 'Feedback-Driven Improvements',
    desc: 'Prioritizing small, practical quality-of-life adjustments shaped directly by real Windows usage reports and suggestions submitted through public feedback.',
  },
];

export default function RoadmapPage() {
  useEffect(() => {
    document.title = 'Public Roadmap — FlowState';
    return () => {
      document.title = 'FlowState — Local-First Desktop Productivity for Windows';
    };
  }, []);

  return (
    <section className="subpage" aria-label="FlowState Public Roadmap">
      <div className="container">
        <div className="subpage__header">
          <p className="section-label">Public Roadmap · Post-1.0 Focus</p>
          <h1 className="subpage__title">Steady craft after v1.0.0.</h1>
          <p className="subpage__lead">
            Following the v1.0.0 Windows launch, FlowState’s immediate focus is reliability,
            quality, and real-world polish. We do not publish speculative delivery dates or
            uncommitted feature promises.
          </p>
        </div>

        <div className="subpage-grid">
          {priorities.map(({ icon: Icon, tag, title, desc }) => (
            <div key={title} className="subpage-card">
              <div className="subpage-card__icon">
                <Icon size={18} strokeWidth={1.5} />
              </div>
              <p className="subpage-card__tag font-mono">{tag}</p>
              <h2 className="subpage-card__title">{title}</h2>
              <p className="subpage-card__desc">{desc}</p>
            </div>
          ))}
        </div>

        <div className="subpage-note">
          <p className="subpage-note__text">
            Have a bug report or usability suggestion from your daily workflow in FlowState v1.0.0?
            Feedback submitted publicly helps guide our next quality updates.
          </p>
          <a
            href="/feedback"
            className="btn btn-primary"
            onClick={(e) => navigate('/feedback', e)}
          >
            Share Feedback
          </a>
        </div>
      </div>
    </section>
  );
}
