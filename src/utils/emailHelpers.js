import { CATEGORY_BASELINE_BADGES } from '../data/mockEmails';

export function extractEmailAddress(str) {
  if (!str) return '';
  const match = str.match(/<([^>]+)>/);
  return (match ? match[1] : str).trim();
}

export function stripHtml(html) {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
}

const SANITIZE_CACHE = new Map();
const MAX_SANITIZE_CACHE = 200;

export function sanitizeHtml(html) {
  if (!html) return '';
  const cached = SANITIZE_CACHE.get(html);
  if (cached !== undefined) return cached;

  const template = document.createElement('template');
  template.innerHTML = html;
  const blockedTags = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META']);
  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (blockedTags.has(child.tagName)) {
          child.remove();
          continue;
        }
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          const val = attr.value.trim().toLowerCase();
          if (name.startsWith('on') || ((name === 'href' || name === 'src') && val.startsWith('javascript:'))) {
            child.removeAttribute(attr.name);
          }
        }
        walk(child);
      }
    }
  };
  walk(template.content);
  const result = template.innerHTML;
  if (SANITIZE_CACHE.size >= MAX_SANITIZE_CACHE) {
    SANITIZE_CACHE.clear();
  }
  SANITIZE_CACHE.set(html, result);
  return result;
}

export function formatShortTimestamp(date = new Date()) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatFullTimestamp(date = new Date()) {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getThreadDisplaySender(thread, currentAccountEmail) {
  if (thread.folder === 'drafts') {
    return { text: 'Draft', isDraft: true, count: thread.messages.length };
  }
  if (thread.folder === 'sent') {
    const last = thread.messages[thread.messages.length - 1];
    const recipient = thread.draftTo || last?.to || 'Recipient';
    const clean = recipient.split('<')[0].trim() || recipient;
    return { text: `To: ${clean}`, isDraft: false, count: thread.messages.length };
  }
  const names = [];
  for (const m of thread.messages) {
    const label = m.fromEmail === currentAccountEmail ? 'me' : m.fromName;
    if (!names.includes(label)) names.push(label);
  }
  return {
    text: names.join(', '),
    isDraft: false,
    count: thread.messages.length,
  };
}

export function getThreadLatestMessage(thread) {
  return thread.messages[thread.messages.length - 1] || null;
}

export function getThreadAllAttachments(thread) {
  return thread.messages.flatMap((m) => m.attachments || []);
}

export function hasActiveAdvancedFilters(advancedFilters) {
  if (!advancedFilters) return false;
  return Object.entries(advancedFilters).some(([key, val]) => {
    if (key === 'scope') return false;
    return typeof val === 'boolean' ? val : Boolean(String(val || '').trim());
  });
}

export function matchesSearch(thread, query, advancedFilters, labelsMap) {
  const q = (query || '').trim();
  const hasAdv = hasActiveAdvancedFilters(advancedFilters);

  if (!q && !hasAdv) return true;

  const allText = [
    thread.subject,
    thread.snippet,
    ...thread.messages.flatMap((m) => [
      m.fromName,
      m.fromEmail,
      m.to,
      stripHtml(m.bodyHtml),
      ...(m.attachments || []).map((a) => a.name),
    ]),
    ...(thread.labels || []).map((id) => labelsMap[id]?.name || ''),
  ]
    .join(' ')
    .toLowerCase();

  // Check structured advanced filters
  if (advancedFilters) {
    if (advancedFilters.from) {
      const term = advancedFilters.from.toLowerCase();
      const matched = thread.messages.some(
        (m) =>
          m.fromName.toLowerCase().includes(term) ||
          m.fromEmail.toLowerCase().includes(term)
      );
      if (!matched) return false;
    }
    if (advancedFilters.to) {
      const term = advancedFilters.to.toLowerCase();
      const matched = thread.messages.some((m) =>
        (m.to || '').toLowerCase().includes(term)
      );
      if (!matched) return false;
    }
    if (advancedFilters.subject) {
      if (!thread.subject.toLowerCase().includes(advancedFilters.subject.toLowerCase())) {
        return false;
      }
    }
    if (advancedFilters.includes) {
      if (!allText.includes(advancedFilters.includes.toLowerCase())) {
        return false;
      }
    }
    if (advancedFilters.excludes) {
      if (allText.includes(advancedFilters.excludes.toLowerCase())) {
        return false;
      }
    }
    if (advancedFilters.hasAttachment) {
      if (getThreadAllAttachments(thread).length === 0) return false;
    }
    if (advancedFilters.onlyUnread) {
      if (!thread.unread) return false;
    }
  }

  if (!q) return true;

  const tokens = q.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
  for (const rawToken of tokens) {
    const token = rawToken.replace(/^"|"$/g, '').toLowerCase();
    if (token === 'is:unread') {
      if (!thread.unread) return false;
    } else if (token === 'is:read') {
      if (thread.unread) return false;
    } else if (token === 'is:starred') {
      if (!thread.starred) return false;
    } else if (token === 'is:important') {
      if (!thread.important) return false;
    } else if (token === 'has:attachment') {
      if (getThreadAllAttachments(thread).length === 0) return false;
    } else if (token.startsWith('from:')) {
      const val = token.slice(5);
      if (
        val &&
        !thread.messages.some(
          (m) =>
            m.fromName.toLowerCase().includes(val) ||
            m.fromEmail.toLowerCase().includes(val)
        )
      ) {
        return false;
      }
    } else if (token.startsWith('to:')) {
      const val = token.slice(3);
      if (val && !thread.messages.some((m) => (m.to || '').toLowerCase().includes(val))) {
        return false;
      }
    } else if (token.startsWith('subject:')) {
      const val = token.slice(8);
      if (val && !thread.subject.toLowerCase().includes(val)) return false;
    } else if (token.startsWith('label:')) {
      const val = token.slice(6);
      if (
        val &&
        !(thread.labels || []).some((id) =>
          (labelsMap[id]?.name || id).toLowerCase().includes(val)
        )
      ) {
        return false;
      }
    } else if (token.startsWith('in:')) {
      const val = token.slice(3);
      if (val && val !== 'anywhere' && thread.folder !== val) return false;
    } else if (!allText.includes(token)) {
      return false;
    }
  }
  return true;
}

export function getFilteredThreads({
  threads,
  accountId,
  activeView,
  activeCategory,
  activeLabelId,
  inboxType,
  searchQuery,
  advancedFilters,
  labelsMap,
}) {
  const accountThreads = threads.filter((t) => t.accountId === accountId);

  const isSearching =
    Boolean((searchQuery || '').trim()) || hasActiveAdvancedFilters(advancedFilters);

  if (isSearching) {
    const scope = advancedFilters?.scope || 'all';
    return accountThreads.filter((t) => {
      if (scope === 'inbox' && t.folder !== 'inbox') return false;
      if (scope === 'sent' && t.folder !== 'sent') return false;
      if (scope === 'starred' && !t.starred) return false;
      if (scope === 'all' && (t.folder === 'spam' || t.folder === 'trash')) {
        if (!(searchQuery || '').toLowerCase().includes('in:spam') && !(searchQuery || '').toLowerCase().includes('in:trash')) {
          return false;
        }
      }
      return matchesSearch(t, searchQuery, advancedFilters, labelsMap);
    });
  }

  let base = [];
  switch (activeView) {
    case 'all-inboxes':
      base = accountThreads.filter((t) => t.folder === 'inbox');
      break;
    case 'inbox':
      base = accountThreads.filter((t) => t.folder === 'inbox');
      if (inboxType === 'default') {
        base = base.filter((t) => t.category === activeCategory);
      }
      break;
    case 'starred':
      base = accountThreads.filter(
        (t) => t.starred && t.folder !== 'trash' && t.folder !== 'spam'
      );
      break;
    case 'snoozed':
      base = accountThreads.filter((t) => t.folder === 'snoozed');
      break;
    case 'important':
      base = accountThreads.filter(
        (t) => t.important && t.folder !== 'trash' && t.folder !== 'spam'
      );
      break;
    case 'sent':
      base = accountThreads.filter((t) => t.folder === 'sent');
      break;
    case 'drafts':
      base = accountThreads.filter((t) => t.folder === 'drafts');
      break;
    case 'all':
      base = accountThreads.filter((t) => t.folder !== 'spam' && t.folder !== 'trash');
      break;
    case 'spam':
      base = accountThreads.filter((t) => t.folder === 'spam');
      break;
    case 'trash':
      base = accountThreads.filter((t) => t.folder === 'trash');
      break;
    case 'label':
      base = accountThreads.filter(
        (t) =>
          (t.labels || []).includes(activeLabelId) &&
          t.folder !== 'trash' &&
          t.folder !== 'spam'
      );
      break;
    default:
      base = accountThreads;
  }

  return base;
}

export function getFolderCounts(threads, accountId) {
  const mine = threads.filter((t) => t.accountId === accountId);
  const inbox = mine.filter((t) => t.folder === 'inbox');
  const promotionsUnread = inbox.filter((t) => t.category === 'promotions' && t.unread).length;
  const socialUnread = inbox.filter((t) => t.category === 'social' && t.unread).length;
  const updatesUnread = inbox.filter((t) => t.category === 'updates' && t.unread).length;
  const isPersonal = accountId === 'personal-252';

  return {
    inboxUnread: inbox.filter((t) => t.unread).length,
    primaryUnread: inbox.filter((t) => t.category === 'primary' && t.unread).length,
    promotionsUnread,
    socialUnread,
    updatesUnread,
    promotionsBadge:
      promotionsUnread > 0
        ? (isPersonal ? CATEGORY_BASELINE_BADGES.promotions : 0) + promotionsUnread
        : 0,
    socialBadge:
      socialUnread > 0
        ? (isPersonal ? CATEGORY_BASELINE_BADGES.social : 0) + socialUnread
        : 0,
    updatesBadge:
      updatesUnread > 0
        ? (isPersonal ? CATEGORY_BASELINE_BADGES.updates : 0) + updatesUnread
        : 0,
    starredCount: mine.filter((t) => t.starred && t.folder !== 'trash' && t.folder !== 'spam').length,
    snoozedCount: mine.filter((t) => t.folder === 'snoozed').length,
    draftsCount: mine.filter((t) => t.folder === 'drafts').length,
    spamCount: mine.filter((t) => t.folder === 'spam').length,
  };
}
