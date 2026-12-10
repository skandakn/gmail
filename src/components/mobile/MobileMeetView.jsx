import React, { useState } from 'react';
import { IconClose, IconMeetVideo } from '../Icons';

export default function MobileMeetView({ events, onToast }) {
  const [joinOpen, setJoinOpen] = useState(false);
  const [code, setCode] = useState('');
  const [createdLink, setCreatedLink] = useState(null);

  const handleNewMeeting = () => {
    const chars = 'abcdefghijkmnpqrstuvwxyz';
    const seg = (n) =>
      Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    setCreatedLink(`https://meet.google.com/${seg(3)}-${seg(4)}-${seg(3)}`);
  };

  return (
    <div className="m-meet-view">
      <div className="m-meet-actions">
        <button type="button" className="m-meet-btn-primary" onClick={handleNewMeeting}>
          New meeting
        </button>
        <button type="button" className="m-meet-btn-outline" onClick={() => setJoinOpen(true)}>
          Join with a code
        </button>
      </div>

      <div className="m-meet-hero">
        <div className="m-meet-hero-circle">
          <IconMeetVideo size={48} filled />
        </div>
        <h2 style={{ margin: '18px 0 8px', fontSize: '21px', fontWeight: 400 }}>
          Get a link that you can share
        </h2>
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)', maxWidth: '280px', lineHeight: 1.5 }}>
          Tap <strong>New meeting</strong> to get a link that you can send to people you want to meet with.
        </p>
      </div>

      <div style={{ width: '100%', padding: '16px 18px' }}>
        <div className="qs-section-title">Upcoming schedule</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {events.map((ev) => (
            <div
              key={ev.id}
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                background: 'var(--bg-surface-secondary)',
                borderLeft: `4px solid ${ev.color}`,
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                {ev.time}
              </div>
              <div style={{ fontSize: '14.5px', fontWeight: 500, marginTop: '2px' }}>{ev.title}</div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {ev.location}
              </div>
            </div>
          ))}
        </div>
      </div>

      {createdLink && (
        <div className="modal-backdrop" onClick={() => setCreatedLink(null)}>
          <div className="modal-card" style={{ maxWidth: '360px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ fontSize: '16px' }}>Here&apos;s your meeting link</strong>
              <button type="button" className="icon-btn icon-btn-xs" onClick={() => setCreatedLink(null)}>
                <IconClose size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  background: 'var(--bg-surface-secondary)',
                  fontSize: '13.5px',
                  wordBreak: 'break-all',
                }}
              >
                {createdLink}
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  navigator.clipboard?.writeText(createdLink).catch(() => undefined);
                  onToast('Meeting link copied.');
                  setCreatedLink(null);
                }}
              >
                Copy link
              </button>
            </div>
          </div>
        </div>
      )}

      {joinOpen && (
        <div className="modal-backdrop" onClick={() => setJoinOpen(false)}>
          <form
            className="modal-card"
            style={{ maxWidth: '340px' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!code.trim()) return;
              onToast(`Joining meeting "${code.trim()}"...`);
              setCode('');
              setJoinOpen(false);
            }}
          >
            <div className="modal-header">
              <strong style={{ fontSize: '16px' }}>Join with a code</strong>
              <button type="button" className="icon-btn icon-btn-xs" onClick={() => setJoinOpen(false)}>
                <IconClose size={18} />
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                autoFocus
                placeholder="e.g., abc-mnop-xyz"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-text" onClick={() => setJoinOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Join
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
