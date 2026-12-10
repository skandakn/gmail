import React, { useRef, useState } from 'react';
import { sanitizeHtml } from '../utils/emailHelpers';
import {
  IconArchive,
  IconArrowBack,
  IconAttach,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconClose,
  IconForward,
  IconImportant,
  IconLabel,
  IconMarkUnread,
  IconPrint,
  IconReply,
  IconSpam,
  IconStar,
  IconTaskAdd,
  IconTrash,
} from './Icons';

export default function ThreadView({
  thread,
  threadIndex,
  totalThreads,
  isSplitPane,
  onBack,
  onNavigateThread,
  onToggleStar,
  onToggleImportant,
  onArchive,
  onDelete,
  onMarkUnread,
  onMarkSpam,
  onRestore,
  onSnooze,
  onToggleLabel,
  onAddTaskFromEmail,
  onSendReply,
  onPreviewAttachment,
  labels,
  labelsMap,
  currentAccount,
}) {
  const [expandedMsgIds, setExpandedMsgIds] = useState(() => {
    const lastId = thread?.messages?.[thread.messages.length - 1]?.id;
    return lastId ? new Set([lastId]) : new Set();
  });
  const [detailsOpenMsgId, setDetailsOpenMsgId] = useState(null);
  const [labelMenuOpen, setLabelMenuOpen] = useState(false);
  const [snoozeOpen, setSnoozeOpen] = useState(false);
  const [replyMode, setReplyMode] = useState(null); // null | 'reply' | 'forward'
  const [forwardTo, setForwardTo] = useState('');
  const replyEditorRef = useRef(null);

  if (!thread) {
    return (
      <div className="reading-pane-empty">
        <div style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)' }}>
          No conversation selected
        </div>
        <div style={{ fontSize: '13.5px' }}>
          Select an email from the list to read it in this pane.
        </div>
      </div>
    );
  }

  const toggleMessageExpand = (msgId) => {
    setExpandedMsgIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  const openInlineComposer = (mode, prefillText = '') => {
    setReplyMode(mode);
    setTimeout(() => {
      if (replyEditorRef.current) {
        if (mode === 'forward') {
          const last = thread.messages[thread.messages.length - 1];
          replyEditorRef.current.innerHTML = `<p><br/></p><div style="color:#5f6368;border-left:2px solid #dadce0;padding-left:10px;"><strong>---------- Forwarded message ----------</strong><br/>From: ${last.fromName} &lt;${last.fromEmail}&gt;<br/>Date: ${last.timestamp}<br/>Subject: ${thread.subject}<br/><br/>${sanitizeHtml(last.bodyHtml)}</div>`;
        } else if (prefillText) {
          replyEditorRef.current.textContent = prefillText;
        } else {
          replyEditorRef.current.innerHTML = '';
        }
        replyEditorRef.current.focus();
      }
    }, 20);
  };

  const handleSendInline = () => {
    const html = sanitizeHtml(replyEditorRef.current?.innerHTML || '');
    const text = (replyEditorRef.current?.innerText || '').trim();
    if (!text) return;
    onSendReply({
      threadId: thread.id,
      mode: replyMode,
      to: replyMode === 'forward' ? forwardTo : undefined,
      bodyHtml: html || `<p>${text}</p>`,
    });
    setReplyMode(null);
    setForwardTo('');
  };

  const latestMsg = thread.messages[thread.messages.length - 1];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Thread Toolbar */}
      <div className="mail-toolbar">
        <div className="toolbar-left" style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title={isSplitPane ? 'Close reading pane selection' : 'Back to list (Esc)'}
            onClick={onBack}
          >
            <IconArrowBack size={19} />
          </button>

          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title="Archive (e)"
            onClick={() => onArchive([thread.id])}
          >
            <IconArchive size={18} />
          </button>

          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title={thread.folder === 'spam' ? 'Not spam' : 'Report spam'}
            onClick={() =>
              thread.folder === 'spam' ? onRestore([thread.id]) : onMarkSpam([thread.id])
            }
          >
            <IconSpam size={18} />
          </button>

          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title="Delete (#)"
            onClick={() => onDelete([thread.id])}
          >
            <IconTrash size={18} />
          </button>

          <span className="toolbar-divider" />

          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title="Mark as unread"
            onClick={() => {
              onMarkUnread(thread.id);
              onBack();
            }}
          >
            <IconMarkUnread size={18} />
          </button>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              title="Snooze"
              onClick={() => {
                setSnoozeOpen((s) => !s);
                setLabelMenuOpen(false);
              }}
            >
              <IconClock size={18} />
            </button>
            {snoozeOpen && (
              <div className="popover-menu" style={{ top: '38px', left: 0, width: '220px' }}>
                {['Later today, 6:00 PM', 'Tomorrow, 8:00 AM', 'Next week, Mon 8:00 AM'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="popover-item"
                      onClick={() => {
                        onSnooze([thread.id], preset);
                        setSnoozeOpen(false);
                      }}
                    >
                      {preset}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title="Add to Tasks"
            onClick={() => onAddTaskFromEmail(thread)}
          >
            <IconTaskAdd size={18} />
          </button>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              title="Labels"
              onClick={() => {
                setLabelMenuOpen((l) => !l);
                setSnoozeOpen(false);
              }}
            >
              <IconLabel size={18} />
            </button>
            {labelMenuOpen && (
              <div className="popover-menu" style={{ top: '38px', left: 0, width: '200px' }}>
                <div style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Label as:
                </div>
                {labels.map((lbl) => {
                  const active = (thread.labels || []).includes(lbl.id);
                  return (
                    <button
                      key={lbl.id}
                      type="button"
                      className="popover-item"
                      onClick={() => onToggleLabel([thread.id], lbl.id)}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <span className="label-dot" style={{ background: lbl.color }} />
                        {lbl.name}
                      </span>
                      <span>{active ? '✓' : ''}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="toolbar-right">
          {totalThreads > 0 && (
            <>
              <span className="pagination-label">
                {threadIndex + 1} of {totalThreads}
              </span>
              <button
                type="button"
                className="icon-btn icon-btn-xs"
                disabled={threadIndex <= 0}
                style={{ opacity: threadIndex <= 0 ? 0.35 : 1 }}
                title="Newer conversation"
                onClick={() => onNavigateThread(-1)}
              >
                <IconChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-xs"
                disabled={threadIndex >= totalThreads - 1}
                style={{ opacity: threadIndex >= totalThreads - 1 ? 0.35 : 1 }}
                title="Older conversation"
                onClick={() => onNavigateThread(1)}
              >
                <IconChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Spam / Trash Warning Banner */}
      {thread.folder === 'spam' && (
        <div className="folder-banner">
          <span>Why is this message in spam? It resembles unsolicited promotions.</span>
          <button
            type="button"
            className="banner-action-btn"
            onClick={() => onRestore([thread.id])}
          >
            Report not spam
          </button>
        </div>
      )}
      {thread.folder === 'trash' && (
        <div className="folder-banner">
          <span>This conversation is in Trash.</span>
          <button
            type="button"
            className="banner-action-btn"
            onClick={() => onRestore([thread.id])}
          >
            Move to Inbox
          </button>
        </div>
      )}

      {/* Scrollable Thread Content */}
      <div className="thread-view">
        <div className="thread-header">
          <div className="thread-title-group">
            <h1 className="thread-subject">{thread.subject || '(no subject)'}</h1>

            <button
              type="button"
              className={`icon-btn icon-btn-xs important-btn ${
                thread.important ? 'important' : ''
              }`}
              title={thread.important ? 'Important' : 'Mark as important'}
              onClick={() => onToggleImportant(thread.id)}
            >
              <IconImportant filled={thread.important} size={18} />
            </button>

            {thread.folder === 'inbox' && (
              <span
                className="thread-label-pill"
                style={{ background: 'var(--chip-bg)', color: 'var(--text-secondary)' }}
              >
                Inbox
              </span>
            )}

            {(thread.labels || []).map((lid) => {
              const lbl = labelsMap[lid];
              if (!lbl) return null;
              return (
                <span
                  key={lid}
                  className="thread-label-pill"
                  style={{ background: lbl.bg, color: lbl.text }}
                >
                  {lbl.name}
                  <button
                    type="button"
                    title={`Remove ${lbl.name}`}
                    onClick={() => onToggleLabel([thread.id], lid)}
                    style={{ display: 'inline-flex', marginLeft: '2px' }}
                  >
                    <IconClose size={12} />
                  </button>
                </span>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              title="Print conversation"
              onClick={() => window.print()}
            >
              <IconPrint size={18} />
            </button>
          </div>
        </div>

        {/* Messages inside thread */}
        {thread.messages.map((msg, idx) => {
          const isExpanded = expandedMsgIds.has(msg.id);
          const isLast = idx === thread.messages.length - 1;
          const initials = msg.fromName
            .split(' ')
            .map((p) => p[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();

          if (!isExpanded && !isLast) {
            return (
              <div
                key={msg.id}
                className="thread-message-card"
                style={{ padding: '6px 0' }}
              >
                <div
                  className="thread-message-collapsed"
                  onClick={() => toggleMessageExpand(msg.id)}
                >
                  <div
                    className="msg-avatar"
                    style={{ background: msg.avatarColor || '#1A73E8', width: '34px', height: '34px', fontSize: '13px' }}
                  >
                    {initials}
                  </div>
                  <div style={{ minWidth: '140px', fontWeight: 600, fontSize: '13.5px' }}>
                    {msg.fromName}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      color: 'var(--text-muted)',
                      fontSize: '13px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {msg.bodyHtml.replace(/<[^>]+>/g, ' ')}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', flexShrink: 0 }}>
                    {msg.shortDate}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="thread-message-card">
              <div className="msg-header">
                <div
                  className="msg-header-left"
                  style={{ cursor: !isLast ? 'pointer' : 'default' }}
                  onClick={() => {
                    if (!isLast) toggleMessageExpand(msg.id);
                  }}
                >
                  <div
                    className="msg-avatar"
                    style={{ background: msg.avatarColor || '#1A73E8' }}
                  >
                    {initials}
                  </div>

                  <div>
                    <div className="msg-sender-line">
                      <span className="msg-sender-name">{msg.fromName}</span>
                      <span className="msg-sender-email">&lt;{msg.fromEmail}&gt;</span>
                    </div>

                    <div
                      className="msg-to-line"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>
                        to {msg.to?.includes(currentAccount.email) ? 'me' : msg.to}
                      </span>
                      <button
                        type="button"
                        className="icon-btn icon-btn-xs"
                        style={{ width: '20px', height: '20px' }}
                        title="Show details"
                        onClick={() =>
                          setDetailsOpenMsgId((cur) => (cur === msg.id ? null : msg.id))
                        }
                      >
                        <IconChevronDown size={15} />
                      </button>

                      {detailsOpenMsgId === msg.id && (
                        <div
                          className="popover-menu"
                          style={{
                            top: '24px',
                            left: 0,
                            width: '340px',
                            padding: '14px 16px',
                            fontSize: '12.5px',
                            lineHeight: 1.7,
                            color: 'var(--text-primary)',
                          }}
                        >
                          <div>
                            <strong style={{ color: 'var(--text-muted)' }}>from:</strong>{' '}
                            {msg.fromName} &lt;{msg.fromEmail}&gt;
                          </div>
                          <div>
                            <strong style={{ color: 'var(--text-muted)' }}>to:</strong> {msg.to}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--text-muted)' }}>date:</strong>{' '}
                            {msg.timestamp}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--text-muted)' }}>subject:</strong>{' '}
                            {thread.subject}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--text-muted)' }}>security:</strong>{' '}
                            Standard encryption (TLS)
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="msg-header-right">
                  <span>
                    {msg.timestamp} ({msg.relativeTime})
                  </span>
                  <button
                    type="button"
                    className={`icon-btn icon-btn-xs star-btn ${
                      thread.starred ? 'starred' : ''
                    }`}
                    title={thread.starred ? 'Starred' : 'Not starred'}
                    onClick={() => onToggleStar(thread.id)}
                  >
                    <IconStar filled={thread.starred} size={17} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-xs"
                    title="Reply"
                    onClick={() => openInlineComposer('reply')}
                  >
                    <IconReply size={17} />
                  </button>
                </div>
              </div>

              <div
                className="msg-body"
                onClick={(e) => {
                  const link = e.target.closest('a');
                  if (!link) return;
                  const href = link.getAttribute('href');
                  if (href === '#download-certificate') {
                    e.preventDefault();
                    const certName = link.getAttribute('data-cert') || 'Certificate';
                    onPreviewAttachment({
                      id: `cert-${msg.id}`,
                      name: `${certName.replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`,
                      size: '614 KB',
                      type: 'pdf',
                      previewText: `Infosys Springboard Verified Certificate of Completion awarded to Skanda K N for "${certName}".`,
                    });
                  } else if (href === '#unsubscribe') {
                    e.preventDefault();
                  }
                }}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(msg.bodyHtml) }}
              />

              {msg.attachments && msg.attachments.length > 0 && (
                <div className="msg-attachments-grid">
                  {msg.attachments.map((att) => (
                    <button
                      key={att.id}
                      type="button"
                      className="msg-attachment-card"
                      onClick={() => onPreviewAttachment(att)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13px' }}>
                        <IconAttach size={15} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {att.name}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        {att.size} · Click to preview
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Smart Replies */}
        {!replyMode && thread.smartReplies && thread.smartReplies.length > 0 && (
          <div className="smart-replies-row">
            {thread.smartReplies.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="smart-reply-chip"
                onClick={() => openInlineComposer('reply', suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Bottom Reply / Forward Buttons */}
        {!replyMode && (
          <div className="thread-actions-footer">
            <button
              type="button"
              className="outline-pill-btn"
              onClick={() => openInlineComposer('reply')}
            >
              <IconReply size={18} />
              <span>Reply</span>
            </button>
            <button
              type="button"
              className="outline-pill-btn"
              onClick={() => openInlineComposer('forward')}
            >
              <IconForward size={18} />
              <span>Forward</span>
            </button>
          </div>
        )}

        {/* Inline Reply / Forward Composer */}
        {replyMode && (
          <div className="inline-reply-box">
            <div className="inline-reply-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                {replyMode === 'reply' ? (
                  <>
                    <IconReply size={16} />
                    <span>
                      Replying to <strong>{latestMsg.fromName}</strong> ({latestMsg.fromEmail})
                    </span>
                  </>
                ) : (
                  <>
                    <IconForward size={16} />
                    <span>To:</span>
                    <input
                      type="text"
                      placeholder="recipient@example.com"
                      value={forwardTo}
                      onChange={(e) => setForwardTo(e.target.value)}
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        color: 'var(--text-primary)',
                        fontSize: '13.5px',
                      }}
                    />
                  </>
                )}
              </div>
              <button
                type="button"
                className="icon-btn icon-btn-xs"
                title="Discard reply"
                onClick={() => setReplyMode(null)}
              >
                <IconTrash size={16} />
              </button>
            </div>

            <div
              ref={replyEditorRef}
              className="inline-reply-editor"
              contentEditable
              suppressContentEditableWarning
              aria-label="Reply message body"
            />

            <div className="inline-reply-footer">
              <div className="send-split-btn">
                <button
                  type="button"
                  className="send-split-main"
                  onClick={handleSendInline}
                >
                  Send
                </button>
              </div>

              <button
                type="button"
                className="icon-btn icon-btn-xs"
                title="Discard"
                onClick={() => setReplyMode(null)}
              >
                <IconTrash size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
