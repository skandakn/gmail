import React, { useState } from 'react';
import { extractEmailAddress } from '../utils/emailHelpers';
import { IconLock } from './Icons';

export default function MessageDetailsCard({ msg, className = 'm-msg-details-box' }) {
  const [showSecurityMore, setShowSecurityMore] = useState(false);

  const senderEmail = msg.fromEmail || extractEmailAddress(msg.fromName);
  const senderDomain = senderEmail.includes('@') ? senderEmail.split('@')[1] : 'gmail.com';

  return (
    <div className={className} onClick={(e) => e.stopPropagation()}>
      <div className="msg-details-grid">
        <span className="msg-details-label">From</span>
        <span className="msg-details-value">{senderEmail}</span>

        <span className="msg-details-label">To</span>
        <span className="msg-details-value">{extractEmailAddress(msg.to)}</span>

        <span className="msg-details-label">Date</span>
        <span className="msg-details-value">{msg.timestamp}</span>

        <span className="msg-details-label msg-details-lock-cell" aria-hidden="true">
          <IconLock size={16} />
        </span>
        <div className="msg-details-value">
          <div>Standard encryption (TLS).</div>
          <button
            type="button"
            className="msg-details-security-link"
            onClick={() => setShowSecurityMore((s) => !s)}
          >
            {showSecurityMore ? 'Hide security details' : 'See security details'}
          </button>
          {showSecurityMore && (
            <div className="msg-details-security-extra">
              mailed-by: {senderDomain} · signed-by: {senderDomain} · TLS 1.3 encrypted
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
