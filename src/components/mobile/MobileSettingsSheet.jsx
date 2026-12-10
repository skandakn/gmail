import React from 'react';
import { GMAIL_THEMES } from '../../data/themes';
import { IconArrowBack, IconInstallApp } from '../Icons';

export default function MobileSettingsSheet({
  open,
  onClose,
  themeId,
  onChangeTheme,
  density,
  onChangeDensity,
  inboxType,
  onChangeInboxType,
  canInstall,
  isStandalone,
  onInstallApp,
  onResetDemoData,
}) {
  if (!open) return null;

  return (
    <div className="m-fullscreen-sheet" role="dialog" aria-label="Settings">
      <div className="m-topbar">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Back">
          <IconArrowBack size={21} />
        </button>
        <span className="m-topbar-title">Settings</span>
      </div>

      <div className="m-sheet-scroll">
        {/* Theme Picker */}
        <section className="m-settings-card">
          <div className="qs-section-title">Theme</div>
          <div className="theme-thumb-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {GMAIL_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-thumb ${themeId === t.id ? 'active' : ''}`}
                style={{ background: t.previewBg, height: '64px', flexDirection: 'column', gap: '4px' }}
                onClick={() => onChangeTheme(t.id)}
              >
                <div
                  style={{
                    width: '66%',
                    height: '52%',
                    borderRadius: '4px',
                    background: t.previewCard,
                    borderTop: `5px solid ${t.previewAccent}`,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  }}
                />
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: t.isDark || t.hasBackdrop ? '#fff' : '#1F1F1F',
                    textShadow: t.hasBackdrop ? '0 1px 2px rgba(0,0,0,0.7)' : 'none',
                  }}
                >
                  {t.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Density */}
        <section className="m-settings-card">
          <div className="qs-section-title">Conversation list density</div>
          {[
            { id: 'default', label: 'Default (with attachment chips)' },
            { id: 'comfortable', label: 'Comfortable' },
            { id: 'compact', label: 'Compact' },
          ].map((opt) => (
            <label key={opt.id} className="qs-radio-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="radio"
                  name="mobileDensity"
                  checked={density === opt.id}
                  onChange={() => onChangeDensity(opt.id)}
                />
                <span>{opt.label}</span>
              </span>
            </label>
          ))}
        </section>

        {/* Inbox Type */}
        <section className="m-settings-card">
          <div className="qs-section-title">Inbox type</div>
          {[
            { id: 'default', label: 'Default (Categories)' },
            { id: 'important-first', label: 'Important first' },
            { id: 'unread-first', label: 'Unread first' },
            { id: 'starred-first', label: 'Starred first' },
            { id: 'priority', label: 'Priority Inbox' },
          ].map((opt) => (
            <label key={opt.id} className="qs-radio-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="radio"
                  name="mobileInboxType"
                  checked={inboxType === opt.id}
                  onChange={() => onChangeInboxType(opt.id)}
                />
                <span>{opt.label}</span>
              </span>
            </label>
          ))}
        </section>

        {/* PWA Status & Reset */}
        <section className="m-settings-card">
          <div className="qs-section-title">Progressive Web App</div>
          <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
            {isStandalone
              ? 'Running in standalone mobile app mode with offline cache enabled.'
              : 'Install Gmail to your Home Screen for full-screen standalone launch and offline access.'}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {canInstall && (
              <button
                type="button"
                className="btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                onClick={onInstallApp}
              >
                <IconInstallApp size={17} />
                <span>Install Gmail App</span>
              </button>
            )}
            <button
              type="button"
              className="btn-text"
              onClick={() => {
                onResetDemoData();
                onClose();
              }}
            >
              Reset demo mailbox
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
