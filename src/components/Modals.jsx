import React, { useState } from 'react';
import { LABEL_COLOR_PRESETS } from '../data/mockEmails';
import { GMAIL_THEMES } from '../data/themes';
import { IconAttach, IconClose } from './Icons';

export function ThemePickerModal({ open, currentThemeId, onSelectTheme, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '660px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 500 }}>Pick your theme</h2>
          <button type="button" className="icon-btn icon-btn-sm" onClick={onClose}>
            <IconClose size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '14px',
            }}
          >
            {GMAIL_THEMES.map((t) => {
              const active = currentThemeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTheme(t.id)}
                  style={{
                    borderRadius: '12px',
                    border: active
                      ? '2px solid var(--accent-blue)'
                      : '1px solid var(--border-subtle)',
                    overflow: 'hidden',
                    textAlign: 'left',
                    background: 'var(--bg-surface-secondary)',
                  }}
                >
                  <div
                    style={{
                      height: '92px',
                      background: t.previewBg,
                      padding: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '6px',
                        background: t.previewCard,
                        borderTop: `10px solid ${t.previewAccent}`,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                      }}
                    />
                  </div>
                  <div style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{t.name}</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        {t.category}
                      </div>
                    </div>
                    {active && (
                      <span style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>✓</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function LabelModal({ open, editingLabel, onSave, onClose }) {
  const [name, setName] = useState(() => editingLabel?.name || '');
  const [presetIdx, setPresetIdx] = useState(() => {
    if (!editingLabel) return 0;
    const idx = LABEL_COLOR_PRESETS.findIndex((p) => p.color === editingLabel.color);
    return idx >= 0 ? idx : 0;
  });

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const preset = LABEL_COLOR_PRESETS[presetIdx] || LABEL_COLOR_PRESETS[0];
    onSave({
      id: editingLabel?.id,
      name: name.trim(),
      color: preset.color,
      bg: preset.bg,
      text: preset.text,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-card" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 500 }}>
            {editingLabel ? 'Edit label' : 'New label'}
          </h2>
          <button type="button" className="icon-btn icon-btn-sm" onClick={onClose}>
            <IconClose size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px' }}>
            <span>Please enter a new label name:</span>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Reading List"
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </label>

          <div>
            <div style={{ fontSize: '13.5px', marginBottom: '10px' }}>Label color:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {LABEL_COLOR_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  title={preset.label}
                  onClick={() => setPresetIdx(idx)}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: preset.color,
                    border: idx === presetIdx ? '3px solid var(--text-primary)' : '2px solid transparent',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-text" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingLabel ? 'Save' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AttachmentModal({ attachment, onClose }) {
  if (!attachment) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <IconAttach size={18} />
            <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {attachment.name}
            </span>
          </div>
          <button type="button" className="icon-btn icon-btn-sm" onClick={onClose}>
            <IconClose size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              padding: '20px',
              borderRadius: '12px',
              background: 'var(--bg-surface-secondary)',
              border: '1px solid var(--border-subtle)',
              lineHeight: 1.6,
            }}
          >
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
              Type: {attachment.type.toUpperCase()} · Size: {attachment.size}
            </div>
            <div style={{ fontSize: '14px' }}>{attachment.previewText}</div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function ShortcutsModal({ open, onClose }) {
  if (!open) return null;

  const shortcuts = [
    { key: 'c', desc: 'Compose a new message' },
    { key: '/', desc: 'Focus search mail bar' },
    { key: 'j / ↓', desc: 'Move focus to older conversation' },
    { key: 'k / ↑', desc: 'Move focus to newer conversation' },
    { key: 'Enter', desc: 'Open focused conversation' },
    { key: 's', desc: 'Star / unstar focused conversation' },
    { key: 'e', desc: 'Archive opened or focused conversation' },
    { key: '#', desc: 'Move opened or focused conversation to Trash' },
    { key: 'Esc', desc: 'Return to list / close active modal' },
    { key: '?', desc: 'Open this keyboard shortcuts guide' },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 500 }}>
            Keyboard shortcuts &amp; guide
          </h2>
          <button type="button" className="icon-btn icon-btn-sm" onClick={onClose}>
            <IconClose size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'grid', gap: '10px' }}>
            {shortcuts.map((item) => (
              <div
                key={item.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  borderBottom: '1px solid var(--border-subtle)',
                  fontSize: '13.5px',
                }}
              >
                <span>{item.desc}</span>
                <kbd
                  style={{
                    padding: '3px 9px',
                    borderRadius: '6px',
                    background: 'var(--chip-bg)',
                    border: '1px solid var(--chip-border)',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  {item.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
