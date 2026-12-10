import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CompanionPanel from './components/CompanionPanel';
import ComposeDock from './components/ComposeModal';
import EmailList from './components/EmailList';
import Header from './components/Header';
import {
  AttachmentModal,
  LabelModal,
  ShortcutsModal,
  ThemePickerModal,
} from './components/Modals';
import QuickSettings from './components/QuickSettings';
import Sidebar from './components/Sidebar';
import ThreadView from './components/ThreadView';
import MobileShell from './components/mobile/MobileShell';
import {
  DEMO_ACCOUNTS,
  INITIAL_COMPANION_DATA,
  INITIAL_EMAILS,
  INITIAL_LABELS,
} from './data/mockEmails';
import { getThemeById } from './data/themes';
import {
  formatFullTimestamp,
  formatShortTimestamp,
  getFilteredThreads,
  getFolderCounts,
  stripHtml,
} from './utils/emailHelpers';

const STORAGE_KEY = 'gmail_replica_state_v2';

const EMPTY_ADV_FILTERS = {
  from: '',
  to: '',
  subject: '',
  includes: '',
  excludes: '',
  scope: 'all',
  hasAttachment: false,
  onlyUnread: false,
};

const INCOMING_SAMPLES = [
  {
    fromName: 'Priya Patel',
    fromEmail: 'priya.patel@designlab.io',
    avatarColor: '#9334E6',
    subject: 'Quick check: updated dark theme screenshots ready',
    bodyHtml: '<p>Hey Skanda K N!</p><p>Just uploaded the dark-mode comparison cards to our shared folder. Take a peek whenever you have a minute!</p>',
    category: 'primary',
    labels: ['projects'],
  },
  {
    fromName: 'Vercel Platform',
    fromEmail: 'notifications@vercel.example',
    avatarColor: '#111827',
    subject: 'Production deployment succeeded: gmail-webmail-clone',
    bodyHtml: '<p>Your latest Vite bundle compiled in <strong>1.1s</strong> and passed all responsive checks.</p>',
    category: 'updates',
    labels: ['projects'],
  },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [threads, setThreads] = useState(() => saved?.threads || INITIAL_EMAILS);
  const [labels, setLabels] = useState(() => saved?.labels || INITIAL_LABELS);
  const [accountId, setAccountId] = useState(() => saved?.accountId || DEMO_ACCOUNTS[0].id);
  const [themeId, setThemeId] = useState(() => saved?.themeId || 'dark');
  const [density, setDensity] = useState(() => saved?.density || 'default');
  const [inboxType, setInboxType] = useState(() => saved?.inboxType || 'default');
  const [readingPane, setReadingPane] = useState(() => saved?.readingPane || 'none');
  const [companionData, setCompanionData] = useState(
    () => saved?.companionData || INITIAL_COMPANION_DATA
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 900
  );
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 768
  );
  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const [isStandalone, setIsStandalone] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true)
  );

  useEffect(() => {
    const mqSidebar = window.matchMedia('(max-width: 900px)');
    const mqMobile = window.matchMedia('(max-width: 768px)');
    const handleSidebar = (e) => setSidebarCollapsed(e.matches);
    const handleMobile = (e) => setIsMobile(e.matches);

    mqSidebar.addEventListener('change', handleSidebar);
    mqMobile.addEventListener('change', handleMobile);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    const handleAppInstalled = () => {
      setInstallPromptEvent(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mqSidebar.removeEventListener('change', handleSidebar);
      mqMobile.removeEventListener('change', handleMobile);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const [activeView, setActiveView] = useState(() => {
    if (typeof window === 'undefined') return 'inbox';
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'starred' ? 'starred' : 'inbox';
  });
  const [activeCategory, setActiveCategory] = useState('primary');
  const [activeLabelId, setActiveLabelId] = useState(null);
  const [openThreadId, setOpenThreadId] = useState(null);
  const [focusedRowId, setFocusedRowId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  const [searchQuery, setSearchQuery] = useState('');
  const [advancedFilters, setAdvancedFilters] = useState(EMPTY_ADV_FILTERS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [companionTab, setCompanionTab] = useState(null);

  const [composeDrafts, setComposeDrafts] = useState(() => {
    if (typeof window === 'undefined') return [];
    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'compose') {
      return [
        {
          id: `compose-shortcut-${Date.now()}`,
          linkedThreadId: null,
          to: [],
          cc: [],
          subject: '',
          bodyHtml: '',
          attachments: [],
          minimized: false,
          expanded: false,
        },
      ];
    }
    return [];
  });
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [labelModalState, setLabelModalState] = useState({ open: false, editing: null });
  const [previewAttachment, setPreviewAttachment] = useState(null);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const searchInputRef = useRef(null);
  const incomingIndexRef = useRef(0);

  // Persist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          threads,
          labels,
          accountId,
          themeId,
          density,
          inboxType,
          readingPane,
          companionData,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [threads, labels, accountId, themeId, density, inboxType, readingPane, companionData]);

  const currentAccount = useMemo(
    () => DEMO_ACCOUNTS.find((a) => a.id === accountId) || DEMO_ACCOUNTS[0],
    [accountId]
  );

  const currentTheme = useMemo(() => getThemeById(themeId), [themeId]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        isMobile ? currentTheme.vars['--bg-surface'] : currentTheme.vars['--bg-frame']
      );
    }
  }, [currentTheme, isMobile]);

  const labelsMap = useMemo(() => {
    const map = {};
    for (const l of labels) map[l.id] = l;
    return map;
  }, [labels]);

  const counts = useMemo(
    () => getFolderCounts(threads, accountId),
    [threads, accountId]
  );

  const isSearching = useMemo(() => {
    if (searchQuery.trim()) return true;
    return Object.entries(advancedFilters).some(([k, v]) =>
      k === 'scope' ? false : typeof v === 'boolean' ? v : Boolean(String(v || '').trim())
    );
  }, [searchQuery, advancedFilters]);

  const visibleThreads = useMemo(
    () =>
      getFilteredThreads({
        threads,
        accountId,
        activeView,
        activeCategory,
        activeLabelId,
        inboxType,
        searchQuery,
        advancedFilters,
        labelsMap,
      }),
    [
      threads,
      accountId,
      activeView,
      activeCategory,
      activeLabelId,
      inboxType,
      searchQuery,
      advancedFilters,
      labelsMap,
    ]
  );

  const openThread = useMemo(
    () => visibleThreads.find((t) => t.id === openThreadId) || threads.find((t) => t.id === openThreadId) || null,
    [visibleThreads, threads, openThreadId]
  );

  const openThreadIndex = useMemo(
    () => visibleThreads.findIndex((t) => t.id === openThreadId),
    [visibleThreads, openThreadId]
  );

  // Sync page title like real Gmail
  useEffect(() => {
    const viewLabelMap = {
      inbox: counts.inboxUnread > 0 ? `Inbox (${counts.inboxUnread})` : 'Inbox',
      starred: 'Starred',
      snoozed: 'Snoozed',
      important: 'Important',
      sent: 'Sent Mail',
      drafts: 'Drafts',
      all: 'All Mail',
      spam: 'Spam',
      trash: 'Trash',
      label: labelsMap[activeLabelId]?.name || 'Label',
    };
    const prefix = isSearching
      ? `Search results`
      : viewLabelMap[activeView] || 'Inbox';
    document.title = `${prefix} - ${currentAccount.email} - Gmail`;
  }, [activeView, activeLabelId, counts.inboxUnread, currentAccount.email, isSearching, labelsMap]);

  const showToast = useCallback((message, undoSnapshot = null, actionLabel = null, onAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      message,
      undoSnapshot,
      actionLabel,
      onAction,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 5500);
  }, []);

  const handleInstallApp = useCallback(async () => {
    if (!installPromptEvent) return;
    installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice;
    if (outcome === 'accepted') {
      setInstallPromptEvent(null);
      showToast('Gmail app installed.');
    }
  }, [installPromptEvent, showToast]);

  const handleUndoToast = () => {
    if (toast?.undoSnapshot) {
      setThreads(toast.undoSnapshot);
    }
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  };

  // Thread state mutations
  const mutateThreads = useCallback(
    (updater, toastMessage = null, enableUndo = true) => {
      setThreads((prev) => {
        if (toastMessage) {
          showToast(toastMessage, enableUndo ? prev : null);
        }
        return updater(prev);
      });
    },
    [showToast]
  );

  const clearSelectionAndCloseIfNeeded = useCallback(
    (affectedIds) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of affectedIds) next.delete(id);
        return next;
      });
      if (openThreadId && affectedIds.includes(openThreadId) && readingPane === 'none') {
        setOpenThreadId(null);
      }
    },
    [openThreadId, readingPane]
  );

  const handleOpenCompose = useCallback((prefill = null) => {
    const newDraft = {
      id: prefill?.id || `compose-${Date.now()}`,
      linkedThreadId: prefill?.linkedThreadId || null,
      to: prefill?.to || [],
      cc: prefill?.cc || [],
      subject: prefill?.subject || '',
      bodyHtml: prefill?.bodyHtml || '',
      attachments: prefill?.attachments || [],
      minimized: false,
      expanded: false,
    };
    setComposeDrafts((prev) => {
      const existing = prev.find((d) => d.id === newDraft.id);
      if (existing) {
        return prev.map((d) => (d.id === newDraft.id ? { ...d, minimized: false } : d));
      }
      return [...prev.slice(-2), newDraft];
    });
  }, []);

  const handleOpenThread = useCallback(
    (thread) => {
      if (thread.folder === 'drafts') {
        const last = thread.messages[thread.messages.length - 1];
        handleOpenCompose({
          id: `draft-${thread.id}`,
          linkedThreadId: thread.id,
          to: thread.draftTo ? [thread.draftTo] : last?.to ? [last.to] : [],
          subject: thread.subject,
          bodyHtml: last?.bodyHtml || '',
          attachments: last?.attachments || [],
        });
        return;
      }
      setOpenThreadId(thread.id);
      setFocusedRowId(thread.id);
      if (thread.unread) {
        setThreads((prev) =>
          prev.map((t) => (t.id === thread.id ? { ...t, unread: false } : t))
        );
      }
    },
    [handleOpenCompose]
  );

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkSelectMode = (mode, pageThreads) => {
    if (mode === 'none') {
      setSelectedIds(new Set());
      return;
    }
    const matching = pageThreads.filter((t) => {
      if (mode === 'all') return true;
      if (mode === 'read') return !t.unread;
      if (mode === 'unread') return t.unread;
      if (mode === 'starred') return t.starred;
      if (mode === 'unstarred') return !t.starred;
      return false;
    });
    setSelectedIds(new Set(matching.map((t) => t.id)));
  };

  const handleToggleStar = useCallback((id) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t))
    );
  }, []);

  const handleToggleImportant = useCallback((id) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, important: !t.important } : t))
    );
  }, []);

  const handleArchiveThreads = useCallback(
    (ids) => {
      if (!ids.length) return;
      mutateThreads(
        (prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, folder: 'archive' } : t)),
        ids.length === 1 ? 'Conversation archived.' : `${ids.length} conversations archived.`
      );
      clearSelectionAndCloseIfNeeded(ids);
    },
    [mutateThreads, clearSelectionAndCloseIfNeeded]
  );

  const handleDeleteThreads = useCallback(
    (ids) => {
      if (!ids.length) return;
      if (activeView === 'trash') {
        mutateThreads(
          (prev) => prev.filter((t) => !ids.includes(t.id)),
          ids.length === 1
            ? 'Conversation deleted forever.'
            : `${ids.length} conversations deleted forever.`
        );
      } else {
        mutateThreads(
          (prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, folder: 'trash' } : t)),
          ids.length === 1
            ? 'Conversation moved to Trash.'
            : `${ids.length} conversations moved to Trash.`
        );
      }
      clearSelectionAndCloseIfNeeded(ids);
    },
    [activeView, mutateThreads, clearSelectionAndCloseIfNeeded]
  );

  const handleMarkReadThreads = useCallback((ids, markAsRead) => {
    setThreads((prev) =>
      prev.map((t) => (ids.includes(t.id) ? { ...t, unread: !markAsRead } : t))
    );
    showToast(
      markAsRead ? 'Marked as read.' : 'Marked as unread.'
    );
  }, [showToast]);

  const handleMarkSpamThreads = useCallback(
    (ids) => {
      mutateThreads(
        (prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, folder: 'spam' } : t)),
        ids.length === 1
          ? 'Conversation marked as spam.'
          : `${ids.length} conversations marked as spam.`
      );
      clearSelectionAndCloseIfNeeded(ids);
    },
    [mutateThreads, clearSelectionAndCloseIfNeeded]
  );

  const handleRestoreFromSpamOrTrash = useCallback(
    (ids) => {
      mutateThreads(
        (prev) => prev.map((t) => (ids.includes(t.id) ? { ...t, folder: 'inbox' } : t)),
        'Conversation moved to Inbox.'
      );
      clearSelectionAndCloseIfNeeded(ids);
    },
    [mutateThreads, clearSelectionAndCloseIfNeeded]
  );

  const handleSnoozeThreads = useCallback(
    (ids, preset) => {
      mutateThreads(
        (prev) =>
          prev.map((t) =>
            ids.includes(t.id) ? { ...t, folder: 'snoozed', snoozeUntil: preset } : t
          ),
        `Snoozed until ${preset}.`
      );
      clearSelectionAndCloseIfNeeded(ids);
    },
    [mutateThreads, clearSelectionAndCloseIfNeeded]
  );

  const handleMoveThreads = useCallback(
    (ids, folder, category = null) => {
      mutateThreads(
        (prev) =>
          prev.map((t) =>
            ids.includes(t.id)
              ? { ...t, folder, category: category || t.category }
              : t
          ),
        `Moved to ${category || folder}.`
      );
      clearSelectionAndCloseIfNeeded(ids);
    },
    [mutateThreads, clearSelectionAndCloseIfNeeded]
  );

  const handleToggleLabelOnThreads = useCallback((ids, labelId) => {
    setThreads((prev) => {
      const allHave = ids.every((id) => prev.find((t) => t.id === id)?.labels?.includes(labelId));
      return prev.map((t) => {
        if (!ids.includes(t.id)) return t;
        const cur = t.labels || [];
        const next = allHave
          ? cur.filter((l) => l !== labelId)
          : cur.includes(labelId)
          ? cur
          : [...cur, labelId];
        return { ...t, labels: next };
      });
    });
  }, []);

  const handleEmptyFolder = (folderName) => {
    mutateThreads(
      (prev) =>
        prev.filter((t) => !(t.accountId === accountId && t.folder === folderName)),
      `Cleared all messages in ${folderName}.`
    );
    setSelectedIds(new Set());
  };

  const handleMarkAllRead = (ids) => {
    setThreads((prev) =>
      prev.map((t) => (ids.includes(t.id) ? { ...t, unread: false } : t))
    );
    showToast('All visible conversations marked as read.');
  };

  const handleSimulateIncoming = () => {
    const sample = INCOMING_SAMPLES[incomingIndexRef.current % INCOMING_SAMPLES.length];
    incomingIndexRef.current += 1;
    const now = new Date();
    const newThread = {
      id: `msg-in-${Date.now()}`,
      accountId,
      folder: 'inbox',
      category: sample.category,
      unread: true,
      starred: false,
      important: true,
      labels: sample.labels,
      subject: sample.subject,
      snippet: stripHtml(sample.bodyHtml),
      smartReplies: ['Thanks for the update!', 'Got it, reviewing now.'],
      messages: [
        {
          id: `m-in-${Date.now()}`,
          fromName: sample.fromName,
          fromEmail: sample.fromEmail,
          to: `${currentAccount.name} <${currentAccount.email}>`,
          timestamp: formatFullTimestamp(now),
          relativeTime: 'Just now',
          shortDate: formatShortTimestamp(now),
          avatarColor: sample.avatarColor,
          bodyHtml: sample.bodyHtml,
          attachments: [],
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    showToast(`New message from ${sample.fromName}`);
  };

  // Compose handlers
  const handleUpdateComposeDraft = (draftId, patch) => {
    setComposeDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, ...patch } : d))
    );
  };

  const handleSaveAndCloseCompose = (draft) => {
    const hasContent =
      draft.to.length > 0 ||
      draft.subject.trim() ||
      stripHtml(draft.bodyHtml).trim() ||
      draft.attachments.length > 0;

    if (hasContent) {
      const now = new Date();
      const snippet = stripHtml(draft.bodyHtml) || '(draft)';
      const draftThread = {
        id: draft.linkedThreadId || `msg-draft-${Date.now()}`,
        accountId,
        folder: 'drafts',
        category: 'primary',
        unread: false,
        starred: false,
        important: false,
        labels: [],
        draftTo: draft.to.join(', '),
        subject: draft.subject || '(no subject)',
        snippet,
        smartReplies: [],
        messages: [
          {
            id: `m-draft-${Date.now()}`,
            fromName: currentAccount.name,
            fromEmail: currentAccount.email,
            to: draft.to.join(', '),
            timestamp: formatFullTimestamp(now),
            relativeTime: 'Just now',
            shortDate: formatShortTimestamp(now),
            avatarColor: currentAccount.avatarBg,
            bodyHtml: draft.bodyHtml || '<p></p>',
            attachments: draft.attachments || [],
          },
        ],
      };

      setThreads((prev) => {
        const exists = prev.some((t) => t.id === draftThread.id);
        return exists
          ? prev.map((t) => (t.id === draftThread.id ? draftThread : t))
          : [draftThread, ...prev];
      });
      showToast('Draft saved.');
    }

    setComposeDrafts((prev) => prev.filter((d) => d.id !== draft.id));
  };

  const handleDiscardComposeDraft = (draftId) => {
    const target = composeDrafts.find((d) => d.id === draftId);
    if (target?.linkedThreadId) {
      setThreads((prev) => prev.filter((t) => t.id !== target.linkedThreadId));
    }
    setComposeDrafts((prev) => prev.filter((d) => d.id !== draftId));
    showToast('Draft discarded.');
  };

  const handleSendComposeDraft = (draft) => {
    const now = new Date();
    const sentId = `msg-sent-${Date.now()}`;
    const snippet = stripHtml(draft.bodyHtml) || '(no content)';
    const toStr = draft.to.join(', ');
    const baseMsg = {
      id: `m-sent-${Date.now()}`,
      fromName: currentAccount.name,
      fromEmail: currentAccount.email,
      to: toStr,
      timestamp: formatFullTimestamp(now),
      relativeTime: 'Just now',
      shortDate: formatShortTimestamp(now),
      avatarColor: currentAccount.avatarBg,
      bodyHtml: draft.bodyHtml || '<p></p>',
      attachments: draft.attachments || [],
    };

    const newSentThread = {
      id: sentId,
      accountId,
      folder: draft.scheduledTime ? 'snoozed' : 'sent',
      snoozeUntil: draft.scheduledTime || undefined,
      category: 'primary',
      unread: false,
      starred: false,
      important: false,
      labels: [],
      draftTo: toStr,
      subject: draft.subject || '(no subject)',
      snippet,
      smartReplies: [],
      messages: [baseMsg],
    };

    setThreads((prev) => {
      let next = prev.filter((t) => t.id !== draft.linkedThreadId);
      next = [newSentThread, ...next];

      // Also deliver to matching demo account inbox if addressed to one of the demo emails!
      for (const acc of DEMO_ACCOUNTS) {
        if (
          !draft.scheduledTime &&
          draft.to.some((r) => r.toLowerCase().includes(acc.email.toLowerCase()))
        ) {
          next = [
            {
              ...newSentThread,
              id: `msg-delivered-${Date.now()}-${acc.id}`,
              accountId: acc.id,
              folder: 'inbox',
              unread: true,
              messages: [{ ...baseMsg, id: `m-del-${Date.now()}-${acc.id}` }],
            },
            ...next,
          ];
        }
      }
      return next;
    });

    setComposeDrafts((prev) => prev.filter((d) => d.id !== draft.id));
    showToast(
      draft.scheduledTime
        ? `Message scheduled for ${draft.scheduledTime}.`
        : 'Message sent.',
      null,
      'View message',
      () => {
        setActiveView(draft.scheduledTime ? 'snoozed' : 'sent');
        setOpenThreadId(sentId);
      }
    );
  };

  const handleSendInlineReply = ({ threadId, mode, to, bodyHtml }) => {
    const now = new Date();
    const replyMsg = {
      id: `m-rep-${Date.now()}`,
      fromName: currentAccount.name,
      fromEmail: currentAccount.email,
      to: mode === 'forward' ? to || 'recipient@example.com' : 'Thread participants',
      timestamp: formatFullTimestamp(now),
      relativeTime: 'Just now',
      shortDate: formatShortTimestamp(now),
      avatarColor: currentAccount.avatarBg,
      bodyHtml,
      attachments: [],
    };
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              snippet: stripHtml(bodyHtml),
              messages: [...t.messages, replyMsg],
            }
          : t
      )
    );
    showToast(mode === 'forward' ? 'Message forwarded.' : 'Reply sent.');
  };

  // Labels CRUD
  const handleSaveLabel = (labelData) => {
    if (labelData.id) {
      setLabels((prev) =>
        prev.map((l) => (l.id === labelData.id ? { ...l, ...labelData } : l))
      );
      showToast(`Label "${labelData.name}" updated.`);
    } else {
      const id = `lbl-${Date.now()}`;
      setLabels((prev) => [...prev, { ...labelData, id }]);
      showToast(`Label "${labelData.name}" created.`);
    }
  };

  const handleDeleteLabel = (labelId) => {
    setLabels((prev) => prev.filter((l) => l.id !== labelId));
    setThreads((prev) =>
      prev.map((t) => ({
        ...t,
        labels: (t.labels || []).filter((id) => id !== labelId),
      }))
    );
    if (activeView === 'label' && activeLabelId === labelId) {
      setActiveView('inbox');
      setActiveLabelId(null);
    }
    showToast('Label removed.');
  };

  // Companion handlers
  const handleAddNote = (title, text) => {
    setCompanionData((prev) => ({
      ...prev,
      notes: [{ id: `note-${Date.now()}`, title, text, color: '#FEF7E0' }, ...prev.notes],
    }));
  };

  const handleDeleteNote = (id) => {
    setCompanionData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleAddTask = (title) => {
    setCompanionData((prev) => ({
      ...prev,
      tasks: [{ id: `task-${Date.now()}`, title, done: false }, ...prev.tasks],
    }));
  };

  const handleAddTaskFromEmail = (thread) => {
    handleAddTask(thread.subject);
    setCompanionTab('tasks');
    showToast('Added email to Tasks.');
  };

  const handleToggleTask = (id) => {
    setCompanionData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleDeleteTask = (id) => {
    setCompanionData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setThreads(INITIAL_EMAILS);
    setLabels(INITIAL_LABELS);
    setCompanionData(INITIAL_COMPANION_DATA);
    setActiveView('inbox');
    setActiveCategory('primary');
    setOpenThreadId(null);
    setSelectedIds(new Set());
    setSearchQuery('');
    setAdvancedFilters(EMPTY_ADV_FILTERS);
    showToast('Demo mailbox restored to default state.');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (e.key === 'Escape') {
        if (previewAttachment) setPreviewAttachment(null);
        else if (shortcutsOpen) setShortcutsOpen(false);
        else if (themeModalOpen) setThemeModalOpen(false);
        else if (labelModalState.open) setLabelModalState({ open: false, editing: null });
        else if (openThreadId && readingPane === 'none') setOpenThreadId(null);
        else if (selectedIds.size > 0) setSelectedIds(new Set());
        return;
      }

      if (isTyping) return;

      if (e.key === 'c') {
        e.preventDefault();
        handleOpenCompose();
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((s) => !s);
      } else if (e.key === 'j' || e.key === 'ArrowDown') {
        if (visibleThreads.length === 0) return;
        e.preventDefault();
        const idx = visibleThreads.findIndex((t) => t.id === (focusedRowId || openThreadId));
        const nextIdx = Math.min(visibleThreads.length - 1, idx + 1);
        setFocusedRowId(visibleThreads[nextIdx].id);
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        if (visibleThreads.length === 0) return;
        e.preventDefault();
        const idx = visibleThreads.findIndex((t) => t.id === (focusedRowId || openThreadId));
        const prevIdx = Math.max(0, idx <= 0 ? 0 : idx - 1);
        setFocusedRowId(visibleThreads[prevIdx].id);
      } else if (e.key === 'Enter' && !openThreadId && focusedRowId) {
        const targetThread = visibleThreads.find((t) => t.id === focusedRowId);
        if (targetThread) handleOpenThread(targetThread);
      } else if (e.key === 's') {
        const targetId = openThreadId || focusedRowId;
        if (targetId) handleToggleStar(targetId);
      } else if (e.key === 'e') {
        const targetId = openThreadId || focusedRowId;
        if (targetId) handleArchiveThreads([targetId]);
      } else if (e.key === '#') {
        const targetId = openThreadId || focusedRowId;
        if (targetId) handleDeleteThreads([targetId]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    previewAttachment,
    shortcutsOpen,
    themeModalOpen,
    labelModalState.open,
    openThreadId,
    readingPane,
    selectedIds.size,
    visibleThreads,
    focusedRowId,
    handleOpenCompose,
    handleOpenThread,
    handleToggleStar,
    handleArchiveThreads,
    handleDeleteThreads,
  ]);

  const showSplitListAndReader = readingPane !== 'none';
  const showFullThreadOnly = readingPane === 'none' && Boolean(openThread);

  return (
    <div
      className={`gmail-app ${currentTheme.hasBackdrop ? 'has-backdrop' : ''}`}
      style={currentTheme.vars}
    >
      {isMobile ? (
        <MobileShell
          threads={threads}
          visibleThreads={visibleThreads}
          openThread={openThread}
          activeView={activeView}
          activeCategory={activeCategory}
          activeLabelId={activeLabelId}
          inboxType={inboxType}
          density={density}
          themeId={themeId}
          counts={counts}
          labels={labels}
          labelsMap={labelsMap}
          accounts={DEMO_ACCOUNTS}
          currentAccount={currentAccount}
          selectedIds={selectedIds}
          searchQuery={searchQuery}
          composeDraft={composeDrafts[composeDrafts.length - 1] || null}
          companionData={companionData}
          canInstall={Boolean(installPromptEvent)}
          isStandalone={isStandalone}
          onInstallApp={handleInstallApp}
          onSelectView={(view) => {
            setActiveView(view);
            setActiveLabelId(null);
            setOpenThreadId(null);
            setSelectedIds(new Set());
            setSearchQuery('');
            setAdvancedFilters(EMPTY_ADV_FILTERS);
          }}
          onSelectInboxCategory={(cat) => {
            setActiveView('inbox');
            setActiveCategory(cat);
            setActiveLabelId(null);
            setOpenThreadId(null);
            setSelectedIds(new Set());
            setSearchQuery('');
          }}
          onSelectLabel={(lid) => {
            setActiveView('label');
            setActiveLabelId(lid);
            setOpenThreadId(null);
            setSelectedIds(new Set());
            setSearchQuery('');
          }}
          onSwitchAccount={(id) => {
            setAccountId(id);
            setOpenThreadId(null);
            setSelectedIds(new Set());
            setActiveView('inbox');
            setActiveCategory('primary');
          }}
          onResetDemoData={handleResetDemoData}
          onToggleSelect={handleToggleSelect}
          onClearSelection={() => setSelectedIds(new Set())}
          onSelectAllVisible={(items) => handleBulkSelectMode('all', items)}
          onOpenThread={handleOpenThread}
          onCloseThread={() => setOpenThreadId(null)}
          onToggleStar={handleToggleStar}
          onArchiveThreads={handleArchiveThreads}
          onDeleteThreads={handleDeleteThreads}
          onMarkReadThreads={handleMarkReadThreads}
          onMarkSpamThreads={handleMarkSpamThreads}
          onRestoreFromSpamOrTrash={handleRestoreFromSpamOrTrash}
          onSnoozeThreads={handleSnoozeThreads}
          onToggleLabelOnThreads={handleToggleLabelOnThreads}
          onEmptyFolder={handleEmptyFolder}
          onRefresh={() => showToast('Inbox up to date.')}
          onSimulateIncoming={handleSimulateIncoming}
          onPreviewAttachment={setPreviewAttachment}
          onOpenCompose={handleOpenCompose}
          onUpdateComposeDraft={handleUpdateComposeDraft}
          onSendComposeDraft={handleSendComposeDraft}
          onDiscardComposeDraft={handleDiscardComposeDraft}
          onCloseSaveCompose={handleSaveAndCloseCompose}
          onSendInlineReply={handleSendInlineReply}
          onAddTaskFromEmail={handleAddTaskFromEmail}
          onOpenCreateLabel={() => setLabelModalState({ open: true, editing: null })}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onChangeSearch={setSearchQuery}
          onChangeTheme={setThemeId}
          onChangeDensity={setDensity}
          onChangeInboxType={setInboxType}
          onShowToast={showToast}
        />
      ) : (
        <>
          <Header
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        onGoHome={() => {
          setActiveView('inbox');
          setActiveCategory('primary');
          setOpenThreadId(null);
          setSearchQuery('');
          setAdvancedFilters(EMPTY_ADV_FILTERS);
        }}
        searchQuery={searchQuery}
        onChangeSearch={(val) => {
          setSearchQuery(val);
          if (readingPane === 'none') setOpenThreadId(null);
        }}
        searchInputRef={searchInputRef}
        advancedFilters={advancedFilters}
        onApplyAdvancedFilters={(filters) => {
          setAdvancedFilters(filters);
          if (readingPane === 'none') setOpenThreadId(null);
        }}
        onClearSearch={() => {
          setSearchQuery('');
          setAdvancedFilters(EMPTY_ADV_FILTERS);
        }}
        onToggleSettings={() => {
          setSettingsOpen((s) => !s);
          if (!settingsOpen) setCompanionTab(null);
        }}
        settingsOpen={settingsOpen}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        accounts={DEMO_ACCOUNTS}
        currentAccount={currentAccount}
        onSwitchAccount={(id) => {
          setAccountId(id);
          setOpenThreadId(null);
          setSelectedIds(new Set());
          setActiveView('inbox');
          setActiveCategory('primary');
        }}
        onResetDemoData={handleResetDemoData}
        onOpenCompanion={(tab) => {
          setCompanionTab(tab);
          setSettingsOpen(false);
        }}
      />

      <div className="gmail-body">
        {!sidebarCollapsed && (
          <div
            className="mobile-sidebar-backdrop"
            onClick={() => setSidebarCollapsed(true)}
            aria-hidden="true"
          />
        )}
        <Sidebar
          collapsed={sidebarCollapsed}
          activeView={activeView}
          activeLabelId={activeLabelId}
          onSelectView={(view) => {
            setActiveView(view);
            setActiveLabelId(null);
            setOpenThreadId(null);
            setSelectedIds(new Set());
            setSearchQuery('');
            setAdvancedFilters(EMPTY_ADV_FILTERS);
            if (window.innerWidth <= 900) setSidebarCollapsed(true);
          }}
          onSelectLabel={(lid) => {
            setActiveView('label');
            setActiveLabelId(lid);
            setOpenThreadId(null);
            setSelectedIds(new Set());
            setSearchQuery('');
            if (window.innerWidth <= 900) setSidebarCollapsed(true);
          }}
          counts={counts}
          labels={labels}
          onCompose={() => handleOpenCompose()}
          onOpenLabelModal={(editing) =>
            setLabelModalState({ open: true, editing })
          }
          onDeleteLabel={handleDeleteLabel}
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
                onBack={() => setOpenThreadId(null)}
                onNavigateThread={(delta) => {
                  const next = visibleThreads[openThreadIndex + delta];
                  if (next) handleOpenThread(next);
                }}
                onToggleStar={handleToggleStar}
                onToggleImportant={handleToggleImportant}
                onArchive={handleArchiveThreads}
                onDelete={handleDeleteThreads}
                onMarkUnread={(id) => handleMarkReadThreads([id], false)}
                onMarkSpam={handleMarkSpamThreads}
                onRestore={handleRestoreFromSpamOrTrash}
                onSnooze={handleSnoozeThreads}
                onToggleLabel={handleToggleLabelOnThreads}
                onAddTaskFromEmail={handleAddTaskFromEmail}
                onSendReply={handleSendInlineReply}
                onPreviewAttachment={setPreviewAttachment}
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
                  key={`${activeView}-${activeCategory}-${activeLabelId || ''}-${accountId}`}
                  threads={visibleThreads}
                  activeView={activeView}
                  activeCategory={activeCategory}
                  onSelectCategory={(cat) => {
                    setActiveCategory(cat);
                    setSelectedIds(new Set());
                  }}
                  inboxType={inboxType}
                  density={density}
                  counts={counts}
                  selectedIds={selectedIds}
                  onToggleSelect={handleToggleSelect}
                  onBulkSelectMode={handleBulkSelectMode}
                  openThreadId={openThreadId}
                  focusedRowId={focusedRowId}
                  onOpenThread={handleOpenThread}
                  onToggleStar={handleToggleStar}
                  onToggleImportant={handleToggleImportant}
                  onArchiveThreads={handleArchiveThreads}
                  onDeleteThreads={handleDeleteThreads}
                  onMarkReadThreads={handleMarkReadThreads}
                  onMarkSpamThreads={handleMarkSpamThreads}
                  onRestoreFromSpamOrTrash={handleRestoreFromSpamOrTrash}
                  onSnoozeThreads={handleSnoozeThreads}
                  onMoveThreads={handleMoveThreads}
                  onToggleLabelOnThreads={handleToggleLabelOnThreads}
                  onEmptyFolder={handleEmptyFolder}
                  onRefresh={() => showToast('Inbox up to date.')}
                  onMarkAllRead={handleMarkAllRead}
                  onSimulateIncoming={handleSimulateIncoming}
                  onPreviewAttachment={setPreviewAttachment}
                  labels={labels}
                  labelsMap={labelsMap}
                  currentAccountEmail={currentAccount.email}
                  isSearching={isSearching}
                  searchQuery={searchQuery}
                  onClearSearch={() => {
                    setSearchQuery('');
                    setAdvancedFilters(EMPTY_ADV_FILTERS);
                  }}
                />

                {showSplitListAndReader && (
                  <ThreadView
                    key={openThread?.id || 'split-empty'}
                    thread={openThread}
                    threadIndex={openThreadIndex}
                    totalThreads={visibleThreads.length}
                    isSplitPane
                    onBack={() => setOpenThreadId(null)}
                    onNavigateThread={(delta) => {
                      const next = visibleThreads[openThreadIndex + delta];
                      if (next) handleOpenThread(next);
                    }}
                    onToggleStar={handleToggleStar}
                    onToggleImportant={handleToggleImportant}
                    onArchive={handleArchiveThreads}
                    onDelete={handleDeleteThreads}
                    onMarkUnread={(id) => handleMarkReadThreads([id], false)}
                    onMarkSpam={handleMarkSpamThreads}
                    onRestore={handleRestoreFromSpamOrTrash}
                    onSnooze={handleSnoozeThreads}
                    onToggleLabel={handleToggleLabelOnThreads}
                    onAddTaskFromEmail={handleAddTaskFromEmail}
                    onSendReply={handleSendInlineReply}
                    onPreviewAttachment={setPreviewAttachment}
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
            onClose={() => setSettingsOpen(false)}
            density={density}
            onChangeDensity={setDensity}
            themeId={themeId}
            onChangeTheme={setThemeId}
            onOpenAllThemes={() => setThemeModalOpen(true)}
            inboxType={inboxType}
            onChangeInboxType={setInboxType}
            readingPane={readingPane}
            onChangeReadingPane={setReadingPane}
          />

          <CompanionPanel
            activeTab={companionTab}
            onSelectTab={(tab) => {
              setCompanionTab(tab);
              if (tab) setSettingsOpen(false);
            }}
            companionData={companionData}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
          />
        </div>
      </div>

          <ComposeDock
            drafts={composeDrafts}
            onUpdateDraft={handleUpdateComposeDraft}
            onSendDraft={handleSendComposeDraft}
            onDiscardDraft={handleDiscardComposeDraft}
            onCloseMinimizeSave={handleSaveAndCloseCompose}
          />
        </>
      )}

      {/* Modals */}
      <ThemePickerModal
        open={themeModalOpen}
        currentThemeId={themeId}
        onSelectTheme={setThemeId}
        onClose={() => setThemeModalOpen(false)}
      />

      <LabelModal
        key={`${labelModalState.editing?.id || 'new'}-${labelModalState.open}`}
        open={labelModalState.open}
        editingLabel={labelModalState.editing}
        onSave={handleSaveLabel}
        onClose={() => setLabelModalState({ open: false, editing: null })}
      />

      <AttachmentModal
        attachment={previewAttachment}
        onClose={() => setPreviewAttachment(null)}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      {/* Gmail Snackbar Toast */}
      {toast && (
        <div className="gmail-toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.undoSnapshot && (
            <button type="button" className="toast-action" onClick={handleUndoToast}>
              Undo
            </button>
          )}
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.onAction();
                setToast(null);
              }}
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            style={{ opacity: 0.75, fontSize: '15px' }}
            onClick={() => setToast(null)}
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
