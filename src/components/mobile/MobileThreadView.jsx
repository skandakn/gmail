import React, { useRef, useState } from 'react';
import { sanitizeHtml } from '../../utils/emailHelpers';
import MessageDetailsCard from '../MessageDetailsCard';
import {
  IconArchive,
  IconArrowBack,
  IconAttach,
  IconChevronDown,
  IconClose,
  IconForward,
  IconMarkUnread,
  IconMoodSmile,
  IconMoreVert,
  IconOpenAI,
  IconPersonSilhouette,
  IconReply,
  IconSend,
  IconSparkle,
  IconStar,
  IconTrash,
} from '../Icons';

export default function MobileThreadView({
  thread,
  onBack,
  onToggleStar,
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
  const [detailsMsgId, setDetailsMsgId] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [labelPickerOpen, setLabelPickerOpen] = useState(false);
  const [replyMode, setReplyMode] = useState(null);
  const [forwardTo, setForwardTo] = useState('');
  const replyEditorRef = useRef(null);

  if (!thread) return null;

  const latestMsg = thread.messages[thread.messages.length - 1];

  const toggleExpand = (msgId) => {
    setExpandedMsgIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  const openReply = (mode, prefill = '') => {
    setReplyMode(mode);
    setTimeout(() => {
      if (replyEditorRef.current) {
        if (mode === 'forward') {
          replyEditorRef.current.innerHTML = `<p><br/></p><div style="color:#5f6368;border-left:2px solid #dadce0;padding-left:10px;"><strong>---------- Forwarded message ----------</strong><br/>From: ${latestMsg.fromName} &lt;${latestMsg.fromEmail}&gt;<br/>Date: ${latestMsg.timestamp}<br/>Subject: ${thread.subject}<br/><br/>${sanitizeHtml(latestMsg.bodyHtml)}</div>`;
        } else {
          replyEditorRef.current.textContent = prefill;
        }
        replyEditorRef.current.focus();
      }
    }, 30);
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

  return (
    <div className="m-fullscreen-sheet" role="region" aria-label="Conversation">
      {/* Mobile Reader Top Bar */}
      <div className="m-topbar">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
          <IconArrowBack size={21} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginLeft: 'auto', position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            title="Summarize this email"
            style={showSummary ? { color: 'var(--accent-blue)' } : undefined}
            onClick={() => setShowSummary((s) => !s)}
          >
            <IconSparkle size={19} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Archive"
            onClick={() => {
              onArchive([thread.id]);
              onBack();
            }}
          >
            <IconArchive size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Delete"
            onClick={() => {
              onDelete([thread.id]);
              onBack();
            }}
          >
            <IconTrash size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Mark unread"
            onClick={() => {
              onMarkUnread(thread.id);
              onBack();
            }}
          >
            <IconMarkUnread size={20} />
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
                  onSnooze([thread.id], 'Tomorrow, 8:00 AM');
                  setMoreOpen(false);
                  onBack();
                }}
              >
                Snooze until tomorrow
              </button>
              <button
                type="button"
                className="popover-item"
                onClick={() => {
                  setLabelPickerOpen(true);
                  setMoreOpen(false);
                }}
              >
                Change labels
              </button>
              <button
                type="button"
                className="popover-item"
                onClick={() => {
                  onAddTaskFromEmail(thread);
                  setMoreOpen(false);
                }}
              >
                Add to Tasks
              </button>
              <button
                type="button"
                className="popover-item"
                onClick={() => {
                  if (thread.folder === 'spam' || thread.folder === 'trash') {
                    onRestore([thread.id]);
                  } else {
                    onMarkSpam([thread.id]);
                  }
                  setMoreOpen(false);
                  onBack();
                }}
              >
                {thread.folder === 'spam' ? 'Not spam' : thread.folder === 'trash' ? 'Move to Inbox' : 'Report spam'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Thread Content */}
      <div className="m-thread-scroll">
        <div className="m-thread-subject-row">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="m-thread-subject">
              <span>{thread.subject || '(no subject)'}</span>
              {thread.folder === 'inbox' && (
                <span className="m-subject-inbox-badge">Inbox</span>
              )}
            </h1>
            {(thread.labels || []).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                {(thread.labels || []).map((lid) => {
                  const lbl = labelsMap[lid];
                  if (!lbl) return null;
                  return (
                    <span key={lid} className="thread-label-pill" style={{ background: lbl.bg, color: lbl.text }}>
                      {lbl.name}
                      <button
                        type="button"
                        onClick={() => onToggleLabel([thread.id], lid)}
                        style={{ display: 'inline-flex', marginLeft: '2px' }}
                      >
                        <IconClose size={12} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`icon-btn icon-btn-sm star-btn ${thread.starred ? 'starred' : ''}`}
            onClick={() => onToggleStar(thread.id)}
            aria-label="Star"
          >
            <IconStar filled={thread.starred} size={22} />
          </button>
        </div>

        {/* Gemini Summary Banner when Sparkle toggled */}
        {showSummary && (
          <div className="m-summary-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13.5px', color: 'var(--accent-blue)', marginBottom: '6px' }}>
              <IconSparkle size={16} />
              <span>Summary</span>
            </div>
            <div style={{ fontSize: '13.5px', lineHeight: 1.5, color: 'var(--text-primary)' }}>
              {thread.snippet}
            </div>
          </div>
        )}

        {/* Messages */}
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
                className="m-msg-collapsed"
                onClick={() => toggleExpand(msg.id)}
              >
                <div className="msg-avatar" style={{ background: msg.avatarColor || '#1A73E8', width: '36px', height: '36px', fontSize: '13px' }}>
                  {initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong style={{ fontSize: '14px' }}>{msg.fromName}</strong>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{msg.shortDate}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {msg.bodyHtml.replace(/<[^>]+>/g, ' ')}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="m-msg-expanded">
              <div className="m-msg-header">
                <div
                  className="msg-avatar"
                  style={{
                    background: msg.avatarColor || '#1A73E8',
                    color: msg.avatarTextColor || '#FFFFFF',
                  }}
                  onClick={() => !isLast && toggleExpand(msg.id)}
                >
                  {msg.avatarType === 'openai' ? (
                    <IconOpenAI size={24} />
                  ) : msg.avatarType === 'silhouette' ? (
                    <IconPersonSilhouette size={25} />
                  ) : (
                    initials[0]
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '145px' }}>
                      {msg.fromName}
                    </span>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', flexShrink: 0 }}>
                      {msg.relativeTime || msg.shortDate}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="msg-to-line"
                    aria-expanded={detailsMsgId === msg.id}
                    onClick={() => setDetailsMsgId((cur) => (cur === msg.id ? null : msg.id))}
                  >
                    <span>to {msg.to?.includes(currentAccount.email) ? 'me' : msg.to}</span>
                    <span
                      style={{
                        display: 'inline-flex',
                        transform: detailsMsgId === msg.id ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.14s ease',
                      }}
                    >
                      <IconChevronDown size={15} />
                    </span>
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0px', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="icon-btn icon-btn-xs"
                    onClick={() => openReply('reply', '👍')}
                    title="Add reaction"
                  >
                    <IconMoodSmile size={19} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-xs"
                    onClick={() => openReply('reply')}
                    title="Reply"
                  >
                    <IconReply size={19} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-xs"
                    onClick={() => setMoreOpen((m) => !m)}
                    title="Message options"
                  >
                    <IconMoreVert size={19} />
                  </button>
                </div>
              </div>

              {detailsMsgId === msg.id && <MessageDetailsCard msg={msg} />}

              <div
                className="m-msg-body"
                onClick={(e) => {
                  const link = e.target.closest('a');
                  if (!link) return;
                  const href = link.getAttribute('href');
                  if (href === '#download-certificate') {
                    e.preventDefault();
                    window.location.assign('https://infosys-springboard-omega.vercel.app/');
                  } else if (href === '#unsubscribe') {
                    e.preventDefault();
                    window.location.assign(
                      'https://infyspringboard.onwingspan.com/web/en/app/profile/settings?tab=notifications'
                    );
                  }
                }}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(msg.bodyHtml) }}
              />

              {msg.attachments && msg.attachments.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                  {msg.attachments.map((att) => (
                    <button
                      key={att.id}
                      type="button"
                      className="msg-attachment-card"
                      style={{ width: '100%' }}
                      onClick={() => onPreviewAttachment(att)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13.5px' }}>
                        <IconAttach size={16} />
                        <span>{att.name}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {att.size} · Tap to preview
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
          <div className="m-smart-replies">
            {thread.smartReplies.map((s) => (
              <button
                key={s}
                type="button"
                className="smart-reply-chip"
                style={{ flexShrink: 0 }}
                onClick={() => openReply('reply', s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Inline Mobile Reply Box */}
        {replyMode && (
          <div className="inline-reply-box" style={{ margin: '12px 0 24px 0' }}>
            <div className="inline-reply-header">
              {replyMode === 'reply' ? (
                <span>Reply to <strong>{latestMsg.fromName}</strong></span>
              ) : (
                <input
                  type="text"
                  placeholder="Forward to email..."
                  value={forwardTo}
                  onChange={(e) => setForwardTo(e.target.value)}
                  style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: 'var(--text-primary)' }}
                />
              )}
              <button type="button" className="icon-btn icon-btn-xs" onClick={() => setReplyMode(null)}>
                <IconClose size={16} />
              </button>
            </div>
            <div
              ref={replyEditorRef}
              className="inline-reply-editor"
              contentEditable
              suppressContentEditableWarning
            />
            <div className="inline-reply-footer">
              <button
                type="button"
                className="btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                onClick={handleSendInline}
              >
                <IconSend size={15} />
                <span>Send</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Reply / Forward Bar */}
      {!replyMode && (
        <div className="m-thread-bottom-bar">
          <button type="button" className="m-reply-pill" onClick={() => openReply('reply')}>
            <IconReply size={18} />
            <span>Reply</span>
          </button>
          <button type="button" className="m-reply-pill" onClick={() => openReply('forward')}>
            <IconForward size={18} />
            <span>Forward</span>
          </button>
          <button
            type="button"
            className="m-bottom-smile-btn"
            title="React"
            onClick={() => openReply('reply', '👍')}
          >
            <IconMoodSmile size={20} />
          </button>
        </div>
      )}

      {/* Label Picker Modal on Mobile */}
      {labelPickerOpen && (
        <div className="modal-backdrop" onClick={() => setLabelPickerOpen(false)}>
          <div className="modal-card" style={{ maxWidth: '340px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ fontSize: '16px' }}>Label as</strong>
              <button type="button" className="icon-btn icon-btn-xs" onClick={() => setLabelPickerOpen(false)}>
                <IconClose size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '8px 0' }}>
              {labels.map((lbl) => {
                const checked = (thread.labels || []).includes(lbl.id);
                return (
                  <button
                    key={lbl.id}
                    type="button"
                    className="popover-item"
                    onClick={() => onToggleLabel([thread.id], lbl.id)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      <span className="label-dot" style={{ background: lbl.color }} />
                      {lbl.name}
                    </span>
                    <span>{checked ? '✓' : ''}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
