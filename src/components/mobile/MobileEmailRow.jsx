import React, { useRef, useState } from 'react';
import {
  getThreadAllAttachments,
  getThreadDisplaySender,
  getThreadLatestMessage,
} from '../../utils/emailHelpers';
import {
  IconArchive,
  IconAttach,
  IconCheck,
  IconOpenAI,
  IconPersonSilhouette,
  IconStar,
  IconTrash,
} from '../Icons';
import { loadMobileThreadView } from './mobileLoaders';

export default function MobileEmailRow({
  thread,
  selected,
  density = 'default',
  activeView = 'inbox',
  onToggleSelect,
  onOpen,
  onToggleStar,
  onArchive,
  onDelete,
  onPreviewAttachment,
  labelsMap,
  currentAccountEmail,
}) {
  const [swipeX, setSwipeX] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const touchStartRef = useRef({ x: 0, y: 0, lockedAxis: null });

  const senderInfo = getThreadDisplaySender(thread, currentAccountEmail);
  const latest = getThreadLatestMessage(thread);
  const attachments = getThreadAllAttachments(thread);

  const primaryName = senderInfo.isDraft
    ? 'D'
    : (latest?.fromName || senderInfo.text || '?').trim()[0]?.toUpperCase() || '?';
  const avatarBg = senderInfo.isDraft ? '#D93025' : latest?.avatarColor || '#1A73E8';
  const avatarColorText = latest?.avatarTextColor || '#FFFFFF';
  const isSilhouette = !senderInfo.isDraft && latest?.avatarType === 'silhouette';
  const isOpenAI = !senderInfo.isDraft && latest?.avatarType === 'openai';

  const swipeIsDelete = activeView === 'trash' || activeView === 'drafts' || activeView === 'archive';

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, lockedAxis: null };
    loadMobileThreadView();
  };

  const handleTouchMove = (e) => {
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (!touchStartRef.current.lockedAxis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        touchStartRef.current.lockedAxis = 'x';
        setSwiping(true);
      } else if (Math.abs(dy) > 10) {
        touchStartRef.current.lockedAxis = 'y';
      }
    }

    if (touchStartRef.current.lockedAxis === 'x') {
      setSwipeX(Math.max(-140, Math.min(140, dx)));
    }
  };

  const handleTouchEnd = () => {
    setSwiping(false);
    if (Math.abs(swipeX) > 84) {
      if (swipeIsDelete) {
        onDelete(thread.id);
      } else {
        onArchive(thread.id);
      }
    }
    setSwipeX(0);
    touchStartRef.current.lockedAxis = null;
  };

  return (
    <div className="m-email-row-wrap">
      {Math.abs(swipeX) > 4 && (
        <div
          className={`m-swipe-backdrop ${swipeIsDelete ? 'danger' : 'archive'} ${
            swipeX < 0 ? 'align-right' : 'align-left'
          }`}
        >
          {swipeIsDelete ? <IconTrash size={22} /> : <IconArchive size={22} />}
          <span>{swipeIsDelete ? 'Delete' : 'Archive'}</span>
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        className={`m-email-row ${thread.unread ? 'unread' : ''} ${
          selected ? 'selected' : ''
        } density-${density}`}
        style={{
          transform: swipeX ? `translateX(${swipeX}px)` : undefined,
          transition: swiping ? 'none' : 'transform 0.2s cubic-bezier(0.2, 0, 0, 1)',
        }}
        onPointerDown={loadMobileThreadView}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => onOpen(thread)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onOpen(thread);
        }}
      >
        {/* Left Avatar (tap to multi-select) */}
        <button
          type="button"
          className={`m-row-avatar ${selected ? 'checked' : ''}`}
          style={!selected ? { background: avatarBg, color: avatarColorText } : undefined}
          aria-label={selected ? 'Deselect email' : 'Select email'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect(thread.id);
          }}
        >
          {selected ? (
            <IconCheck size={20} />
          ) : isOpenAI ? (
            <IconOpenAI size={25} />
          ) : isSilhouette ? (
            <IconPersonSilhouette size={26} />
          ) : (
            primaryName
          )}
        </button>

        {/* Main 3-Line Stack */}
        <div className="m-row-main">
          <div className="m-row-top">
            <div className="m-row-sender-group">
              <span
                className={`m-row-sender ${senderInfo.isDraft ? 'row-sender-draft' : ''}`}
              >
                {senderInfo.text}
              </span>
              {senderInfo.count > 1 && (
                <span className="m-row-thread-count">{senderInfo.count}</span>
              )}
            </div>
            <div className="m-row-date-wrap">
              <span className="m-row-date">
                {thread.folder === 'snoozed' && thread.snoozeUntil
                  ? thread.snoozeUntil.split(',')[0]
                  : latest?.shortDate}
              </span>
              {thread.unread && <span className="m-unread-dot" aria-label="Unread" />}
            </div>
          </div>

          <div className="m-row-subject-line">
            <span className="m-row-subject">{thread.subject || '(no subject)'}</span>
            {(thread.labels || []).slice(0, 1).map((lid) => {
              const lbl = labelsMap[lid];
              if (!lbl) return null;
              return (
                <span
                  key={lid}
                  className="label-chip"
                  style={{ background: lbl.bg, color: lbl.text, height: '18px', fontSize: '10.5px' }}
                >
                  {lbl.name}
                </span>
              );
            })}
          </div>

          <div className="m-row-bottom">
            <span className="m-row-snippet">{thread.snippet}</span>
            {thread.showInboxBadgeOnRow && (
              <span className="m-row-inbox-tag">Inbox</span>
            )}
            <button
              type="button"
              className={`m-row-star ${thread.starred ? 'starred' : ''}`}
              aria-label={thread.starred ? 'Unstar' : 'Star'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar(thread.id);
              }}
            >
              <IconStar filled={thread.starred} size={19} />
            </button>
          </div>

          {density === 'default' && attachments.length > 0 && (
            <div className="m-row-attachments" onClick={(e) => e.stopPropagation()}>
              {attachments.slice(0, 2).map((att) => (
                <button
                  key={att.id}
                  type="button"
                  className="attachment-pill"
                  onClick={() => onPreviewAttachment(att)}
                >
                  <IconAttach size={13} />
                  <span className="attachment-pill-name">{att.name}</span>
                </button>
              ))}
              {attachments.length > 2 && (
                <span className="attachment-pill">+{attachments.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
