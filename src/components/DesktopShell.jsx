import React, { Suspense, lazy, useEffect } from 'react';
import { DEFAULT_PREWARM_URLS, warmExternalLinks } from '../utils/linkPrewarm';
import CompanionPanel from './CompanionPanel';
import EmailList from './EmailList';
import Header from './Header';
import QuickSettings from './QuickSettings';
import Sidebar from './Sidebar';
import ThreadView from './ThreadView';

const loadComposeDock = () => import('./ComposeModal');
const ComposeDock = lazy(loadComposeDock);

export default function DesktopShell({
  sidebarCollapsed,
  onToggleSidebar,
  onCollapseSidebarMobile,
  onGoHome,
  searchQuery,
  onChangeSearch,
  searchInputRef,
  advancedFilters,
  onApplyAdvancedFilters,
  onClearSearch,
  settingsOpen,
  onToggleSettings,
  onCloseSettings,
  onOpenShortcuts,
  accounts,
  currentAccount,
  onSwitchAccount,
  companionTab,
  onSelectCompanionTab,
  onOpenCompanion,
  activeView,
  activeCategory,
  activeLabelId,
  onSelectView,
  onSelectCategory,
  onSelectLabel,
  counts,
  labels,
  labelsMap,
  onCompose,
  onOpenLabelModal,
  onDeleteLabel,
  openThread,
  openThreadId,
  openThreadIndex,
  visibleThreads,
  focusedRowId,
  readingPane,
  density,
  themeId,
  inboxType,
  selectedIds,
  isSearching,
  onChangeDensity,
  onChangeTheme,
  onOpenAllThemes,
  onChangeInboxType,
  onChangeReadingPane,
  onCloseThread,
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
  onToggleSelect,
  onBulkSelectMode,
  onRefresh,
  onMarkAllRead,
  onSimulateIncoming,
  onAddTaskFromEmail,
  onSendInlineReply,
  onPreviewAttachment,
  companionData,
  onAddNote,
  onDeleteNote,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  composeDrafts,
  onUpdateComposeDraft,
  onSendComposeDraft,
  onDiscardComposeDraft,
  onCloseMinimizeSave,
}) {
  const showSplitListAndReader = readingPane !== 'none';
  const showFullThreadOnly = readingPane === 'none' && Boolean(openThread);

  useEffect(() => {
    const prewarm = () => {
      loadComposeDock();
      warmExternalLinks(DEFAULT_PREWARM_URLS);
    };
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(prewarm, { timeout: 300 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timerId = window.setTimeout(prewarm, 150);
    return () => window.clearTimeout(timerId);
  }, []);

  const navigateThread = (delta) => {
    const next = visibleThreads[openThreadIndex + delta];
    if (next) onOpenThread(next);
  };

  return (
    <>
      <Header
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={onToggleSidebar}
        onGoHome={onGoHome}
        searchQuery={searchQuery}
        onChangeSearch={onChangeSearch}
        searchInputRef={searchInputRef}
        advancedFilters={advancedFilters}
        onApplyAdvancedFilters={onApplyAdvancedFilters}
        onClearSearch={onClearSearch}
        onToggleSettings={onToggleSettings}
        settingsOpen={settingsOpen}
        onOpenShortcuts={onOpenShortcuts}
        accounts={accounts}
        currentAccount={currentAccount}
        onSwitchAccount={onSwitchAccount}
        onOpenCompanion={onOpenCompanion}
      />

      <div className="gmail-body">
        {!sidebarCollapsed && (
          <div
            className="mobile-sidebar-backdrop"
            onClick={onCollapseSidebarMobile}
            aria-hidden="true"
          />
        )}
        <Sidebar
          collapsed={sidebarCollapsed}
          activeView={activeView}
          activeLabelId={activeLabelId}
          onSelectView={onSelectView}
          onSelectLabel={onSelectLabel}
          counts={counts}
          labels={labels}
          onCompose={onCompose}
          onOpenLabelModal={onOpenLabelModal}
          onDeleteLabel={onDeleteLabel}
        />

        <div className="gmail-main-wrapper">
          <main className="gmail-surface">
            {showFullThreadOnly ? (
              <ThreadView
                key={openThread?.id || 'full-empty'}
                thread={openThread}
                threadIndex={openThreadIndex}
                totalThreads={visibleThreads.length}
                isSplitPane={false}
                onBack={onCloseThread}
                onNavigateThread={navigateThread}
                onToggleStar={onToggleStar}
                onToggleImportant={onToggleImportant}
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
            ) : (
              <div
                className={`inbox-workspace ${
                  readingPane === 'right'
                    ? 'split-right'
                    : readingPane === 'below'
                    ? 'split-below'
                    : ''
                }`}
              >
                <EmailList
                  key={`${activeView}-${activeCategory}-${activeLabelId || ''}-${currentAccount.id}`}
                  threads={visibleThreads}
                  activeView={activeView}
                  activeCategory={activeCategory}
                  onSelectCategory={onSelectCategory}
                  inboxType={inboxType}
                  density={density}
                  counts={counts}
                  selectedIds={selectedIds}
                  onToggleSelect={onToggleSelect}
                  onBulkSelectMode={onBulkSelectMode}
                  openThreadId={openThreadId}
                  focusedRowId={focusedRowId}
                  onOpenThread={onOpenThread}
                  onToggleStar={onToggleStar}
                  onToggleImportant={onToggleImportant}
                  onArchiveThreads={onArchiveThreads}
                  onDeleteThreads={onDeleteThreads}
                  onMarkReadThreads={onMarkReadThreads}
                  onMarkSpamThreads={onMarkSpamThreads}
                  onRestoreFromSpamOrTrash={onRestoreFromSpamOrTrash}
                  onSnoozeThreads={onSnoozeThreads}
                  onMoveThreads={onMoveThreads}
                  onToggleLabelOnThreads={onToggleLabelOnThreads}
                  onEmptyFolder={onEmptyFolder}
                  onRefresh={onRefresh}
                  onMarkAllRead={onMarkAllRead}
                  onSimulateIncoming={onSimulateIncoming}
                  onPreviewAttachment={onPreviewAttachment}
                  labels={labels}
                  labelsMap={labelsMap}
                  currentAccountEmail={currentAccount.email}
                  isSearching={isSearching}
                  searchQuery={searchQuery}
                  onClearSearch={onClearSearch}
                />

                {showSplitListAndReader && (
                  <ThreadView
                    key={openThread?.id || 'split-empty'}
                    thread={openThread}
                    threadIndex={openThreadIndex}
                    totalThreads={visibleThreads.length}
                    isSplitPane
                    onBack={onCloseThread}
                    onNavigateThread={navigateThread}
                    onToggleStar={onToggleStar}
                    onToggleImportant={onToggleImportant}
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
              </div>
            )}
          </main>

          <QuickSettings
            open={settingsOpen}
            onClose={onCloseSettings}
            density={density}
            onChangeDensity={onChangeDensity}
            themeId={themeId}
            onChangeTheme={onChangeTheme}
            onOpenAllThemes={onOpenAllThemes}
            inboxType={inboxType}
            onChangeInboxType={onChangeInboxType}
            readingPane={readingPane}
            onChangeReadingPane={onChangeReadingPane}
          />

          <CompanionPanel
            activeTab={companionTab}
            onSelectTab={onSelectCompanionTab}
            companionData={companionData}
            onAddNote={onAddNote}
            onDeleteNote={onDeleteNote}
            onAddTask={onAddTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
          />
        </div>
      </div>

      {composeDrafts.length > 0 && (
        <Suspense fallback={null}>
          <ComposeDock
            drafts={composeDrafts}
            onUpdateDraft={onUpdateComposeDraft}
            onSendDraft={onSendComposeDraft}
            onDiscardDraft={onDiscardComposeDraft}
            onCloseMinimizeSave={onCloseMinimizeSave}
          />
        </Suspense>
      )}
    </>
  );
}
