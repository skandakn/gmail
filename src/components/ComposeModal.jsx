import React, { useEffect, useRef, useState } from 'react';
import { CONTACTS } from '../data/mockEmails';
import { sanitizeHtml } from '../utils/emailHelpers';
import {
  IconAttach,
  IconChevronDown,
  IconClose,
  IconExpand,
  IconMinimize,
  IconTrash,
} from './Icons';

const EMOJIS = ['👍', '🎉', '😊', '🙏', '🔥', '✅', '🚀', '💡', '📅', '❤️'];

function ComposeWindow({
  draft,
  onUpdateDraft,
  onSend,
  onDiscard,
  onCloseMinimizeSave,
}) {
  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [showCc, setShowCc] = useState(Boolean(draft.cc?.length));
  const [showFormatting, setShowFormatting] = useState(true);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [autocompleteFocus, setAutocompleteFocus] = useState(false);

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const initialBodyRef = useRef(draft.bodyHtml || '');

  useEffect(() => {
    if (editorRef.current && initialBodyRef.current) {
      editorRef.current.innerHTML = initialBodyRef.current;
    }
  }, []);

  const matchingContacts = CONTACTS.filter((c) => {
    const q = toInput.trim().toLowerCase();
    if (!q) return false;
    return (
      (c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)) &&
      !draft.to.includes(c.email)
    );
  });

  const addRecipient = (field, rawEmail) => {
    const clean = rawEmail.trim().replace(/,$/, '');
    if (!clean) return;
    const current = draft[field] || [];
    if (!current.includes(clean)) {
      onUpdateDraft(draft.id, { [field]: [...current, clean] });
    }
    if (field === 'to') setToInput('');
    else setCcInput('');
  };

  const removeRecipient = (field, email) => {
    onUpdateDraft(draft.id, {
      [field]: (draft[field] || []).filter((e) => e !== email),
    });
  };

  const execFmt = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    onUpdateDraft(draft.id, {
      bodyHtml: sanitizeHtml(editorRef.current?.innerHTML || ''),
    });
  };

  const handleFileAttach = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const nextAttachments = files.map((file, i) => ({
      id: `local-att-${Date.now()}-${i}`,
      name: file.name,
      size: file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`,
      type: file.type.includes('image') ? 'image' : 'file',
      previewText: `Attached local file: ${file.name} (${file.type || 'document'})`,
    }));
    onUpdateDraft(draft.id, {
      attachments: [...(draft.attachments || []), ...nextAttachments],
    });
    e.target.value = '';
  };

  const handleSendClick = (scheduledTime = null) => {
    const pendingTo = toInput.trim();
    const recipients = pendingTo ? [...draft.to, pendingTo] : draft.to;
    if (recipients.length === 0) {
      alert('Please specify at least one recipient.');
      return;
    }
    const bodyHtml = sanitizeHtml(editorRef.current?.innerHTML || draft.bodyHtml || '');
    onSend({
      ...draft,
      to: recipients,
      bodyHtml,
      scheduledTime,
    });
  };

  const headerTitle = draft.subject?.trim() || 'New Message';

  return (
    <div
      className={`compose-window ${draft.minimized ? 'minimized' : ''} ${
        draft.expanded ? 'expanded' : ''
      }`}
    >
      <div
        className="compose-header"
        onClick={() => {
          if (draft.minimized) onUpdateDraft(draft.id, { minimized: false });
        }}
      >
        <span
          style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            paddingRight: '10px',
          }}
        >
          {headerTitle}
        </span>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '2px' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="icon-btn icon-btn-xs"
            title={draft.minimized ? 'Restore' : 'Minimize'}
            onClick={() =>
              onUpdateDraft(draft.id, {
                minimized: !draft.minimized,
                expanded: false,
              })
            }
          >
            <IconMinimize size={16} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-xs"
            title={draft.expanded ? 'Exit full screen' : 'Full screen'}
            onClick={() =>
              onUpdateDraft(draft.id, {
                expanded: !draft.expanded,
                minimized: false,
              })
            }
          >
            <IconExpand size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-xs"
            title="Save & close"
            onClick={() => onCloseMinimizeSave(draft)}
          >
            <IconClose size={16} />
          </button>
        </div>
      </div>

      {!draft.minimized && (
        <>
          {/* To field */}
          <div className="compose-field-row">
            <span style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>To</span>
            {draft.to.map((email) => (
              <span key={email} className="recipient-chip">
                {email}
                <button
                  type="button"
                  onClick={() => removeRecipient('to', email)}
                  style={{ display: 'inline-flex' }}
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
              onFocus={() => setAutocompleteFocus(true)}
              onBlur={() => {
                setTimeout(() => setAutocompleteFocus(false), 150);
                if (toInput.trim()) addRecipient('to', toInput);
              }}
              onChange={(e) => setToInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addRecipient('to', toInput);
                } else if (e.key === 'Backspace' && !toInput && draft.to.length) {
                  removeRecipient('to', draft.to[draft.to.length - 1]);
                }
              }}
            />
            {!showCc && (
              <button
                type="button"
                style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}
                onClick={() => setShowCc(true)}
              >
                Cc
              </button>
            )}

            {autocompleteFocus && matchingContacts.length > 0 && (
              <div
                className="popover-menu"
                style={{ top: '100%', left: '16px', right: '16px', maxHeight: '180px', overflowY: 'auto' }}
              >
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
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          background: c.avatarBg,
                          color: '#fff',
                          fontSize: '11px',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {c.name[0]}
                      </span>
                      <span>
                        <strong>{c.name}</strong>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                          &lt;{c.email}&gt;
                        </span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cc field */}
          {showCc && (
            <div className="compose-field-row">
              <span style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>Cc</span>
              {(draft.cc || []).map((email) => (
                <span key={email} className="recipient-chip">
                  {email}
                  <button
                    type="button"
                    onClick={() => removeRecipient('cc', email)}
                    style={{ display: 'inline-flex' }}
                  >
                    <IconClose size={13} />
                  </button>
                </span>
              ))}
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

          {/* Subject field */}
          <div className="compose-field-row">
            <input
              type="text"
              className="compose-field-input"
              placeholder="Subject"
              value={draft.subject}
              onChange={(e) => onUpdateDraft(draft.id, { subject: e.target.value })}
            />
          </div>

          {/* Rich Editor */}
          <div
            ref={editorRef}
            className="compose-editor"
            contentEditable
            suppressContentEditableWarning
            onInput={() =>
              onUpdateDraft(draft.id, {
                bodyHtml: sanitizeHtml(editorRef.current?.innerHTML || ''),
              })
            }
          />

          {/* Attached Files Strip */}
          {draft.attachments && draft.attachments.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                padding: '6px 14px',
              }}
            >
              {draft.attachments.map((att) => (
                <span key={att.id} className="attachment-pill">
                  <IconAttach size={13} />
                  <span className="attachment-pill-name">
                    {att.name} ({att.size})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft(draft.id, {
                        attachments: draft.attachments.filter((a) => a.id !== att.id),
                      })
                    }
                    style={{ display: 'inline-flex' }}
                  >
                    <IconClose size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Formatting Toolbar */}
          {showFormatting && (
            <div className="compose-format-bar">
              <button
                type="button"
                className="format-btn"
                title="Undo"
                onClick={() => execFmt('undo')}
              >
                ↶
              </button>
              <button
                type="button"
                className="format-btn"
                title="Redo"
                onClick={() => execFmt('redo')}
              >
                ↷
              </button>
              <button
                type="button"
                className="format-btn"
                title="Bold"
                onClick={() => execFmt('bold')}
              >
                <strong>B</strong>
              </button>
              <button
                type="button"
                className="format-btn"
                title="Italic"
                onClick={() => execFmt('italic')}
              >
                <em>I</em>
              </button>
              <button
                type="button"
                className="format-btn"
                title="Underline"
                onClick={() => execFmt('underline')}
              >
                <u>U</u>
              </button>
              <button
                type="button"
                className="format-btn"
                title="Bulleted list"
                onClick={() => execFmt('insertUnorderedList')}
              >
                •≡
              </button>
              <button
                type="button"
                className="format-btn"
                title="Numbered list"
                onClick={() => execFmt('insertOrderedList')}
              >
                1.
              </button>
              <button
                type="button"
                className="format-btn"
                title="Remove formatting"
                onClick={() => execFmt('removeFormat')}
              >
                T̸
              </button>
            </div>
          )}

          {/* Compose Footer */}
          <div className="compose-footer" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div className="send-split-btn">
                <button
                  type="button"
                  className="send-split-main"
                  onClick={() => handleSendClick(null)}
                >
                  Send
                </button>
                <button
                  type="button"
                  className="send-split-arrow"
                  title="More send options"
                  onClick={() => setScheduleOpen((s) => !s)}
                >
                  <IconChevronDown size={15} />
                </button>
              </div>

              {scheduleOpen && (
                <div
                  className="popover-menu"
                  style={{ bottom: '48px', left: '12px', width: '230px' }}
                >
                  <div style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Schedule send
                  </div>
                  {[
                    'Tomorrow, 8:00 AM',
                    'Tomorrow, 1:00 PM',
                    'Monday, 8:00 AM',
                  ].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className="popover-item"
                      onClick={() => {
                        setScheduleOpen(false);
                        handleSendClick(slot);
                      }}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title="Formatting options"
                onClick={() => setShowFormatting((f) => !f)}
              >
                <span style={{ fontWeight: 600, textDecoration: 'underline' }}>A</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileAttach}
              />
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title="Attach files"
                onClick={() => fileInputRef.current?.click()}
              >
                <IconAttach size={18} />
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  title="Insert emoji"
                  onClick={() => setEmojiOpen((e) => !e)}
                >
                  ☺
                </button>
                {emojiOpen && (
                  <div
                    className="popover-menu"
                    style={{
                      bottom: '40px',
                      left: 0,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, 1fr)',
                      padding: '8px',
                      minWidth: '175px',
                      gap: '4px',
                    }}
                  >
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        style={{
                          padding: '6px',
                          borderRadius: '6px',
                          fontSize: '16px',
                        }}
                        onClick={() => {
                          execFmt('insertText', emoji);
                          setEmojiOpen(false);
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              className="icon-btn icon-btn-sm"
              title="Discard draft"
              onClick={() => onDiscard(draft.id)}
            >
              <IconTrash size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function ComposeDock({
  drafts,
  onUpdateDraft,
  onSendDraft,
  onDiscardDraft,
  onCloseMinimizeSave,
}) {
  if (!drafts || drafts.length === 0) return null;
  return (
    <div className="compose-dock">
      {drafts.map((draft) => (
        <ComposeWindow
          key={draft.id}
          draft={draft}
          onUpdateDraft={onUpdateDraft}
          onSend={onSendDraft}
          onDiscard={onDiscardDraft}
          onCloseMinimizeSave={onCloseMinimizeSave}
        />
      ))}
    </div>
  );
}
