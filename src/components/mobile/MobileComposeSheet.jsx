import React, { useEffect, useRef, useState } from 'react';
import { CONTACTS } from '../../data/mockEmails';
import { sanitizeHtml } from '../../utils/emailHelpers';
import {
  IconArrowBack,
  IconAttach,
  IconChevronDown,
  IconClose,
  IconMoreVert,
  IconSend,
} from '../Icons';

export default function MobileComposeSheet({
  draft,
  currentAccount,
  onUpdateDraft,
  onSendDraft,
  onDiscardDraft,
  onCloseSave,
}) {
  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [showCc, setShowCc] = useState(Boolean(draft?.cc?.length));
  const [showFormatting, setShowFormatting] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [autocompleteOpen, setAutocompleteOpen] = useState(false);

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const initialBodyRef = useRef(draft?.bodyHtml || '');

  useEffect(() => {
    if (editorRef.current && initialBodyRef.current) {
      editorRef.current.innerHTML = initialBodyRef.current;
    }
  }, []);

  if (!draft) return null;

  const matchingContacts = CONTACTS.filter((c) => {
    const q = toInput.trim().toLowerCase();
    if (!q) return false;
    return (
      (c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)) &&
      !draft.to.includes(c.email)
    );
  });

  const addRecipient = (field, raw) => {
    const clean = raw.trim().replace(/,$/, '');
    if (!clean) return;
    const cur = draft[field] || [];
    if (!cur.includes(clean)) {
      onUpdateDraft(draft.id, { [field]: [...cur, clean] });
    }
    if (field === 'to') setToInput('');
    else setCcInput('');
  };

  const execFmt = (cmd) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, null);
    onUpdateDraft(draft.id, {
      bodyHtml: sanitizeHtml(editorRef.current?.innerHTML || ''),
    });
  };

  const handleFileAttach = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const added = files.map((file, i) => ({
      id: `m-att-${Date.now()}-${i}`,
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      type: file.type.includes('image') ? 'image' : 'file',
      previewText: `Attached file: ${file.name}`,
    }));
    onUpdateDraft(draft.id, {
      attachments: [...(draft.attachments || []), ...added],
    });
    e.target.value = '';
  };

  const handleSend = (scheduledTime = null) => {
    const pending = toInput.trim();
    const recipients = pending ? [...draft.to, pending] : draft.to;
    if (recipients.length === 0) {
      alert('Add at least one recipient.');
      return;
    }
    const bodyHtml = sanitizeHtml(editorRef.current?.innerHTML || draft.bodyHtml || '');
    onSendDraft({
      ...draft,
      to: recipients,
      bodyHtml,
      scheduledTime,
    });
  };

  return (
    <div className="m-fullscreen-sheet" role="dialog" aria-label="Compose email">
      <div className="m-topbar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Save and close"
          onClick={() => onCloseSave(draft)}
        >
          <IconArrowBack size={21} />
        </button>
        <span className="m-topbar-title">Compose</span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginLeft: 'auto', position: 'relative' }}>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileAttach}
          />
          <button
            type="button"
            className="icon-btn"
            title="Attach file"
            onClick={() => fileInputRef.current?.click()}
          >
            <IconAttach size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Formatting"
            onClick={() => setShowFormatting((f) => !f)}
          >
            <span style={{ fontWeight: 600, fontSize: '16px', textDecoration: 'underline' }}>A</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Send"
            style={{ color: 'var(--accent-blue)' }}
            onClick={() => handleSend(null)}
          >
            <IconSend size={21} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="More options"
            onClick={() => setMoreOpen((m) => !m)}
          >
            <IconMoreVert size={20} />
          </button>

          {moreOpen && (
            <div className="popover-menu" style={{ top: '44px', right: '4px', width: '210px' }}>
              <button
                type="button"
                className="popover-item"
                onClick={() => {
                  setMoreOpen(false);
                  handleSend('Tomorrow, 8:00 AM');
                }}
              >
                Schedule send (Tomorrow)
              </button>
              <button
                type="button"
                className="popover-item"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  setMoreOpen(false);
                  onDiscardDraft(draft.id);
                }}
              >
                Discard
              </button>
            </div>
          )}
        </div>
      </div>

      {/* From */}
      <div className="m-compose-row">
        <span className="m-compose-label">From</span>
        <span style={{ fontSize: '14.5px', color: 'var(--text-primary)' }}>{currentAccount.email}</span>
      </div>

      {/* To */}
      <div className="m-compose-row" style={{ position: 'relative' }}>
        <span className="m-compose-label">To</span>
        <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          {draft.to.map((email) => (
            <span key={email} className="recipient-chip">
              {email}
              <button
                type="button"
                onClick={() =>
                  onUpdateDraft(draft.id, { to: draft.to.filter((e) => e !== email) })
                }
              >
                <IconClose size={13} />
              </button>
            </span>
          ))}
          <input
            type="text"
            className="compose-field-input"
            placeholder={draft.to.length ? '' : 'Recipients'}
            value={toInput}
            onFocus={() => setAutocompleteOpen(true)}
            onBlur={() => {
              setTimeout(() => setAutocompleteOpen(false), 150);
              if (toInput.trim()) addRecipient('to', toInput);
            }}
            onChange={(e) => setToInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addRecipient('to', toInput);
              }
            }}
          />
        </div>
        <button
          type="button"
          className="icon-btn icon-btn-xs"
          onClick={() => setShowCc((c) => !c)}
          title="Add Cc"
        >
          <IconChevronDown size={18} />
        </button>

        {autocompleteOpen && matchingContacts.length > 0 && (
          <div className="popover-menu" style={{ top: '100%', left: '16px', right: '16px' }}>
            {matchingContacts.map((c) => (
              <button
                key={c.email}
                type="button"
                className="popover-item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addRecipient('to', c.email);
                }}
              >
                <span>
                  <strong>{c.name}</strong>{' '}
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.email}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cc */}
      {showCc && (
        <div className="m-compose-row">
          <span className="m-compose-label">Cc</span>
          <input
            type="text"
            className="compose-field-input"
            value={ccInput}
            onBlur={() => {
              if (ccInput.trim()) addRecipient('cc', ccInput);
            }}
            onChange={(e) => setCcInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addRecipient('cc', ccInput);
              }
            }}
          />
        </div>
      )}

      {/* Subject */}
      <div className="m-compose-row">
        <input
          type="text"
          className="compose-field-input"
          placeholder="Subject"
          value={draft.subject}
          onChange={(e) => onUpdateDraft(draft.id, { subject: e.target.value })}
        />
      </div>

      {/* Formatting Bar */}
      {showFormatting && (
        <div className="compose-format-bar" style={{ marginTop: '8px' }}>
          <button type="button" className="format-btn" onClick={() => execFmt('bold')}><strong>B</strong></button>
          <button type="button" className="format-btn" onClick={() => execFmt('italic')}><em>I</em></button>
          <button type="button" className="format-btn" onClick={() => execFmt('underline')}><u>U</u></button>
          <button type="button" className="format-btn" onClick={() => execFmt('insertUnorderedList')}>•≡</button>
          <button type="button" className="format-btn" onClick={() => execFmt('removeFormat')}>T̸</button>
        </div>
      )}

      {/* Attachments */}
      {draft.attachments?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '8px 16px' }}>
          {draft.attachments.map((att) => (
            <span key={att.id} className="attachment-pill">
              <IconAttach size={13} />
              <span className="attachment-pill-name">{att.name}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateDraft(draft.id, {
                    attachments: draft.attachments.filter((a) => a.id !== att.id),
                  })
                }
              >
                <IconClose size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Body Editor */}
      <div
        ref={editorRef}
        className="m-compose-editor"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Compose email"
        onInput={() =>
          onUpdateDraft(draft.id, {
            bodyHtml: sanitizeHtml(editorRef.current?.innerHTML || ''),
          })
        }
      />
    </div>
  );
}
