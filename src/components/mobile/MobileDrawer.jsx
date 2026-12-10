import React from 'react';
import {
  GmailLogo,
  IconAllInboxes,
  IconAllMail,
  IconClock,
  IconDraft,
  IconHelp,
  IconImportant,
  IconInbox,
  IconInfo,
  IconInstallApp,
  IconLabel,
  IconPeople,
  IconPlus,
  IconSend,
  IconSettings,
  IconSpam,
  IconStar,
  IconTag,
  IconTrash,
} from '../Icons';

export default function MobileDrawer({
  open,
  onClose,
  activeView,
  activeCategory,
  activeLabelId,
  counts,
  labels,
  onSelectInboxCategory,
  onSelectView,
  onSelectLabel,
  onOpenCreateLabel,
  onOpenSettings,
  onOpenHelp,
  canInstall,
  onInstallApp,
}) {
  if (!open) return null;

  const isCat = (cat) => activeView === 'inbox' && activeCategory === cat;

  return (
    <div className="m-drawer-backdrop" onClick={onClose}>
      <aside
        className="m-drawer"
        aria-label="Mobile navigation drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="m-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <GmailLogo size={24} />
            <span className="m-drawer-brand">Gmail</span>
          </div>
          {canInstall && (
            <button
              type="button"
              className="m-install-chip"
              onClick={() => {
                onInstallApp();
                onClose();
              }}
            >
              <IconInstallApp size={15} />
              <span>Install</span>
            </button>
          )}
        </div>

        <div className="m-drawer-scroll">
          <button
            type="button"
            className={`m-drawer-item ${activeView === 'all-inboxes' ? 'active' : ''}`}
            onClick={() => {
              onSelectView('all-inboxes');
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconAllInboxes size={20} />
              <span>All inboxes</span>
            </span>
            {counts.inboxUnread > 0 && <span className="m-drawer-count">{counts.inboxUnread}</span>}
          </button>

          <div className="m-drawer-divider" />

          <button
            type="button"
            className={`m-drawer-item ${isCat('primary') ? 'active' : ''}`}
            onClick={() => {
              onSelectInboxCategory('primary');
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconInbox size={20} filled={isCat('primary')} />
              <span>Primary</span>
            </span>
            {counts.primaryUnread > 0 && (
              <span className="m-drawer-count">{counts.primaryUnread}</span>
            )}
          </button>

          <button
            type="button"
            className={`m-drawer-item ${isCat('promotions') ? 'active' : ''}`}
            onClick={() => {
              onSelectInboxCategory('promotions');
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconTag size={20} />
              <span>Promotions</span>
            </span>
            {counts.promotionsBadge > 0 && (
              <span className="m-drawer-new-pill" style={{ background: 'var(--accent-promo)', color: '#04260F' }}>
                {counts.promotionsBadge} new
              </span>
            )}
          </button>

          <button
            type="button"
            className={`m-drawer-item ${isCat('social') ? 'active' : ''}`}
            onClick={() => {
              onSelectInboxCategory('social');
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconPeople size={20} />
              <span>Social</span>
            </span>
            {counts.socialBadge > 0 && (
              <span className="m-drawer-new-pill" style={{ background: 'var(--accent-social)', color: '#041E49' }}>
                {counts.socialBadge} new
              </span>
            )}
          </button>

          <button
            type="button"
            className={`m-drawer-item ${isCat('updates') ? 'active' : ''}`}
            onClick={() => {
              onSelectInboxCategory('updates');
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconInfo size={20} />
              <span>Updates</span>
            </span>
            {counts.updatesBadge > 0 && (
              <span className="m-drawer-new-pill" style={{ background: 'var(--accent-updates)', color: '#2B1700' }}>
                {counts.updatesBadge} new
              </span>
            )}
          </button>

          <div className="m-drawer-section-label">All labels</div>

          {[
            { id: 'starred', label: 'Starred', icon: <IconStar size={20} filled={activeView === 'starred'} />, count: counts.starredCount },
            { id: 'snoozed', label: 'Snoozed', icon: <IconClock size={20} />, count: counts.snoozedCount },
            { id: 'important', label: 'Important', icon: <IconImportant size={20} filled={activeView === 'important'} />, count: 0 },
            { id: 'sent', label: 'Sent', icon: <IconSend size={20} />, count: 0 },
            { id: 'drafts', label: 'Drafts', icon: <IconDraft size={20} />, count: counts.draftsCount, isDraft: true },
            { id: 'all', label: 'All mail', icon: <IconAllMail size={20} />, count: 0 },
            { id: 'spam', label: 'Spam', icon: <IconSpam size={20} />, count: counts.spamCount },
            { id: 'trash', label: 'Trash', icon: <IconTrash size={20} />, count: 0 },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`m-drawer-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => {
                onSelectView(item.id);
                onClose();
              }}
            >
              <span className="m-drawer-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.count > 0 && (
                <span className={`m-drawer-count ${item.isDraft ? 'drafts-count' : ''}`}>
                  {item.count}
                </span>
              )}
            </button>
          ))}

          <div className="m-drawer-section-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Labels</span>
            <button
              type="button"
              className="icon-btn icon-btn-xs"
              onClick={() => {
                onOpenCreateLabel();
                onClose();
              }}
              title="Create new label"
            >
              <IconPlus size={18} />
            </button>
          </div>

          {labels.map((lbl) => (
            <button
              key={lbl.id}
              type="button"
              className={`m-drawer-item ${
                activeView === 'label' && activeLabelId === lbl.id ? 'active' : ''
              }`}
              onClick={() => {
                onSelectLabel(lbl.id);
                onClose();
              }}
            >
              <span className="m-drawer-item-left">
                <span style={{ color: lbl.color, display: 'inline-flex' }}>
                  <IconLabel size={20} />
                </span>
                <span>{lbl.name}</span>
              </span>
            </button>
          ))}

          <div className="m-drawer-divider" />

          <button
            type="button"
            className="m-drawer-item"
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconSettings size={20} />
              <span>Settings &amp; Themes</span>
            </span>
          </button>

          <button
            type="button"
            className="m-drawer-item"
            onClick={() => {
              onOpenHelp();
              onClose();
            }}
          >
            <span className="m-drawer-item-left">
              <IconHelp size={20} />
              <span>Help &amp; shortcuts</span>
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
