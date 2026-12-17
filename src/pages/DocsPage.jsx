import { useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DOC_TOPICS, getDocTopic } from '../data/docsContent.js';
import { navigate } from '../lib/router.js';
import { websiteAnalytics } from '../lib/analytics.js';
import './Subpages.css';

function renderInlineText(text) {
  const urlRe = /(https:\/\/[^\s)]+)/g;
  const parts = text.split(urlRe);
  return parts.map((part, idx) => {
    if (!part.startsWith('https://')) return part;
    const installerFormat = part.endsWith('.msi')
      ? 'msi'
      : part.endsWith('.exe')
        ? 'exe'
        : null;
    return (
      <a
        key={idx}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        onClick={
          installerFormat
            ? () => websiteAnalytics.handleInstallerLinkClick(installerFormat, 'docs')
            : undefined
        }
        style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}
      >
        {part}
      </a>
    );
  });
}

export default function DocsPage({ slug }) {
  const topic = getDocTopic(slug);
  const currentIdx = DOC_TOPICS.findIndex((t) => t.slug === topic.slug);
  const prevTopic = currentIdx > 0 ? DOC_TOPICS[currentIdx - 1] : null;
  const nextTopic = currentIdx < DOC_TOPICS.length - 1 ? DOC_TOPICS[currentIdx + 1] : null;

  useEffect(() => {
    document.title = `${topic.label} — FlowState v1.0.0 Docs`;
    return () => {
      document.title = 'FlowState — Local-First Desktop Productivity for Windows';
    };
  }, [topic.label]);

  return (
    <section className="subpage" aria-label="FlowState v1.0.0 Documentation">
      <div className="container">
        <div className="subpage__header">
          <p className="section-label">Documentation · v1.0.0</p>
          <h1 className="subpage__title">Public User Guide.</h1>
          <p className="subpage__lead">
            Everything included in FlowState v1.0.0 for Windows — features, installation,
            local SQLite backups, telemetry controls, updates, and changelog.
          </p>
        </div>

        <div className="docs-layout">
          <nav className="docs-nav" aria-label="Documentation topics">
            <span className="docs-nav__heading font-mono">Topics</span>
            {DOC_TOPICS.map((item) => {
              const active = item.slug === topic.slug;
              return (
                <a
                  key={item.slug}
                  href={`/docs/${item.slug}`}
                  className={`docs-nav__link ${active ? 'docs-nav__link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => navigate(`/docs/${item.slug}`, e)}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <article className="docs-article">
            <p className="section-label">{topic.eyebrow}</p>
            <h2 className="docs-article__title">{topic.title}</h2>
            <p className="docs-article__lead">{topic.lead}</p>

            {topic.sections.map((section) => (
              <section key={section.heading} className="docs-section">
                <h3 className="docs-section__heading">{section.heading}</h3>
                {section.paragraphs?.map((p, i) => (
                  <p key={i} className="docs-section__p">
                    {renderInlineText(p)}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="docs-section__list">
                    {section.bullets.map((item, i) => (
                      <li key={i}>{renderInlineText(item)}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="docs-pager">
              {prevTopic ? (
                <a
                  href={`/docs/${prevTopic.slug}`}
                  className="btn btn-ghost"
                  onClick={(e) => navigate(`/docs/${prevTopic.slug}`, e)}
                >
                  <ArrowLeft size={14} strokeWidth={1.5} />
                  <span>{prevTopic.label}</span>
                </a>
              ) : (
                <span />
              )}

              {nextTopic && (
                <a
                  href={`/docs/${nextTopic.slug}`}
                  className="btn btn-ghost"
                  onClick={(e) => navigate(`/docs/${nextTopic.slug}`, e)}
                >
                  <span>{nextTopic.label}</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
