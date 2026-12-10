import React, { useEffect, useRef, useState } from 'react';
import {
  GmailLogo,
  IconApps,
  IconAttach,
  IconChevronDown,
  IconClose,
  IconHelp,
  IconMenu,
  IconSearch,
  IconSettings,
  IconStar,
  IconTune,
} from './Icons';

const STATUS_OPTIONS = [
  { id: 'active', label: 'Active', color: '#188038' },
  { id: 'dnd', label: 'Do not disturb', color: '#D93025' },
  { id: 'away', label: 'Set as away', color: '#F4B400' },
];

const RECENT_SEARCHES = [
  'Infosys Springboard',
  'Git & GitHub',
  'is:unread',
  'Unstop',
];

export default function Header({
  sidebarCollapsed,
  onToggleSidebar,
  onGoHome,
  searchQuery,
  onChangeSearch,
  searchInputRef,
  advancedFilters,
  onApplyAdvancedFilters,
  onClearSearch,
  onToggleSettings,
  settingsOpen,
  onOpenShortcuts,
  accounts,
  currentAccount,
  onSwitchAccount,
  onResetDemoData,
  onOpenCompanion,
}) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [advOpen, setAdvOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [appsOpen, setAppsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [userStatus, setUserStatus] = useState(STATUS_OPTIONS[0]);

  const [draftAdv, setDraftAdv] = useState(advancedFilters);
  const searchBoxRef = useRef(null);
  const rightMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
        setAdvOpen(false);
      }
      if (rightMenuRef.current && !rightMenuRef.current.contains(e.target)) {
        setStatusOpen(false);
        setAppsOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleSearchToken = (token) => {
    const tokens = searchQuery.trim() ? searchQuery.trim().split(/\s+/) : [];
    const exists = tokens.some((t) => t.toLowerCase() === token.toLowerCase());
    const next = exists
      ? tokens.filter((t) => t.toLowerCase() !== token.toLowerCase()).join(' ')
      : [...tokens, token].join(' ');
    onChangeSearch(next);
  };

  const handleAdvSubmit = (e) => {
    e.preventDefault();
    onApplyAdvancedFilters(draftAdv);
    setAdvOpen(false);
    setSearchFocused(false);
  };

  const handleAdvClear = () => {
    const empty = {
      from: '',
      to: '',
      subject: '',
      includes: '',
      excludes: '',
      scope: 'all',
      hasAttachment: false,
      onlyUnread: false,
    };
    setDraftAdv(empty);
    onApplyAdvancedFilters(empty);
  };

  const storagePercent = Math.min(
    100,
    Math.round((currentAccount.storageUsedGb / currentAccount.storageTotalGb) * 100)
  );

  return (
    <header className="gmail-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn"
          title={sidebarCollapsed ? 'Expand main menu' : 'Collapse main menu'}
          aria-label="Main menu"
          onClick={onToggleSidebar}
        >
          <IconMenu size={22} />
        </button>

        <button
          type="button"
          className="gmail-brand"
          onClick={onGoHome}
          title="Gmail"
        >
          <GmailLogo size={28} />
          <span className="gmail-brand-text">Gmail</span>
        </button>
      </div>

      <div className="header-center" ref={searchBoxRef}>
        <div
          className={`search-pill ${searchFocused || advOpen ? 'focused' : ''} ${
            searchFocused && !advOpen ? 'open-dropdown' : ''
          }`}
        >
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title="Search"
            onClick={() => searchInputRef.current?.focus()}
          >
            <IconSearch size={20} />
          </button>

          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder="Search mail (press /)"
            value={searchQuery}
            onFocus={() => {
              setSearchFocused(true);
              setAdvOpen(false);
            }}
            onChange={(e) => onChangeSearch(e.target.value)}
            aria-label="Search mail"
          />

          {(searchQuery ||
            Object.values(advancedFilters).some((v) =>
              typeof v === 'boolean' ? v : Boolean(v && v !== 'all')
            )) && (
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              title="Clear search"
              onClick={onClearSearch}
            >
              <IconClose size={18} />
            </button>
          )}

          <button
            type="button"
            className="icon-btn icon-btn-sm"
            title="Show search options"
            aria-label="Show search options"
            onClick={() => {
              setDraftAdv(advancedFilters);
              setAdvOpen((prev) => !prev);
              setSearchFocused(false);
            }}
          >
            <IconTune size={20} />
          </button>
        </div>

        {/* Live Search Dropdown */}
        {searchFocused && !advOpen && (
          <div className="search-dropdown">
            <div className="search-quick-chips">
              <button
                type="button"
                className={`chip-btn ${
                  searchQuery.toLowerCase().includes('has:attachment') ? 'active' : ''
                }`}
                onClick={() => toggleSearchToken('has:attachment')}
              >
                <IconAttach size={15} /> Has attachment
              </button>
              <button
                type="button"
                className={`chip-btn ${
                  searchQuery.toLowerCase().includes('is:unread') ? 'active' : ''
                }`}
                onClick={() => toggleSearchToken('is:unread')}
              >
                Unread
              </button>
              <button
                type="button"
                className={`chip-btn ${
                  searchQuery.toLowerCase().includes('is:starred') ? 'active' : ''
                }`}
                onClick={() => toggleSearchToken('is:starred')}
              >
                <IconStar size={14} filled /> Starred
              </button>
              <button
                type="button"
                className={`chip-btn ${
                  searchQuery.toLowerCase().includes('from:vance') ? 'active' : ''
                }`}
                onClick={() => toggleSearchToken('from:vance')}
              >
                From Dr. Vance
              </button>
            </div>
            {RECENT_SEARCHES.map((item) => (
              <button
                key={item}
                type="button"
                className="search-suggestion-row"
                onClick={() => {
                  onChangeSearch(item);
                  setSearchFocused(false);
                }}
              >
                <span style={{ color: 'var(--text-muted)', display: 'inline-flex' }}>
                  <IconSearch size={17} />
                </span>
                <span>{item}</span>
              </button>
            ))}
          </div>
        )}

        {/* Advanced Search Filter Popover */}
        {advOpen && (
          <form
            className="popover-menu"
            style={{
              top: '50px',
              left: 0,
              right: 0,
              padding: '18px 22px',
              borderRadius: '12px',
            }}
            onSubmit={handleAdvSubmit}
          >
            <div style={{ display: 'grid', gap: '12px' }}>
              {[
                { key: 'from', label: 'From' },
                { key: 'to', label: 'To' },
                { key: 'subject', label: 'Subject' },
                { key: 'includes', label: 'Includes the words' },
                { key: 'excludes', label: "Doesn't have" },
              ].map((field) => (
                <label
                  key={field.key}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '140px 1fr',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '13.5px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>{field.label}</span>
                  <input
                    type="text"
                    value={draftAdv[field.key] || ''}
                    onChange={(e) =>
                      setDraftAdv((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    style={{
                      border: 'none',
                      borderBottom: '1px solid var(--border-strong)',
                      background: 'transparent',
                      color: 'var(--text-primary)',
                      padding: '6px 2px',
                      outline: 'none',
                      fontSize: '14px',
                    }}
                  />
                </label>
              ))}

              <label
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>Search</span>
                <select
                  value={draftAdv.scope || 'all'}
                  onChange={(e) =>
                    setDraftAdv((prev) => ({ ...prev, scope: e.target.value }))
                  }
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">All Mail</option>
                  <option value="inbox">Inbox</option>
                  <option value="sent">Sent Mail</option>
                  <option value="starred">Starred</option>
                </select>
              </label>

              <div style={{ display: 'flex', gap: '20px', paddingTop: '4px' }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13.5px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(draftAdv.hasAttachment)}
                    onChange={(e) =>
                      setDraftAdv((prev) => ({ ...prev, hasAttachment: e.target.checked }))
                    }
                  />
                  Has attachment
                </label>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13.5px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(draftAdv.onlyUnread)}
                    onChange={(e) =>
                      setDraftAdv((prev) => ({ ...prev, onlyUnread: e.target.checked }))
                    }
                  />
                  Unread only
                </label>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '18px',
              }}
            >
              <button type="button" className="btn-text" onClick={handleAdvClear}>
                Clear filters
              </button>
              <button type="submit" className="btn-primary">
                Search
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Header Right Controls */}
      <div className="header-right" ref={rightMenuRef} style={{ position: 'relative' }}>
        <button
          type="button"
          className="status-pill"
          onClick={() => {
            setStatusOpen((s) => !s);
            setAppsOpen(false);
            setAccountOpen(false);
          }}
          title="Change availability status"
        >
          <span className="status-dot" style={{ background: userStatus.color }} />
          <span>{userStatus.label}</span>
          <IconChevronDown size={15} />
        </button>

        {statusOpen && (
          <div className="popover-menu" style={{ top: '48px', right: '140px', width: '200px' }}>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="popover-item"
                onClick={() => {
                  setUserStatus(opt);
                  setStatusOpen(false);
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                  <span className="status-dot" style={{ background: opt.color }} />
                  {opt.label}
                </span>
                {userStatus.id === opt.id && <span>✓</span>}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className="icon-btn"
          title="Keyboard shortcuts & help (?)"
          aria-label="Support and shortcuts"
          onClick={onOpenShortcuts}
        >
          <IconHelp size={21} />
        </button>

        <button
          type="button"
          className="icon-btn"
          title="Settings"
          aria-label="Settings"
          style={settingsOpen ? { background: 'var(--bg-nav-hover)' } : undefined}
          onClick={onToggleSettings}
        >
          <IconSettings size={21} />
        </button>

        <button
          type="button"
          className="icon-btn"
          title="Workspace apps"
          aria-label="Google Apps"
          onClick={() => {
            setAppsOpen((a) => !a);
            setStatusOpen(false);
            setAccountOpen(false);
          }}
        >
          <IconApps size={21} />
        </button>

        {appsOpen && (
          <div
            className="popover-menu"
            style={{
              top: '50px',
              right: '48px',
              width: '280px',
              padding: '14px',
              borderRadius: '16px',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
              }}
            >
              {[
                { name: 'Gmail', color: '#EA4335', action: onGoHome },
                { name: 'Calendar', color: '#4285F4', action: () => onOpenCompanion('calendar') },
                { name: 'Keep', color: '#FBBC04', action: () => onOpenCompanion('keep') },
                { name: 'Tasks', color: '#1A73E8', action: () => onOpenCompanion('tasks') },
                { name: 'Drive', color: '#34A853', action: () => onOpenShortcuts() },
                { name: 'Meet', color: '#00897B', action: () => onOpenShortcuts() },
              ].map((app) => (
                <button
                  key={app.name}
                  type="button"
                  onClick={() => {
                    app.action();
                    setAppsOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 6px',
                    borderRadius: '12px',
                    fontSize: '12.5px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--bg-nav-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: app.color,
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '15px',
                    }}
                  >
                    {app.name[0]}
                  </span>
                  <span>{app.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          className="avatar-btn"
          style={{ background: currentAccount.avatarBg }}
          title={`Demo Account: ${currentAccount.name} (${currentAccount.email})`}
          onClick={() => {
            setAccountOpen((a) => !a);
            setAppsOpen(false);
            setStatusOpen(false);
          }}
        >
          {currentAccount.initials}
        </button>

        {accountOpen && (
          <div
            className="popover-menu"
            style={{
              top: '52px',
              right: '4px',
              width: '310px',
              padding: '16px',
              borderRadius: '20px',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                {currentAccount.email}
              </div>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: currentAccount.avatarBg,
                  color: '#fff',
                  fontSize: '20px',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '8px',
                }}
              >
                {currentAccount.initials}
              </div>
              <div style={{ fontSize: '16px', fontWeight: 600 }}>Hi, {currentAccount.name.split(' ')[0]}!</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Local Demo Workspace Account
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-surface-secondary)',
                borderRadius: '12px',
                padding: '10px 12px',
                marginBottom: '12px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  marginBottom: '6px',
                }}
              >
                <span>Storage used</span>
                <strong>
                  {currentAccount.storageUsedGb} GB of {currentAccount.storageTotalGb} GB
                </strong>
              </div>
              <div
                style={{
                  height: '6px',
                  borderRadius: '4px',
                  background: 'var(--border-subtle)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${storagePercent}%`,
                    height: '100%',
                    background: 'var(--accent-blue)',
                  }}
                />
              </div>
            </div>

            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginBottom: '6px', paddingLeft: '4px' }}>
              Switch Account
            </div>
            <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  className="popover-item"
                  style={{ borderRadius: '10px', padding: '8px 10px' }}
                  onClick={() => {
                    onSwitchAccount(acc.id);
                    setAccountOpen(false);
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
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
                        flexShrink: 0,
                      }}
                    >
                      {acc.initials}
                    </span>
                    <span style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {acc.name}
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {acc.email}
                      </div>
                    </span>
                  </span>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', flexShrink: 0 }}>
                    {acc.id === currentAccount.id ? '✓' : acc.badgeCount}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '10px', paddingTop: '10px' }}>
              <button
                type="button"
                className="popover-item"
                style={{ borderRadius: '10px', justifyContent: 'center', color: 'var(--accent-blue)', fontWeight: 500 }}
                onClick={() => {
                  onResetDemoData();
                  setAccountOpen(false);
                }}
              >
                Reset demo emails &amp; labels
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
