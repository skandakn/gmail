import React from 'react';
import { GMAIL_THEMES } from '../data/themes';
import { IconClose } from './Icons';

export default function QuickSettings({
  open,
  onClose,
  density,
  onChangeDensity,
  themeId,
  onChangeTheme,
  onOpenAllThemes,
  inboxType,
  onChangeInboxType,
  readingPane,
  onChangeReadingPane,
}) {
  if (!open) return null;

  return (
    <aside className="quick-settings-drawer" aria-label="Quick settings">
      <div className="quick-settings-header">
        <span style={{ fontSize: '16px', fontWeight: 500 }}>Quick settings</span>
        <button type="button" className="icon-btn icon-btn-sm" onClick={onClose} title="Close">
          <IconClose size={18} />
        </button>
      </div>

      <div className="quick-settings-body">
        {/* Density */}
        <section>
          <div className="qs-section-title">Density</div>
          {[
            { id: 'default', label: 'Default', hint: 'Attachment chips' },
            { id: 'comfortable', label: 'Comfortable', hint: 'Balanced' },
            { id: 'compact', label: 'Compact', hint: 'More rows' },
          ].map((opt) => (
            <label key={opt.id} className="qs-radio-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="radio"
                  name="density"
                  checked={density === opt.id}
                  onChange={() => onChangeDensity(opt.id)}
                />
                <span>{opt.label}</span>
              </span>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{opt.hint}</span>
            </label>
          ))}
        </section>

        {/* Theme */}
        <section style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <span className="qs-section-title" style={{ marginBottom: 0 }}>
              Theme
            </span>
            <button
              type="button"
              style={{ color: 'var(--accent-blue)', fontSize: '12.5px', fontWeight: 500 }}
              onClick={onOpenAllThemes}
            >
              View all
            </button>
          </div>

          <div className="theme-thumb-grid">
            {GMAIL_THEMES.slice(0, 6).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-thumb ${themeId === t.id ? 'active' : ''}`}
                title={t.name}
                style={{ background: t.previewBg }}
                onClick={() => onChangeTheme(t.id)}
              >
                <div
                  style={{
                    width: '68%',
                    height: '62%',
                    borderRadius: '4px',
                    background: t.previewCard,
                    borderTop: `6px solid ${t.previewAccent}`,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  }}
                />
              </button>
            ))}
          </div>
        </section>

        {/* Inbox Type */}
        <section style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
          <div className="qs-section-title">Inbox type</div>
          {[
            { id: 'default', label: 'Default (Tabs)' },
            { id: 'important-first', label: 'Important first' },
            { id: 'unread-first', label: 'Unread first' },
            { id: 'starred-first', label: 'Starred first' },
            { id: 'priority', label: 'Priority Inbox' },
          ].map((opt) => (
            <label key={opt.id} className="qs-radio-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="radio"
                  name="inboxType"
                  checked={inboxType === opt.id}
                  onChange={() => onChangeInboxType(opt.id)}
                />
                <span>{opt.label}</span>
              </span>
            </label>
          ))}
        </section>

        {/* Reading Pane */}
        <section style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
          <div className="qs-section-title">Reading pane</div>
          {[
            { id: 'none', label: 'No split' },
            { id: 'right', label: 'Right of inbox' },
            { id: 'below', label: 'Below inbox' },
          ].map((opt) => (
            <label key={opt.id} className="qs-radio-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="radio"
                  name="readingPane"
                  checked={readingPane === opt.id}
                  onChange={() => onChangeReadingPane(opt.id)}
                />
                <span>{opt.label}</span>
              </span>
            </label>
          ))}
        </section>
      </div>
    </aside>
  );
}
