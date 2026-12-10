import React, { Suspense, lazy, useEffect, useState } from 'react';
import { DEFAULT_PREWARM_URLS, warmExternalLinks } from '../../utils/linkPrewarm';
import {
  IconArchive,
  IconArrowBack,
  IconChevronDown,
  IconClose,
  IconGoogleG,
  IconInstallApp,
  IconMailEnvelope,
  IconMarkRead,
  IconMarkUnread,
  IconMeetVideo,
  IconMenu,
  IconMoreVert,
  IconPencil,
  IconTrash,
} from '../Icons';
import MobileEmailList from './MobileEmailList';
import {
  loadMobileComposeSheet,
  loadMobileDrawer,
  loadMobileMeetView,
  loadMobileSearchOverlay,
  loadMobileSettingsSheet,
  loadMobileThreadView,
  preloadMobileInteractiveChunks,
} from './mobileLoaders';

const MobileComposeSheet = lazy(loadMobileComposeSheet);
const MobileDrawer = lazy(loadMobileDrawer);
const MobileMeetView = lazy(loadMobileMeetView);
const MobileSearchOverlay = lazy(loadMobileSearchOverlay);
const MobileSettingsSheet = lazy(loadMobileSettingsSheet);
const MobileThreadView = lazy(loadMobileThreadView);

export default function MobileShell({
  threads,
  visibleThreads,
  openThread,
  activeView,
  activeCategory,
  activeLabelId,
  inboxType,
  density,
  themeId,
  counts,
  labels,
  labelsMap,
  accounts,
  currentAccount,
  selectedIds,
  searchQuery,
  composeDraft,
  companionData,
  canInstall,
  isStandalone,
  onInstallApp,
  onSelectView,
  onSelectInboxCategory,
  onSelectLabel,
  onSwitchAccount,
  onToggleSelect,
  onClearSelection,
  onSelectAllVisible,
  onOpenThread,
  onCloseThread,
  onToggleStar,
  onArchiveThreads,
  onDeleteThreads,
  onMarkReadThreads,
  onMarkSpamThreads,
  onRestoreFromSpamOrTrash,
  onSnoozeThreads,
  onToggleLabelOnThreads,
  onEmptyFolder,
  onPreviewAttachment,
  onOpenCompose,
  onUpdateComposeDraft,
  onSendComposeDraft,
  onDiscardComposeDraft,
  onCloseSaveCompose,
  onSendInlineReply,
  onAddTaskFromEmail,
  onOpenCreateLabel,
  onOpenShortcuts,
  onChangeSearch,
  onChangeTheme,
  onChangeDensity,
  onChangeInboxType,
  onShowToast,
}) {
  const [bottomTab, setBottomTab] = useState('mail'); // 'mail' | 'meet'
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountsExpanded, setAccountsExpanded] = useState(true);
  const [selectionMoreOpen, setSelectionMoreOpen] = useState(false);

  // Preload reader chunk, external certificate links & core mobile overlays after paint
  useEffect(() => {
    let secondaryTimer = null;
    const prewarm = () => {
      loadMobileThreadView();
      warmExternalLinks(DEFAULT_PREWARM_URLS);
      secondaryTimer = window.setTimeout(preloadMobileInteractiveChunks, 250);
    };
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(prewarm, { timeout: 300 });
      return () => {
        window.cancelIdleCallback(idleId);
        if (secondaryTimer) window.clearTimeout(secondaryTimer);
      };
    }
    const timerId = window.setTimeout(prewarm, 120);
    return () => {
      window.clearTimeout(timerId);
      if (secondaryTimer) window.clearTimeout(secondaryTimer);
    };
  }, []);

  const selectedArray = Array.from(selectedIds);
  const hasUnreadSelected = selectedArray.some(
    (id) => threads.find((t) => t.id === id)?.unread
  );
  const activeLabelName = activeLabelId ? labelsMap[activeLabelId]?.name : '';

  return (
    <div className="m-shell">
      {/* Top Bar: Morphs between Floating Search Pill and Multi-Select Action Bar */}
      {selectedIds.size > 0 ? (
        <header className="m-selection-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={onClearSelection}
              aria-label="Cancel selection"
            >
              <IconArrowBack size={21} />
            </button>
            <span style={{ fontSize: '18px', fontWeight: 500 }}>{selectedIds.size}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', position: 'relative' }}>
            <button
              type="button"
              className="icon-btn"
              title="Archive"
              onClick={() => onArchiveThreads(selectedArray)}
            >
              <IconArchive size={20} />
            </button>
            <button
              type="button"
              className="icon-btn"
              title="Delete"
              onClick={() => onDeleteThreads(selectedArray)}
            >
              <IconTrash size={20} />
            </button>
            <button
              type="button"
              className="icon-btn"
              title={hasUnreadSelected ? 'Mark as read' : 'Mark as unread'}
              onClick={() => onMarkReadThreads(selectedArray, hasUnreadSelected)}
            >
              {hasUnreadSelected ? <IconMarkRead size={20} /> : <IconMarkUnread size={20} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              title="More"
              onClick={() => setSelectionMoreOpen((m) => !m)}
            >
              <IconMoreVert size={20} />
            </button>

            {selectionMoreOpen && (
              <div className="popover-menu" style={{ top: '44px', right: '4px', width: '190px' }}>
                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    onSelectAllVisible(visibleThreads);
                    setSelectionMoreOpen(false);
                  }}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    onSnoozeThreads(selectedArray, 'Tomorrow, 8:00 AM');
                    setSelectionMoreOpen(false);
                  }}
                >
                  Snooze until tomorrow
                </button>
                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    onMarkSpamThreads(selectedArray);
                    setSelectionMoreOpen(false);
                  }}
                >
                  Report spam
                </button>
              </div>
            )}
          </div>
        </header>
      ) : (
        <header className="m-search-pill-wrap">
          <div className="m-search-pill">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              <IconMenu size={22} />
            </button>

            {bottomTab === 'mail' ? (
              <button
                type="button"
                className="m-search-pill-trigger"
                onClick={() => setSearchOpen(true)}
              >
                Search in mail
              </button>
            ) : (
              <div className="m-meet-header-title">Meet</div>
            )}

            <button
              type="button"
              className="m-pill-avatar"
              style={{ background: currentAccount.avatarBg }}
              aria-label="Switch demo account"
              onClick={() => setAccountModalOpen(true)}
            >
              {currentAccount.initials}
            </button>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className="m-main-content">
        {bottomTab === 'mail' ? (
          <MobileEmailList
            threads={visibleThreads}
            allThreads={threads}
            accountId={currentAccount.id}
            counts={counts}
            activeView={activeView}
            activeCategory={activeCategory}
            activeLabelName={activeLabelName}
            inboxType={inboxType}
            density={density}
            selectedIds={selectedIds}
            onSelectInboxCategory={onSelectInboxCategory}
            onToggleSelect={onToggleSelect}
            onOpenThread={onOpenThread}
            onToggleStar={onToggleStar}
            onArchiveThread={(id) => onArchiveThreads([id])}
            onDeleteThread={(id) => onDeleteThreads([id])}
            onEmptyFolder={onEmptyFolder}
            onPreviewAttachment={onPreviewAttachment}
            labelsMap={labelsMap}
            currentAccountEmail={currentAccount.email}
          />
        ) : (
          <Suspense fallback={null}>
            <MobileMeetView events={companionData.events} onToast={onShowToast} />
          </Suspense>
        )}
      </main>

      {/* Floating Compose Pill (Mail tab only) */}
      {bottomTab === 'mail' && !openThread && !composeDraft && !searchOpen && (
        <button
          type="button"
          className="m-compose-fab"
          onClick={() => onOpenCompose()}
        >
          <IconPencil size={20} />
          <span>Compose</span>
        </button>
      )}

      {/* Material 3 Bottom Navigation Bar */}
      <nav className="m-bottom-nav" aria-label="Bottom navigation">
        <button
          type="button"
          className={`m-bottom-nav-item ${bottomTab === 'mail' ? 'active' : ''}`}
          onClick={() => setBottomTab('mail')}
        >
          <span className="m-bottom-nav-pill">
            <IconMailEnvelope size={22} filled={bottomTab === 'mail'} />
            {counts.inboxUnread > 0 && (
              <span className="m-bottom-badge">
                {counts.inboxUnread > 99 ? '99+' : counts.inboxUnread}
              </span>
            )}
          </span>
          <span className="m-bottom-nav-label">Mail</span>
        </button>

        <button
          type="button"
          className={`m-bottom-nav-item ${bottomTab === 'meet' ? 'active' : ''}`}
          onClick={() => setBottomTab('meet')}
        >
          <span className="m-bottom-nav-pill">
            <IconMeetVideo size={22} filled={bottomTab === 'meet'} />
          </span>
          <span className="m-bottom-nav-label">Meet</span>
        </button>
      </nav>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <Suspense fallback={null}>
          <MobileDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            activeView={activeView}
            activeCategory={activeCategory}
            activeLabelId={activeLabelId}
            counts={counts}
            labels={labels}
            onSelectInboxCategory={(cat) => {
              setBottomTab('mail');
              onSelectInboxCategory(cat);
            }}
            onSelectView={(view) => {
              setBottomTab('mail');
              onSelectView(view);
            }}
            onSelectLabel={(lid) => {
              setBottomTab('mail');
              onSelectLabel(lid);
            }}
            onOpenCreateLabel={onOpenCreateLabel}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenHelp={onOpenShortcuts}
            canInstall={canInstall}
            onInstallApp={onInstallApp}
          />
        </Suspense>
      )}

      {/* Fullscreen Search Overlay */}
      {searchOpen && (
        <Suspense fallback={null}>
          <MobileSearchOverlay
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            searchQuery={searchQuery}
            onChangeSearch={onChangeSearch}
            threads={visibleThreads}
            selectedIds={selectedIds}
            onToggleSelect={onToggleSelect}
            onOpenThread={onOpenThread}
            onToggleStar={onToggleStar}
            onArchiveThread={(id) => onArchiveThreads([id])}
            onDeleteThread={(id) => onDeleteThreads([id])}
            onPreviewAttachment={onPreviewAttachment}
            labelsMap={labelsMap}
            currentAccountEmail={currentAccount.email}
          />
        </Suspense>
      )}

      {/* Fullscreen Thread Reader */}
      {openThread && (
        <Suspense fallback={<div className="m-fullscreen-sheet" aria-busy="true" />}>
          <MobileThreadView
            key={openThread.id}
            thread={openThread}
            onBack={onCloseThread}
            onToggleStar={onToggleStar}
            onArchive={onArchiveThreads}
            onDelete={onDeleteThreads}
            onMarkUnread={(id) => onMarkReadThreads([id], false)}
            onMarkSpam={onMarkSpamThreads}
            onRestore={onRestoreFromSpamOrTrash}
            onSnooze={onSnoozeThreads}
            onToggleLabel={onToggleLabelOnThreads}
            onAddTaskFromEmail={onAddTaskFromEmail}
            onSendReply={onSendInlineReply}
            onPreviewAttachment={onPreviewAttachment}
            labels={labels}
            labelsMap={labelsMap}
            currentAccount={currentAccount}
            isStandalone={isStandalone}
          />
        </Suspense>
      )}

      {/* Fullscreen Compose Sheet */}
      {composeDraft && (
        <Suspense fallback={null}>
          <MobileComposeSheet
            key={composeDraft.id}
            draft={composeDraft}
            currentAccount={currentAccount}
            onUpdateDraft={onUpdateComposeDraft}
            onSendDraft={onSendComposeDraft}
            onDiscardDraft={onDiscardComposeDraft}
            onCloseSave={onCloseSaveCompose}
          />
        </Suspense>
      )}

      {/* Fullscreen Settings Sheet */}
      {settingsOpen && (
        <Suspense fallback={null}>
          <MobileSettingsSheet
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            themeId={themeId}
            onChangeTheme={onChangeTheme}
            density={density}
            onChangeDensity={onChangeDensity}
            inboxType={inboxType}
            onChangeInboxType={onChangeInboxType}
            canInstall={canInstall}
            isStandalone={isStandalone}
            onInstallApp={onInstallApp}
          />
        </Suspense>
      )}

      {/* Gmail Mobile Account Switcher Modal (matches Google Account Switcher) */}
      {accountModalOpen && (
        <div className="modal-backdrop" onClick={() => setAccountModalOpen(false)}>
          <div className="m-acct-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="m-acct-topbar">
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                onClick={() => setAccountModalOpen(false)}
                aria-label="Close account switcher"
              >
                <IconClose size={22} />
              </button>
            </div>

            <div className="m-acct-card">
              <div className="m-acct-active-row">
                <div className="m-acct-active-avatar-wrap">
                  <div
                    className="m-acct-active-avatar"
                    style={{ background: currentAccount.avatarBg }}
                  >
                    {currentAccount.initials}
                  </div>
                  <span className="m-acct-edit-badge" aria-hidden="true">
                    <IconPencil size={11} />
                  </span>
                </div>

                <div className="m-acct-active-meta">
                  <div className="m-acct-active-name">{currentAccount.name}</div>
                  <div className="m-acct-active-email">{currentAccount.email}</div>
                </div>

                <button
                  type="button"
                  className="m-acct-chevron-btn"
                  aria-label={accountsExpanded ? 'Collapse accounts' : 'Expand accounts'}
                  onClick={() => setAccountsExpanded((e) => !e)}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      transform: accountsExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.16s ease',
                    }}
                  >
                    <IconChevronDown size={18} />
                  </span>
                </button>
              </div>

              <div className="m-acct-manage-wrap">
                <button
                  type="button"
                  className="m-acct-manage-btn"
                  onClick={() => {
                    onShowToast(`Demo account: ${currentAccount.name}`);
                    setAccountModalOpen(false);
                  }}
                >
                  <IconGoogleG size={18} />
                  <span>Manage your Google Account</span>
                </button>
              </div>

              {accountsExpanded && (
                <div className="m-acct-list">
                  {accounts
                    .filter((acc) => acc.id !== currentAccount.id)
                    .map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        className="m-acct-row"
                        onClick={() => {
                          onSwitchAccount(acc.id);
                          setAccountModalOpen(false);
                        }}
                      >
                        <span
                          className="m-acct-row-avatar"
                          style={{
                            background: acc.avatarBg,
                            boxShadow: acc.avatarRing ? `0 0 0 2px ${acc.avatarRing}` : 'none',
                          }}
                        >
                          {acc.initials}
                        </span>
                        <span className="m-acct-row-info">
                          <span className="m-acct-row-name">{acc.name}</span>
                          <span className="m-acct-row-email">{acc.email}</span>
                        </span>
                        <span className="m-acct-row-count">{acc.badgeCount}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>

            {canInstall && (
              <div className="m-acct-footer-actions">
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  onClick={() => {
                    onInstallApp();
                    setAccountModalOpen(false);
                  }}
                >
                  <IconInstallApp size={17} />
                  <span>Install Gmail App</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
