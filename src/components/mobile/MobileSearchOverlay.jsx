import React from 'react';
import { IconArrowBack, IconAttach, IconClose, IconSearch, IconStar } from '../Icons';
import MobileEmailRow from './MobileEmailRow';

const RECENT_MOBILE_SEARCHES = ['Infosys Springboard', 'Git & GitHub', 'is:unread', 'Unstop'];

export default function MobileSearchOverlay({
  open,
  onClose,
  searchQuery,
  onChangeSearch,
  threads,
  selectedIds,
  onToggleSelect,
  onOpenThread,
  onToggleStar,
  onArchiveThread,
  onDeleteThread,
  onPreviewAttachment,
  labelsMap,
  currentAccountEmail,
}) {
  if (!open) return null;

  const toggleToken = (token) => {
    const tokens = searchQuery.trim() ? searchQuery.trim().split(/\s+/) : [];
    const exists = tokens.some((t) => t.toLowerCase() === token.toLowerCase());
    const next = exists
      ? tokens.filter((t) => t.toLowerCase() !== token.toLowerCase()).join(' ')
      : [...tokens, token].join(' ');
    onChangeSearch(next);
  };

  return (
    <div className="m-search-overlay" role="dialog" aria-label="Search in mail">
      <div className="m-search-bar-top">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back"
          onClick={() => {
            onChangeSearch('');
            onClose();
          }}
        >
          <IconArrowBack size={21} />
        </button>
        <input
          type="text"
          autoFocus
          className="m-search-input"
          placeholder="Search in mail"
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="icon-btn"
            aria-label="Clear search"
            onClick={() => onChangeSearch('')}
          >
            <IconClose size={20} />
          </button>
        )}
      </div>

      <div className="m-search-chips-row">
        <button
          type="button"
          className={`chip-btn ${searchQuery.toLowerCase().includes('has:attachment') ? 'active' : ''}`}
          onClick={() => toggleToken('has:attachment')}
        >
          <IconAttach size={14} /> Attachment
        </button>
        <button
          type="button"
          className={`chip-btn ${searchQuery.toLowerCase().includes('is:unread') ? 'active' : ''}`}
          onClick={() => toggleToken('is:unread')}
        >
          Unread
        </button>
        <button
          type="button"
          className={`chip-btn ${searchQuery.toLowerCase().includes('is:starred') ? 'active' : ''}`}
          onClick={() => toggleToken('is:starred')}
        >
          <IconStar size={14} filled /> Starred
        </button>
        <button
          type="button"
          className={`chip-btn ${searchQuery.toLowerCase().includes('from:vance') ? 'active' : ''}`}
          onClick={() => toggleToken('from:vance')}
        >
          From Dr. Vance
        </button>
      </div>

      <div className="m-search-results">
        {!searchQuery.trim() ? (
          <div>
            <div className="m-section-heading">Recent searches</div>
            {RECENT_MOBILE_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                className="search-suggestion-row"
                onClick={() => onChangeSearch(term)}
              >
                <span style={{ color: 'var(--text-muted)', display: 'inline-flex' }}>
                  <IconSearch size={18} />
                </span>
                <span>{term}</span>
              </button>
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
              No results for “{searchQuery}”
            </div>
            <div style={{ fontSize: '13px' }}>
              Try another keyword or clear your filter chips.
            </div>
          </div>
        ) : (
          <div>
            <div className="m-section-heading">
              Results ({threads.length})
            </div>
            {threads.map((thread) => (
              <MobileEmailRow
                key={thread.id}
                thread={thread}
                selected={selectedIds.has(thread.id)}
                onToggleSelect={onToggleSelect}
                onOpen={() => {
                  onOpenThread(thread);
                  onClose();
                }}
                onToggleStar={onToggleStar}
                onArchive={onArchiveThread}
                onDelete={onDeleteThread}
                onPreviewAttachment={onPreviewAttachment}
                labelsMap={labelsMap}
                currentAccountEmail={currentAccountEmail}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
