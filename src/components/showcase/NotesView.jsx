import { useState, useMemo } from 'react';
import {
  Check,
  Edit3,
  Eye,
  Link2,
  Pin,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';

function renderInlineFormatting(line) {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="fs-md-code font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderMarkdownPreview(markdown) {
  const lines = (markdown || '').split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = (keyPrefix) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="fs-md-list">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      listItems.push(trimmed.slice(2));
      return;
    }
    flushList(`line-${idx}`);
    if (!trimmed) return;
    if (trimmed.startsWith('### ')) {
      blocks.push(<h4 key={idx} className="fs-md-h3">{renderInlineFormatting(trimmed.slice(4))}</h4>);
    } else if (trimmed.startsWith('## ')) {
      blocks.push(<h3 key={idx} className="fs-md-h2">{renderInlineFormatting(trimmed.slice(3))}</h3>);
    } else if (trimmed.startsWith('# ')) {
      blocks.push(<h2 key={idx} className="fs-md-h1 font-serif">{renderInlineFormatting(trimmed.slice(2))}</h2>);
    } else {
      blocks.push(<p key={idx} className="fs-md-p">{renderInlineFormatting(trimmed)}</p>);
    }
  });
  flushList('end');

  return blocks.length > 0 ? blocks : <p className="fs-md-empty">Empty note. Switch to Write to begin typing.</p>;
}

export function NotesView({ workspace, onNavigate }) {
  const {
    notes,
    tasks,
    habits,
    derived,
    addNote,
    updateNote,
    toggleNotePin,
    addNoteTag,
    removeNoteTag,
    addNoteLink,
    removeNoteLink,
    deleteNote,
  } = workspace;

  const [selectedId, setSelectedId] = useState(notes[0]?.id || 'note-1');
  const [editorMode, setEditorMode] = useState('preview'); // 'preview' | 'write'
  const [searchQuery, setSearchQuery] = useState('');
  const [listFilter, setListFilter] = useState('all'); // 'all' | 'pinned' | 'linked'
  const [tagFilter, setTagFilter] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [linkPickerOpen, setLinkPickerOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const allTags = useMemo(() => {
    const set = new Set();
    notes.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return [...set];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (listFilter === 'pinned' && !n.pinned) return false;
        if (listFilter === 'linked' && n.links.length === 0) return false;
        if (tagFilter && !n.tags.includes(tagFilter)) return false;
        if (q) {
          const hay = `${n.title} ${n.content} ${n.tags.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, listFilter, tagFilter, searchQuery]);

  const activeNote =
    notes.find((n) => n.id === selectedId) || filteredNotes[0] || notes[0] || null;

  const handleCreateNote = () => {
    const createdId = addNote();
    setSelectedId(createdId);
    setEditorMode('write');
    setConfirmDelete(false);
    setListFilter('all');
    setTagFilter('');
    setSearchQuery('');
  };

  const handleAddTagSubmit = (e) => {
    e.preventDefault();
    if (!activeNote) return;
    if (addNoteTag(activeNote.id, tagDraft)) {
      setTagDraft('');
    }
  };

  const resolvedLinks = useMemo(() => {
    if (!activeNote) return [];
    return activeNote.links
      .map((link) => {
        if (link.type === 'task') {
          const task = tasks.find((t) => t.id === link.id);
          if (!task) return null;
          return {
            ...link,
            title: task.title,
            meta: `${task.status === 'completed' ? 'Done' : task.status === 'in_progress' ? 'In Progress' : 'To Do'} · ${task.priority}`,
            badge: 'TASK',
            targetScreen: 'tasks',
          };
        }
        if (link.type === 'habit') {
          const habit = habits.find((h) => h.id === link.id);
          if (!habit) return null;
          const doneCount = habit.actions.filter((a) => a.completed).length;
          return {
            ...link,
            title: habit.title,
            meta: `${doneCount}/${Math.max(1, habit.actions.length)} actions`,
            badge: 'HABIT',
            targetScreen: 'habits',
          };
        }
        return null;
      })
      .filter(Boolean);
  }, [activeNote, tasks, habits]);

  const linkCandidates = useMemo(() => {
    if (!activeNote) return [];
    const existing = new Set(activeNote.links.map((l) => `${l.type}:${l.id}`));
    const items = [];
    tasks.forEach((t) => {
      if (!existing.has(`task:${t.id}`)) {
        items.push({ type: 'task', id: t.id, label: `Task: ${t.title}` });
      }
    });
    habits.forEach((h) => {
      if (!existing.has(`habit:${h.id}`)) {
        items.push({ type: 'habit', id: h.id, label: `Habit: ${h.title}` });
      }
    });
    return items;
  }, [activeNote, tasks, habits]);

  return (
    <div className="fs-view">
      <div className="fs-page-header">
        <div>
          <h2 className="fs-page-title font-serif">Notes.</h2>
          <p className="fs-page-subtitle">
            Local knowledge workspace connected to your tasks and habits.
          </p>
        </div>
        <button type="button" className="fs-white-btn" onClick={handleCreateNote}>
          <Plus size={13} aria-hidden="true" /> New Note
        </button>
      </div>

      <div className="fs-notes-shell">
        {/* Notes Sidebar */}
        <aside className="fs-card fs-notes-list-panel" aria-label="Notes list">
          <div className="fs-search-wrap">
            <Search size={13} className="fs-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="fs-input fs-input--search"
              placeholder="Search notes or #tags..."
              aria-label="Search notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="fs-notes-filter-row" role="group" aria-label="Note filters">
            {[
              { id: 'all', label: `All ${notes.length}` },
              { id: 'pinned', label: `Pinned ${notes.filter((n) => n.pinned).length}` },
              { id: 'linked', label: `Linked ${notes.filter((n) => n.links.length > 0).length}` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`fs-chip ${listFilter === pill.id ? 'is-active' : ''}`}
                onClick={() => setListFilter(pill.id)}
                aria-pressed={listFilter === pill.id}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {allTags.length > 0 && (
            <div className="fs-notes-tags-filter" role="group" aria-label="Filter by tag">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`fs-tag-chip font-mono ${tagFilter === tag ? 'is-active' : ''}`}
                  onClick={() => setTagFilter((cur) => (cur === tag ? '' : tag))}
                  aria-pressed={tagFilter === tag}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          <div className="fs-notes-items">
            {filteredNotes.length === 0 ? (
              <p className="fs-empty-compact">No matching notes.</p>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                const excerpt = note.content
                  .replace(/(^|\n)\s*[-*]\s+/g, ' ')
                  .replace(/[#*`]/g, '')
                  .trim()
                  .slice(0, 52);
                return (
                  <button
                    key={note.id}
                    type="button"
                    className={`fs-note-list-item ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSelectedId(note.id);
                      setConfirmDelete(false);
                    }}
                    aria-current={isSelected ? 'true' : undefined}
                  >
                    <div className="fs-note-list-item__top">
                      <span className="fs-note-list-item__title">{note.title || 'Untitled Note'}</span>
                      {note.pinned && <Pin size={11} className="fs-pin-active" aria-label="Pinned" />}
                    </div>
                    <p className="fs-note-list-item__excerpt">{excerpt || 'Empty note...'}</p>
                    <div className="fs-note-list-item__meta font-mono">
                      <span>{note.updatedLabel}</span>
                      {note.links.length > 0 && <span>· {note.links.length} linked</span>}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Note Editor / Preview */}
        <section className="fs-card fs-notes-editor-panel" aria-label="Note workspace">
          {!activeNote ? (
            <div className="fs-empty-compact">
              <span>No note selected.</span>
              <button type="button" className="fs-white-btn" onClick={handleCreateNote}>
                <Plus size={13} aria-hidden="true" /> New Note
              </button>
            </div>
          ) : (
            <>
              <div className="fs-note-toolbar">
                <span className="fs-note-status font-mono">
                  {activeNote.updatedLabel} · {derived.getNoteWordCount(activeNote)} words ·{' '}
                  <span className="fs-saved-dot">
                    <Check size={11} aria-hidden="true" /> Saved
                  </span>
                </span>

                <div className="fs-note-toolbar__actions">
                  <div className="fs-mode-toggle" role="group" aria-label="Note view mode">
                    <button
                      type="button"
                      className={`fs-mode-btn ${editorMode === 'write' ? 'is-active' : ''}`}
                      onClick={() => setEditorMode('write')}
                      aria-pressed={editorMode === 'write'}
                    >
                      <Edit3 size={11} aria-hidden="true" /> Write
                    </button>
                    <button
                      type="button"
                      className={`fs-mode-btn ${editorMode === 'preview' ? 'is-active' : ''}`}
                      onClick={() => setEditorMode('preview')}
                      aria-pressed={editorMode === 'preview'}
                    >
                      <Eye size={11} aria-hidden="true" /> Preview
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`fs-mini-btn ${activeNote.pinned ? 'is-active' : ''}`}
                    onClick={() => toggleNotePin(activeNote.id)}
                    aria-pressed={activeNote.pinned}
                    aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                  >
                    <Pin size={12} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="fs-mini-btn fs-mini-btn--danger"
                    onClick={() => setConfirmDelete((v) => !v)}
                    aria-label={`Delete "${activeNote.title}"`}
                  >
                    <Trash2 size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {confirmDelete && (
                <div className="fs-confirm-bar" role="alertdialog" aria-label="Confirm deleting note">
                  <span>
                    Delete <strong>{activeNote.title || 'Untitled Note'}</strong>? Linked items stay intact.
                  </span>
                  <div className="fs-confirm-bar__actions">
                    <button
                      type="button"
                      className="fs-mini-btn"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="fs-mini-btn fs-mini-btn--danger-solid"
                      onClick={() => {
                        deleteNote(activeNote.id);
                        setConfirmDelete(false);
                      }}
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              )}

              {editorMode === 'write' ? (
                <input
                  type="text"
                  className="fs-note-title-input font-serif"
                  aria-label="Note title"
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  placeholder="Note title..."
                />
              ) : (
                <h3 className="fs-note-title-display font-serif">
                  {activeNote.title || 'Untitled Note'}
                </h3>
              )}

              {/* Tags row */}
              <div className="fs-note-tags-row">
                <Tag size={12} className="fs-muted-icon" aria-hidden="true" />
                {activeNote.tags.map((tag) => (
                  <span key={tag} className="fs-tag-pill font-mono">
                    #{tag}
                    <button
                      type="button"
                      className="fs-tag-remove"
                      onClick={() => removeNoteTag(activeNote.id, tag)}
                      aria-label={`Remove tag ${tag}`}
                    >
                      <X size={10} aria-hidden="true" />
                    </button>
                  </span>
                ))}
                <form className="fs-tag-add-form" onSubmit={handleAddTagSubmit}>
                  <input
                    type="text"
                    className="fs-tag-input font-mono"
                    placeholder="Add tag..."
                    aria-label="Add note tag"
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                  />
                </form>
              </div>

              {/* Body */}
              {editorMode === 'write' ? (
                <textarea
                  className="fs-note-textarea font-mono"
                  aria-label="Note Markdown content"
                  rows={8}
                  value={activeNote.content}
                  onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                  placeholder="Write Markdown notes..."
                />
              ) : (
                <div className="fs-note-preview">{renderMarkdownPreview(activeNote.content)}</div>
              )}

              {/* Connected Tasks & Habits */}
              <div className="fs-note-links-section">
                <div className="fs-note-links-header">
                  <span className="fs-section-kicker font-mono">
                    <Link2 size={11} aria-hidden="true" /> CONNECTED TASKS &amp; HABITS (
                    {resolvedLinks.length})
                  </span>
                  <button
                    type="button"
                    className="fs-mini-btn"
                    onClick={() => setLinkPickerOpen((v) => !v)}
                    aria-expanded={linkPickerOpen}
                  >
                    <Plus size={11} aria-hidden="true" /> Link
                  </button>
                </div>

                {linkPickerOpen && (
                  <div className="fs-link-picker">
                    {linkCandidates.length === 0 ? (
                      <span className="fs-muted-tag">All demo tasks and habits are already linked.</span>
                    ) : (
                      linkCandidates.map((cand) => (
                        <button
                          key={`${cand.type}:${cand.id}`}
                          type="button"
                          className="fs-chip"
                          onClick={() => {
                            addNoteLink(activeNote.id, cand.type, cand.id);
                            setLinkPickerOpen(false);
                          }}
                        >
                          + {cand.label}
                        </button>
                      ))
                    )}
                  </div>
                )}

                <div className="fs-note-links-list">
                  {resolvedLinks.length === 0 ? (
                    <span className="fs-muted-tag">No connected items. Use + Link above to connect a task or habit.</span>
                  ) : (
                    resolvedLinks.map((item) => (
                      <div key={`${item.type}:${item.id}`} className="fs-linked-row">
                        <button
                          type="button"
                          className="fs-linked-row__jump"
                          onClick={() => onNavigate(item.targetScreen)}
                        >
                          <span className="fs-linked-row__title">{item.title}</span>
                          <span className="fs-linked-row__meta font-mono">{item.meta}</span>
                        </button>
                        <span className="fs-pill font-mono">{item.badge}</span>
                        <button
                          type="button"
                          className="fs-icon-btn"
                          onClick={() => removeNoteLink(activeNote.id, item.type, item.id)}
                          aria-label={`Unlink ${item.title}`}
                        >
                          <X size={12} aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
