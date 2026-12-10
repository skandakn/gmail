import React, { useMemo, useState } from 'react';
import {
  getThreadAllAttachments,
  getThreadDisplaySender,
  getThreadLatestMessage,
} from '../utils/emailHelpers';
import {
  IconArchive,
  IconAttach,
  IconCheckSquare,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconImportant,
  IconInbox,
  IconInfo,
  IconLabel,
  IconMarkRead,
  IconMarkUnread,
  IconMoreVert,
  IconMoveTo,
  IconPeople,
  IconRefresh,
  IconSpam,
  IconStar,
  IconTag,
  IconTrash,
} from './Icons';

const SNOOZE_PRESETS = [
  'Later today, 6:00 PM',
  'Tomorrow, 8:00 AM',
  'This weekend, Sat 9:00 AM',
  'Next week, Mon 8:00 AM',
];

export default function EmailList({
  threads,
  activeView,
  activeCategory,
  onSelectCategory,
  inboxType,
  density,
  counts,
  selectedIds,
  onToggleSelect,
  onBulkSelectMode,
  openThreadId,
  focusedRowId,
  onOpenThread,
  onToggleStar,
  onToggleImportant,
  onArchiveThreads,
  onDeleteThreads,
  onMarkReadThreads,
  onMarkSpamThreads,
  onRestoreFromSpamOrTrash,
  onSnoozeThreads,
  onMoveThreads,
  onToggleLabelOnThreads,
  onEmptyFolder,
  onRefresh,
  onMarkAllRead,
  onSimulateIncoming,
  onPreviewAttachment,
  labels,
  labelsMap,
  currentAccountEmail,
  isSearching,
  searchQuery,
  onClearSearch,
}) {
  const [selectMenuOpen, setSelectMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [labelMenuOpen, setLabelMenuOpen] = useState(false);
  const [moveMenuOpen, setMoveMenuOpen] = useState(false);
  const [snoozeMenuOpen, setSnoozeMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);

  const PAGE_SIZE = 25;
  const totalPages = Math.max(1, Math.ceil(threads.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pagedThreads = useMemo(
    () => threads.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE),
    [threads, safePage]
  );

  const selectedArray = useMemo(() => Array.from(selectedIds), [selectedIds]);
  const allOnPageSelected =
    pagedThreads.length > 0 && pagedThreads.every((t) => selectedIds.has(t.id));
  const someSelected = selectedIds.size > 0 && !allOnPageSelected;

  const hasUnreadSelected = selectedArray.some(
    (id) => threads.find((t) => t.id === id)?.unread
  );

  const handleRefreshClick = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 620);
  };

  // Grouping sections when inboxType != 'default'
  const groupedSections = useMemo(() => {
    if (isSearching || activeView !== 'inbox' || inboxType === 'default') {
      return [{ key: 'all', title: null, items: pagedThreads }];
    }
    if (inboxType === 'important-first') {
      const imp = pagedThreads.filter((t) => t.important);
      const rest = pagedThreads.filter((t) => !t.important);
      return [
        { key: 'imp', title: 'Important', items: imp },
        { key: 'rest', title: 'Everything else', items: rest },
      ];
    }
    if (inboxType === 'unread-first') {
      const unread = pagedThreads.filter((t) => t.unread);
      const rest = pagedThreads.filter((t) => !t.unread);
      return [
        { key: 'unread', title: 'Unread', items: unread },
        { key: 'rest', title: 'Everything else', items: rest },
      ];
    }
    if (inboxType === 'starred-first') {
      const starred = pagedThreads.filter((t) => t.starred);
      const rest = pagedThreads.filter((t) => !t.starred);
      return [
        { key: 'starred', title: 'Starred', items: starred },
        { key: 'rest', title: 'Everything else', items: rest },
      ];
    }
    // Priority inbox
    const prio = pagedThreads.filter((t) => t.important && t.unread);
    const starred = pagedThreads.filter((t) => t.starred && !(t.important && t.unread));
    const rest = pagedThreads.filter(
      (t) => !(t.important && t.unread) && !t.starred
    );
    return [
      { key: 'prio', title: 'Important and unread', items: prio },
      { key: 'starred', title: 'Starred', items: starred },
      { key: 'rest', title: 'Everything else', items: rest },
    ];
  }, [pagedThreads, isSearching, activeView, inboxType]);

  const showCategoryTabs =
    !isSearching && activeView === 'inbox' && inboxType === 'default';

  const startNum = threads.length === 0 ? 0 : safePage * PAGE_SIZE + 1;
  const endNum = Math.min((safePage + 1) * PAGE_SIZE, threads.length);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Top Action Toolbar */}
      <div className="mail-toolbar">
        <div className="toolbar-left" style={{ position: 'relative' }}>
          <div className="select-group">
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              title={allOnPageSelected ? 'Deselect all' : 'Select all'}
              onClick={() =>
                onBulkSelectMode(allOnPageSelected ? 'none' : 'all', pagedThreads)
              }
            >
              <IconCheckSquare
                checked={allOnPageSelected}
                indeterminate={someSelected}
                size={18}
              />
            </button>
            <button
              type="button"
              className="select-caret"
              title="Select options"
              onClick={() => setSelectMenuOpen((o) => !o)}
            >
              <IconChevronDown size={15} />
            </button>
          </div>

          {selectMenuOpen && (
            <div className="popover-menu" style={{ top: '40px', left: '4px', minWidth: '150px' }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'none', label: 'None' },
                { id: 'read', label: 'Read' },
                { id: 'unread', label: 'Unread' },
                { id: 'starred', label: 'Starred' },
                { id: 'unstarred', label: 'Unstarred' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    onBulkSelectMode(opt.id, pagedThreads);
                    setSelectMenuOpen(false);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {selectedIds.size === 0 ? (
            <>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title="Refresh"
                onClick={handleRefreshClick}
              >
                <span className={refreshing ? 'spin-once' : ''} style={{ display: 'inline-flex' }}>
                  <IconRefresh size={19} />
                </span>
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  title="More"
                  onClick={() => setMoreMenuOpen((m) => !m)}
                >
                  <IconMoreVert size={19} />
                </button>
                {moreMenuOpen && (
                  <div className="popover-menu" style={{ top: '38px', left: 0, width: '210px' }}>
                    <button
                      type="button"
                      className="popover-item"
                      onClick={() => {
                        onMarkAllRead(pagedThreads.map((t) => t.id));
                        setMoreMenuOpen(false);
                      }}
                    >
                      Mark all as read
                    </button>
                    <button
                      type="button"
                      className="popover-item"
                      onClick={() => {
                        onSimulateIncoming();
                        setMoreMenuOpen(false);
                      }}
                    >
                      Simulate incoming email
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title="Archive"
                onClick={() => onArchiveThreads(selectedArray)}
              >
                <IconArchive size={18} />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title={activeView === 'spam' ? 'Not spam' : 'Report spam'}
                onClick={() =>
                  activeView === 'spam'
                    ? onRestoreFromSpamOrTrash(selectedArray)
                    : onMarkSpamThreads(selectedArray)
                }
              >
                <IconSpam size={18} />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title={activeView === 'trash' ? 'Delete forever' : 'Delete'}
                onClick={() => onDeleteThreads(selectedArray)}
              >
                <IconTrash size={18} />
              </button>

              <span className="toolbar-divider" />

              <button
                type="button"
                className="icon-btn icon-btn-sm"
                title={hasUnreadSelected ? 'Mark as read' : 'Mark as unread'}
                onClick={() => onMarkReadThreads(selectedArray, !hasUnreadSelected)}
              >
                {hasUnreadSelected ? <IconMarkRead size={18} /> : <IconMarkUnread size={18} />}
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  title="Snooze"
                  onClick={() => {
                    setSnoozeMenuOpen((s) => !s);
                    setLabelMenuOpen(false);
                    setMoveMenuOpen(false);
                  }}
                >
                  <IconClock size={18} />
                </button>
                {snoozeMenuOpen && (
                  <div className="popover-menu" style={{ top: '38px', left: 0, width: '230px' }}>
                    <div style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                      Snooze until...
                    </div>
                    {SNOOZE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className="popover-item"
                        onClick={() => {
                          onSnoozeThreads(selectedArray, preset);
                          setSnoozeMenuOpen(false);
                        }}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  title="Labels"
                  onClick={() => {
                    setLabelMenuOpen((l) => !l);
                    setMoveMenuOpen(false);
                    setSnoozeMenuOpen(false);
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
                      const allHave = selectedArray.every((id) =>
                        threads.find((t) => t.id === id)?.labels?.includes(lbl.id)
                      );
                      return (
                        <button
                          key={lbl.id}
                          type="button"
                          className="popover-item"
                          onClick={() => onToggleLabelOnThreads(selectedArray, lbl.id)}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <span className="label-dot" style={{ background: lbl.color }} />
                            {lbl.name}
                          </span>
                          <span>{allHave ? '✓' : ''}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  title="Move to"
                  onClick={() => {
                    setMoveMenuOpen((m) => !m);
                    setLabelMenuOpen(false);
                    setSnoozeMenuOpen(false);
                  }}
                >
                  <IconMoveTo size={18} />
                </button>
                {moveMenuOpen && (
                  <div className="popover-menu" style={{ top: '38px', left: 0, width: '190px' }}>
                    <div style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                      Move to:
                    </div>
                    {[
                      { label: 'Inbox (Primary)', folder: 'inbox', category: 'primary' },
                      { label: 'Promotions', folder: 'inbox', category: 'promotions' },
                      { label: 'Social', folder: 'inbox', category: 'social' },
                      { label: 'Updates', folder: 'inbox', category: 'updates' },
                      { label: 'Spam', folder: 'spam' },
                      { label: 'Trash', folder: 'trash' },
                    ].map((dest) => (
                      <button
                        key={dest.label}
                        type="button"
                        className="popover-item"
                        onClick={() => {
                          onMoveThreads(selectedArray, dest.folder, dest.category);
                          setMoveMenuOpen(false);
                        }}
                      >
                        {dest.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="toolbar-right">
          <span className="pagination-label">
            {threads.length === 0 ? '0' : `${startNum}–${endNum}`} of {threads.length}
          </span>
          <button
            type="button"
            className="icon-btn icon-btn-xs"
            disabled={safePage === 0}
            style={{ opacity: safePage === 0 ? 0.35 : 1 }}
            title="Newer"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            <IconChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-xs"
            disabled={safePage >= totalPages - 1}
            style={{ opacity: safePage >= totalPages - 1 ? 0.35 : 1 }}
            title="Older"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            <IconChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Active Search Info Bar */}
      {isSearching && (
        <div className="search-filter-bar">
          <span>
            Search results{searchQuery ? ` for “${searchQuery}”` : ''} ({threads.length})
          </span>
          <button type="button" className="banner-action-btn" onClick={onClearSearch}>
            Clear search
          </button>
        </div>
      )}

      {/* Category Tabs */}
      {showCategoryTabs && (
        <div className="category-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'primary'}
            className={`category-tab ${activeCategory === 'primary' ? 'active' : ''}`}
            onClick={() => onSelectCategory('primary')}
          >
            <IconInbox size={19} filled={activeCategory === 'primary'} />
            <span>Primary</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'promotions'}
            className={`category-tab ${activeCategory === 'promotions' ? 'active' : ''}`}
            onClick={() => onSelectCategory('promotions')}
          >
            <IconTag size={19} />
            <span>Promotions</span>
            {counts.promotionsUnread > 0 && (
              <span className="tab-new-badge" style={{ background: 'var(--accent-promo)' }}>
                {counts.promotionsUnread} new
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'social'}
            className={`category-tab ${activeCategory === 'social' ? 'active' : ''}`}
            onClick={() => onSelectCategory('social')}
          >
            <IconPeople size={19} />
            <span>Social</span>
            {counts.socialUnread > 0 && (
              <span className="tab-new-badge" style={{ background: 'var(--accent-social)' }}>
                {counts.socialUnread} new
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'updates'}
            className={`category-tab ${activeCategory === 'updates' ? 'active' : ''}`}
            onClick={() => onSelectCategory('updates')}
          >
            <IconInfo size={19} />
            <span>Updates</span>
            {counts.updatesUnread > 0 && (
              <span className="tab-new-badge" style={{ background: 'var(--accent-updates)' }}>
                {counts.updatesUnread} new
              </span>
            )}
          </button>
        </div>
      )}

      {/* Spam / Trash Banners */}
      {!isSearching && activeView === 'spam' && threads.length > 0 && (
        <div className="folder-banner">
          <span>Messages that have been in Spam more than 30 days will be automatically deleted.</span>
          <button type="button" className="banner-action-btn" onClick={() => onEmptyFolder('spam')}>
            Delete all spam messages now
          </button>
        </div>
      )}
      {!isSearching && activeView === 'trash' && threads.length > 0 && (
        <div className="folder-banner">
          <span>Messages that have been in Trash more than 30 days will be automatically deleted.</span>
          <button type="button" className="banner-action-btn" onClick={() => onEmptyFolder('trash')}>
            Empty Trash now
          </button>
        </div>
      )}

      {/* Email List */}
      <div className={`email-list-pane density-${density}`}>
        {threads.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)' }}>
              {isSearching
                ? 'No messages matched your search'
                : `Your ${activeView === 'inbox' ? activeCategory : activeView} is empty`}
            </div>
            <div style={{ fontSize: '13.5px' }}>
              {isSearching
                ? 'Try clearing filters or searching another keyword.'
                : 'Conversations you receive or move here will appear in this list.'}
            </div>
          </div>
        ) : (
          groupedSections.map((section) => {
            if (section.items.length === 0) return null;
            return (
              <div key={section.key}>
                {section.title && (
                  <div className="inbox-section-header">
                    <span>{section.title}</span>
                    <span>{section.items.length}</span>
                  </div>
                )}
                {section.items.map((thread) => {
                  const isSelected = selectedIds.has(thread.id);
                  const isFocused = focusedRowId === thread.id || openThreadId === thread.id;
                  const senderInfo = getThreadDisplaySender(thread, currentAccountEmail);
                  const latest = getThreadLatestMessage(thread);
                  const attachments = getThreadAllAttachments(thread);

                  return (
                    <div
                      key={thread.id}
                      role="row"
                      tabIndex={0}
                      className={`email-row ${thread.unread ? 'unread' : ''} ${
                        isSelected ? 'selected' : ''
                      } ${isFocused ? 'focused-row' : ''}`}
                      onClick={() => onOpenThread(thread)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') onOpenThread(thread);
                      }}
                    >
                      <div className="row-controls" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="icon-btn icon-btn-xs row-check"
                          title="Select"
                          onClick={() => onToggleSelect(thread.id)}
                        >
                          <IconCheckSquare checked={isSelected} size={18} />
                        </button>

                        <button
                          type="button"
                          className={`icon-btn icon-btn-xs star-btn ${
                            thread.starred ? 'starred' : ''
                          }`}
                          title={thread.starred ? 'Starred' : 'Not starred'}
                          onClick={() => onToggleStar(thread.id)}
                        >
                          <IconStar filled={thread.starred} size={18} />
                        </button>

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
                      </div>

                      <div className="row-sender">
                        <span
                          className={`row-sender-names ${
                            senderInfo.isDraft ? 'row-sender-draft' : ''
                          }`}
                        >
                          {senderInfo.text}
                        </span>
                        {senderInfo.count > 1 && (
                          <span className="row-thread-count">{senderInfo.count}</span>
                        )}
                      </div>

                      <div className="row-content">
                        <div className="row-headline">
                          {(thread.labels || []).map((lid) => {
                            const lbl = labelsMap[lid];
                            if (!lbl) return null;
                            return (
                              <span
                                key={lid}
                                className="label-chip"
                                style={{ background: lbl.bg, color: lbl.text }}
                              >
                                {lbl.name}
                              </span>
                            );
                          })}
                          <span className="row-subject">{thread.subject || '(no subject)'}</span>
                          <span className="row-snippet"> — {thread.snippet}</span>
                        </div>

                        {density === 'default' && attachments.length > 0 && (
                          <div
                            className="row-attachments"
                            onClick={(e) => e.stopPropagation()}
                          >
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
                              <span className="attachment-pill">
                                +{attachments.length - 2} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="row-right">
                        <span
                          className={`row-date ${
                            thread.folder === 'snoozed' ? 'row-snooze-tag' : ''
                          }`}
                        >
                          {thread.folder === 'snoozed' && thread.snoozeUntil
                            ? thread.snoozeUntil.split(',')[0]
                            : latest?.shortDate}
                        </span>

                        <div className="row-hover-actions" onClick={(e) => e.stopPropagation()}>
                          {activeView !== 'archive' && (
                            <button
                              type="button"
                              className="icon-btn icon-btn-xs"
                              title="Archive (e)"
                              onClick={() => onArchiveThreads([thread.id])}
                            >
                              <IconArchive size={17} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="icon-btn icon-btn-xs"
                            title="Delete (#)"
                            onClick={() => onDeleteThreads([thread.id])}
                          >
                            <IconTrash size={17} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-xs"
                            title={thread.unread ? 'Mark as read' : 'Mark as unread'}
                            onClick={() => onMarkReadThreads([thread.id], thread.unread)}
                          >
                            {thread.unread ? (
                              <IconMarkRead size={17} />
                            ) : (
                              <IconMarkUnread size={17} />
                            )}
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-xs"
                            title="Snooze until tomorrow"
                            onClick={() => onSnoozeThreads([thread.id], 'Tomorrow, 8:00 AM')}
                          >
                            <IconClock size={17} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
