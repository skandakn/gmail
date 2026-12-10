import React, { useMemo, useState } from 'react';
import { IconInfo, IconPeople, IconRefresh, IconTag } from '../Icons';
import MobileEmailRow from './MobileEmailRow';

const VIEW_TITLES = {
  'all-inboxes': 'All inboxes',
  inbox: 'Inbox',
  starred: 'Starred',
  snoozed: 'Snoozed',
  important: 'Important',
  sent: 'Sent',
  drafts: 'Drafts',
  all: 'All mail',
  spam: 'Spam',
  trash: 'Trash',
};

const CATEGORY_TITLES = {
  primary: 'Primary',
  promotions: 'Promotions',
  social: 'Social',
  updates: 'Updates',
};

function CategorySummaryRow({ icon, iconColor, title, preview, badgeCount, badgeBg, badgeText, onClick }) {
  return (
    <button type="button" className="m-category-row" onClick={onClick}>
      <span className="m-category-icon" style={{ color: iconColor }}>
        {icon}
      </span>
      <span className="m-category-main">
        <span className="m-category-title">{title}</span>
        <span className="m-category-preview">{preview}</span>
      </span>
      {badgeCount > 0 && (
        <span className="m-category-badge" style={{ background: badgeBg, color: badgeText }}>
          {badgeCount} new
        </span>
      )}
    </button>
  );
}

export default function MobileEmailList({
  threads,
  allThreads,
  accountId,
  counts,
  activeView,
  activeCategory,
  activeLabelName,
  inboxType,
  density,
  selectedIds,
  onSelectInboxCategory,
  onToggleSelect,
  onOpenThread,
  onToggleStar,
  onArchiveThread,
  onDeleteThread,
  onEmptyFolder,
  onRefresh,
  onSimulateIncoming,
  onPreviewAttachment,
  labelsMap,
  currentAccountEmail,
}) {
  const [refreshing, setRefreshing] = useState(false);

  const heading = useMemo(() => {
    if (activeView === 'label') return activeLabelName || 'Label';
    if (activeView === 'inbox' && inboxType === 'default') {
      return CATEGORY_TITLES[activeCategory] || 'Primary';
    }
    return VIEW_TITLES[activeView] || 'Inbox';
  }, [activeView, activeCategory, activeLabelName, inboxType]);

  const categoryPreviews = useMemo(() => {
    const mine = (allThreads || []).filter(
      (t) => t.accountId === accountId && t.folder === 'inbox'
    );
    const getPreview = (cat, fallback) => {
      const first = mine.find((t) => t.category === cat);
      if (!first) return fallback;
      const sender = first.messages?.[first.messages.length - 1]?.fromName || '';
      if (!sender || first.subject.startsWith(sender)) return first.subject;
      return `${sender} — ${first.subject}`;
    };
    return {
      social: getPreview('social', 'Moiz.Yusuf Erinpuriwala on LinkedIn'),
      promotions: getPreview('promotions', 'myIQ — IQ Certificate and Report'),
      updates: getPreview('updates', 'bigbasket — Skanda, happy savings'),
    };
  }, [allThreads, accountId]);

  const sections = useMemo(() => {
    if (activeView !== 'inbox' || inboxType === 'default') {
      return [{ key: 'all', title: null, items: threads }];
    }
    if (inboxType === 'important-first') {
      return [
        { key: 'imp', title: 'Important', items: threads.filter((t) => t.important) },
        { key: 'rest', title: 'Everything else', items: threads.filter((t) => !t.important) },
      ];
    }
    if (inboxType === 'unread-first') {
      return [
        { key: 'unread', title: 'Unread', items: threads.filter((t) => t.unread) },
        { key: 'rest', title: 'Everything else', items: threads.filter((t) => !t.unread) },
      ];
    }
    if (inboxType === 'starred-first') {
      return [
        { key: 'starred', title: 'Starred', items: threads.filter((t) => t.starred) },
        { key: 'rest', title: 'Everything else', items: threads.filter((t) => !t.starred) },
      ];
    }
    return [
      { key: 'prio', title: 'Important and unread', items: threads.filter((t) => t.important && t.unread) },
      { key: 'starred', title: 'Starred', items: threads.filter((t) => t.starred && !(t.important && t.unread)) },
      { key: 'rest', title: 'Everything else', items: threads.filter((t) => !(t.important && t.unread) && !t.starred) },
    ];
  }, [threads, activeView, inboxType]);

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 620);
  };

  const showInlineCategoryRows =
    activeView === 'inbox' && activeCategory === 'primary' && inboxType === 'default';

  const topPrimaryRows = showInlineCategoryRows ? threads.slice(0, 3) : [];
  const restPrimaryRows = showInlineCategoryRows ? threads.slice(3) : [];

  return (
    <div className="m-list-scroll">
      <div className="m-list-section-bar">
        <span className="m-section-title">{heading}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            className="m-mini-pill-btn"
            onClick={onSimulateIncoming}
            title="Simulate receiving a new email"
          >
            + Demo mail
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-xs"
            onClick={handleRefresh}
            title="Refresh"
          >
            <span className={refreshing ? 'spin-once' : ''} style={{ display: 'inline-flex' }}>
              <IconRefresh size={17} />
            </span>
          </button>
        </div>
      </div>

      {activeView === 'spam' && threads.length > 0 && (
        <div className="folder-banner" style={{ justifyContent: 'space-between' }}>
          <span>Spam clears in 30 days.</span>
          <button type="button" className="banner-action-btn" onClick={() => onEmptyFolder('spam')}>
            Empty Spam
          </button>
        </div>
      )}

      {activeView === 'trash' && threads.length > 0 && (
        <div className="folder-banner" style={{ justifyContent: 'space-between' }}>
          <span>Trash clears in 30 days.</span>
          <button type="button" className="banner-action-btn" onClick={() => onEmptyFolder('trash')}>
            Empty Trash now
          </button>
        </div>
      )}

      {showInlineCategoryRows ? (
        <>
          {counts.socialBadge > 0 && (
            <CategorySummaryRow
              icon={<IconPeople size={21} />}
              iconColor="var(--accent-social)"
              title="Social"
              preview={categoryPreviews.social}
              badgeCount={counts.socialBadge}
              badgeBg="#8AB4F8"
              badgeText="#041E49"
              onClick={() => onSelectInboxCategory('social')}
            />
          )}

          {counts.promotionsBadge > 0 && (
            <CategorySummaryRow
              icon={<IconTag size={20} />}
              iconColor="var(--accent-promo)"
              title="Promotions"
              preview={categoryPreviews.promotions}
              badgeCount={counts.promotionsBadge}
              badgeBg="#81C995"
              badgeText="#04260F"
              onClick={() => onSelectInboxCategory('promotions')}
            />
          )}

          {topPrimaryRows.map((thread) => (
            <MobileEmailRow
              key={thread.id}
              thread={thread}
              selected={selectedIds.has(thread.id)}
              density={density}
              activeView={activeView}
              onToggleSelect={onToggleSelect}
              onOpen={onOpenThread}
              onToggleStar={onToggleStar}
              onArchive={onArchiveThread}
              onDelete={onDeleteThread}
              onPreviewAttachment={onPreviewAttachment}
              labelsMap={labelsMap}
              currentAccountEmail={currentAccountEmail}
            />
          ))}

          {counts.updatesBadge > 0 && (
            <CategorySummaryRow
              icon={<IconInfo size={20} />}
              iconColor="var(--accent-updates)"
              title="Updates"
              preview={categoryPreviews.updates}
              badgeCount={counts.updatesBadge}
              badgeBg="#F5A642"
              badgeText="#2B1700"
              onClick={() => onSelectInboxCategory('updates')}
            />
          )}

          {restPrimaryRows.map((thread) => (
            <MobileEmailRow
              key={thread.id}
              thread={thread}
              selected={selectedIds.has(thread.id)}
              density={density}
              activeView={activeView}
              onToggleSelect={onToggleSelect}
              onOpen={onOpenThread}
              onToggleStar={onToggleStar}
              onArchive={onArchiveThread}
              onDelete={onDeleteThread}
              onPreviewAttachment={onPreviewAttachment}
              labelsMap={labelsMap}
              currentAccountEmail={currentAccountEmail}
            />
          ))}
        </>
      ) : threads.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)' }}>
            Nothing in {heading}
          </div>
          <div style={{ fontSize: '13.5px' }}>
            Messages moved or received here will appear in this list.
          </div>
        </div>
      ) : (
        sections.map((section) => {
          if (section.items.length === 0) return null;
          return (
            <div key={section.key}>
              {section.title && (
                <div className="m-section-heading">{section.title}</div>
              )}
              {section.items.map((thread) => (
                <MobileEmailRow
                  key={thread.id}
                  thread={thread}
                  selected={selectedIds.has(thread.id)}
                  density={density}
                  activeView={activeView}
                  onToggleSelect={onToggleSelect}
                  onOpen={onOpenThread}
                  onToggleStar={onToggleStar}
                  onArchive={onArchiveThread}
                  onDelete={onDeleteThread}
                  onPreviewAttachment={onPreviewAttachment}
                  labelsMap={labelsMap}
                  currentAccountEmail={currentAccountEmail}
                />
              ))}
            </div>
          );
        })
      )}
    </div>
  );
}
