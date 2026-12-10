import React, { useState } from 'react';
import {
  IconAllMail,
  IconChevronDown,
  IconClock,
  IconDraft,
  IconImportant,
  IconInbox,
  IconLabel,
  IconMoreVert,
  IconPencil,
  IconPlus,
  IconSend,
  IconSpam,
  IconStar,
  IconTrash,
} from './Icons';

export default function Sidebar({
  collapsed,
  activeView,
  activeLabelId,
  onSelectView,
  onSelectLabel,
  counts,
  labels,
  onCompose,
  onOpenLabelModal,
  onDeleteLabel,
}) {
  const [moreExpanded, setMoreExpanded] = useState(false);
  const [labelMenuId, setLabelMenuId] = useState(null);

  const primaryItems = [
    {
      id: 'inbox',
      label: 'Inbox',
      icon: <IconInbox size={19} filled={activeView === 'inbox'} />,
      count: counts.inboxUnread,
    },
    {
      id: 'starred',
      label: 'Starred',
      icon: <IconStar size={19} filled={activeView === 'starred'} />,
      count: counts.starredCount,
    },
    {
      id: 'snoozed',
      label: 'Snoozed',
      icon: <IconClock size={19} />,
      count: counts.snoozedCount,
    },
    {
      id: 'important',
      label: 'Important',
      icon: <IconImportant size={19} filled={activeView === 'important'} />,
      count: 0,
    },
    {
      id: 'sent',
      label: 'Sent',
      icon: <IconSend size={19} />,
      count: 0,
    },
    {
      id: 'drafts',
      label: 'Drafts',
      icon: <IconDraft size={19} />,
      count: counts.draftsCount,
      isDraft: true,
    },
  ];

  const moreItems = [
    { id: 'all', label: 'All Mail', icon: <IconAllMail size={19} />, count: 0 },
    { id: 'spam', label: 'Spam', icon: <IconSpam size={19} />, count: counts.spamCount },
    { id: 'trash', label: 'Trash', icon: <IconTrash size={19} />, count: 0 },
  ];

  return (
    <aside className={`gmail-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <button
        type="button"
        className="compose-fab"
        onClick={onCompose}
        title="Compose new message (c)"
      >
        <IconPencil size={21} />
        {!collapsed && <span>Compose</span>}
      </button>

      <nav className="nav-list" aria-label="Mailbox folders">
        {primaryItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              title={item.label}
              onClick={() => onSelectView(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                {!collapsed && <span className="nav-item-label">{item.label}</span>}
              </span>
              {!collapsed && item.count > 0 && (
                <span className={`nav-count ${item.isDraft ? 'drafts-count' : ''}`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          className="nav-item"
          title={moreExpanded ? 'Less' : 'More'}
          onClick={() => setMoreExpanded((m) => !m)}
        >
          <span className="nav-item-left">
            <span
              style={{
                display: 'inline-flex',
                transform: moreExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.15s ease',
              }}
            >
              <IconChevronDown size={19} />
            </span>
            {!collapsed && <span className="nav-item-label">{moreExpanded ? 'Less' : 'More'}</span>}
          </span>
        </button>

        {moreExpanded &&
          moreItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                title={item.label}
                onClick={() => onSelectView(item.id)}
              >
                <span className="nav-item-left">
                  {item.icon}
                  {!collapsed && <span className="nav-item-label">{item.label}</span>}
                </span>
                {!collapsed && item.count > 0 && <span className="nav-count">{item.count}</span>}
              </button>
            );
          })}
      </nav>

      {!collapsed && (
        <>
          <div className="labels-header">
            <span>Labels</span>
            <button
              type="button"
              className="icon-btn icon-btn-xs"
              title="Create new label"
              onClick={() => onOpenLabelModal(null)}
            >
              <IconPlus size={18} />
            </button>
          </div>

          <div className="nav-list">
            {labels.map((lbl) => {
              const isActive = activeView === 'label' && activeLabelId === lbl.id;
              return (
                <div
                  key={lbl.id}
                  style={{ position: 'relative' }}
                  onMouseLeave={() => {
                    if (labelMenuId === lbl.id) setLabelMenuId(null);
                  }}
                >
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectLabel(lbl.id)}
                  >
                    <span className="nav-item-left">
                      <span style={{ color: lbl.color, display: 'inline-flex' }}>
                        <IconLabel size={18} />
                      </span>
                      <span className="nav-item-label">{lbl.name}</span>
                    </span>
                    <span
                      className="label-row-actions"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLabelMenuId((prev) => (prev === lbl.id ? null : lbl.id));
                      }}
                    >
                      <IconMoreVert size={16} />
                    </span>
                  </button>

                  {labelMenuId === lbl.id && (
                    <div
                      className="popover-menu"
                      style={{ top: '30px', right: '6px', minWidth: '150px' }}
                    >
                      <button
                        type="button"
                        className="popover-item"
                        onClick={() => {
                          setLabelMenuId(null);
                          onOpenLabelModal(lbl);
                        }}
                      >
                        Edit label
                      </button>
                      <button
                        type="button"
                        className="popover-item"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => {
                          setLabelMenuId(null);
                          onDeleteLabel(lbl.id);
                        }}
                      >
                        Remove label
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </aside>
  );
}
