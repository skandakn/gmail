import React, { useState } from 'react';
import {
  IconArchive,
  IconArrowBack,
  IconClose,
  IconInbox,
  IconInstallApp,
  IconMarkRead,
  IconMarkUnread,
  IconMeetVideo,
  IconMenu,
  IconMoreVert,
  IconPencil,
  IconTrash,
} from '../Icons';
import MobileComposeSheet from './MobileComposeSheet';
import MobileDrawer from './MobileDrawer';
import MobileEmailList from './MobileEmailList';
import MobileMeetView from './MobileMeetView';
import MobileSearchOverlay from './MobileSearchOverlay';
import MobileSettingsSheet from './MobileSettingsSheet';
import MobileThreadView from './MobileThreadView';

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
  onResetDemoData,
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
  onRefresh,
  onSimulateIncoming,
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
  const [selectionMoreOpen, setSelectionMoreOpen] = useState(false);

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
            onRefresh={onRefresh}
            onSimulateIncoming={onSimulateIncoming}
            onPreviewAttachment={onPreviewAttachment}
            labelsMap={labelsMap}
            currentAccountEmail={currentAccount.email}
          />
        ) : (
          <MobileMeetView events={companionData.events} onToast={onShowToast} />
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
            <IconInbox size={22} filled={bottomTab === 'mail'} />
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

      {/* Fullscreen Search Overlay */}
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

      {/* Fullscreen Thread Reader */}
      {openThread && (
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
        />
      )}

      {/* Fullscreen Compose Sheet */}
      {composeDraft && (
        <MobileComposeSheet
          key={composeDraft.id}
          draft={composeDraft}
          currentAccount={currentAccount}
          onUpdateDraft={onUpdateComposeDraft}
          onSendDraft={onSendComposeDraft}
          onDiscardDraft={onDiscardComposeDraft}
          onCloseSave={onCloseSaveCompose}
        />
      )}

      {/* Fullscreen Settings Sheet */}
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
        onResetDemoData={onResetDemoData}
      />

      {/* Gmail Mobile Centered Account Switcher Modal */}
      {accountModalOpen && (
        <div className="modal-backdrop" onClick={() => setAccountModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: '350px', borderRadius: '24px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 6px' }}>
              <button type="button" className="icon-btn icon-btn-xs" onClick={() => setAccountModalOpen(false)}>
                <IconClose size={20} />
              </button>
              <span style={{ fontWeight: 600, fontSize: '16px' }}>Demo Account</span>
              <span style={{ width: '28px' }} />
            </div>

            <div style={{ padding: '10px 18px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: currentAccount.avatarBg,
                    color: '#fff',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                  }}
                >
                  {currentAccount.initials}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px' }}>{currentAccount.name}</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{currentAccount.email}</div>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Cloud storage: {currentAccount.storageUsedGb} GB of {currentAccount.storageTotalGb} GB used
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    className="popover-item"
                    style={{ borderRadius: '10px', padding: '10px' }}
                    onClick={() => {
                      onSwitchAccount(acc.id);
                      setAccountModalOpen(false);
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          background: acc.avatarBg,
                          color: '#fff',
                          fontSize: '12px',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {acc.initials}
                      </span>
                      <span>
                        <div style={{ fontSize: '13.5px', fontWeight: 500 }}>{acc.name}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{acc.email}</div>
                      </span>
                    </span>
                    {acc.id === currentAccount.id && <span>✓</span>}
                  </button>
                ))}
              </div>

              {canInstall && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%', marginTop: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  onClick={() => {
                    onInstallApp();
                    setAccountModalOpen(false);
                  }}
                >
                  <IconInstallApp size={17} />
                  <span>Install Gmail App</span>
                </button>
              )}

              <button
                type="button"
                className="btn-text"
                style={{ width: '100%', marginTop: '6px' }}
                onClick={() => {
                  onResetDemoData();
                  setAccountModalOpen(false);
                }}
              >
                Reset demo emails
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
