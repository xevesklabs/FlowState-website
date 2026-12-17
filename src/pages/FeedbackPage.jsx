import { useEffect } from 'react';
import { Bug, Lightbulb, MessageCircle, ExternalLink } from 'lucide-react';
import {
  BUG_REPORT_URL,
  FEATURE_SUGGESTION_URL,
  GENERAL_FEEDBACK_URL,
  ISSUES_URL,
} from '../lib/release.js';
import { navigate } from '../lib/router.js';
import './Subpages.css';

const channels = [
  {
    icon: Bug,
    tag: 'FlowState-Releases · Issues',
    title: 'Report a Bug',
    desc: 'Encountered unexpected behavior, an installer glitch, or a visual defect in v1.0.0? Open a prefilled bug report on our public releases repository.',
    cta: 'Open Bug Report',
    href: BUG_REPORT_URL,
  },
  {
    icon: Lightbulb,
    tag: 'FlowState-Releases · Issues',
    title: 'Suggest an Improvement',
    desc: 'Have a workflow refinement or usability idea for Tasks, Habits, Notes, Focus, or Settings? Share the problem and your suggestion publicly.',
    cta: 'Submit Suggestion',
    href: FEATURE_SUGGESTION_URL,
  },
  {
    icon: MessageCircle,
    tag: 'FlowState-Releases · Issues',
    title: 'General Feedback',
    desc: 'Share overall impressions of v1.0.0, installation notes, or documentation requests directly through the public issue tracker.',
    cta: 'Send Feedback',
    href: GENERAL_FEEDBACK_URL,
  },
];

export default function FeedbackPage() {
  useEffect(() => {
    document.title = 'Feedback & Issue Reporting — FlowState';
    return () => {
      document.title = 'FlowState — Local-First Desktop Productivity for Windows';
    };
  }, []);

  return (
    <section className="subpage" aria-label="Feedback and Issue Reporting">
      <div className="container">
        <div className="subpage__header">
          <p className="section-label">Feedback & Support · Public Tracker</p>
          <h1 className="subpage__title">Help refine FlowState.</h1>
          <p className="subpage__lead">
            All public bug reports, usability suggestions, and general feedback are tracked on the
            public <strong>xevesklabs/FlowState-Releases</strong> repository. Please avoid sharing
            personal workspace backups or sensitive notes in public issues.
          </p>
        </div>

        <div className="subpage-grid subpage-grid--three">
          {channels.map(({ icon: Icon, tag, title, desc, cta, href }) => (
            <div key={title} className="subpage-card">
              <div className="subpage-card__icon">
                <Icon size={18} strokeWidth={1.5} />
              </div>
              <p className="subpage-card__tag font-mono">{tag}</p>
              <h2 className="subpage-card__title">{title}</h2>
              <p className="subpage-card__desc">{desc}</p>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ alignSelf: 'flex-start' }}
              >
                <span>{cta}</span>
                <ExternalLink size={14} strokeWidth={1.5} />
              </a>
            </div>
          ))}
        </div>

        <div className="subpage-note">
          <p className="subpage-note__text">
            Looking for an existing report or troubleshooting steps first? Check{' '}
            <a
              href="/docs/updates-and-troubleshooting"
              onClick={(e) => navigate('/docs/updates-and-troubleshooting', e)}
              style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}
            >
              Updates &amp; Troubleshooting
            </a>{' '}
            or browse open issues directly.
          </p>
          <a
            href={ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost"
          >
            <span>Browse Open Issues</span>
            <ExternalLink size={14} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </section>
  );
}
