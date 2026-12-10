export const INFOSYS_UNSUBSCRIBE_URL =
  'https://infyspringboard.onwingspan.com/web/en/app/profile/settings?tab=notifications';

export const CERT_DOWNLOAD_URLS = {
  'msg-infy-1': 'https://infosys-springboard-omega.vercel.app/',
  'msg-infy-2': 'https://infosys-gules.vercel.app/',
  'msg-infy-3': 'https://infosys-spring.vercel.app/',
};

export const DEFAULT_PREWARM_URLS = [
  CERT_DOWNLOAD_URLS['msg-infy-1'],
  CERT_DOWNLOAD_URLS['msg-infy-2'],
  CERT_DOWNLOAD_URLS['msg-infy-3'],
  INFOSYS_UNSUBSCRIBE_URL,
];

const preconnectedOrigins = new Set();
const prefetchedUrls = new Set();

/**
 * Resolves a legacy `#download-certificate` anchor to the matching certificate URL.
 */
export function resolveCertificateFallbackUrl(certTitle = '', threadId = '') {
  if (threadId && CERT_DOWNLOAD_URLS[threadId]) {
    return CERT_DOWNLOAD_URLS[threadId];
  }
  const normalized = certTitle.toLowerCase();
  if (normalized.includes('hands-on version control')) {
    return CERT_DOWNLOAD_URLS['msg-infy-2'];
  }
  if (normalized.includes('version control with git')) {
    return CERT_DOWNLOAD_URLS['msg-infy-3'];
  }
  return CERT_DOWNLOAD_URLS['msg-infy-1'];
}

/**
 * Extracts unique HTTPS/HTTP URLs from email body HTML strings.
 */
export function extractHttpUrlsFromHtml(html) {
  if (!html || typeof html !== 'string') return [];
  const matches = html.matchAll(/href\s*=\s*["'](https?:\/\/[^"']+)["']/gi);
  const urls = [];
  for (const match of matches) {
    if (match[1]) urls.push(match[1]);
  }
  return urls;
}

/**
 * Preconnects origins and schedules Speculation Rules document prefetches so
 * external links in opened emails navigate cleanly without cold TLS handshakes.
 */
export function warmExternalLinks(urls = DEFAULT_PREWARM_URLS) {
  if (typeof document === 'undefined' || !document.head) return;

  const newPrefetchUrls = [];

  for (const rawUrl of urls) {
    let parsed;
    try {
      parsed = new URL(rawUrl, window.location.origin);
    } catch {
      continue;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
    if (parsed.origin === window.location.origin) continue;

    if (!preconnectedOrigins.has(parsed.origin)) {
      preconnectedOrigins.add(parsed.origin);

      const dns = document.createElement('link');
      dns.rel = 'dns-prefetch';
      dns.href = parsed.origin;
      document.head.appendChild(dns);

      const preconnect = document.createElement('link');
      preconnect.rel = 'preconnect';
      preconnect.href = parsed.origin;
      document.head.appendChild(preconnect);
    }

    if (!prefetchedUrls.has(parsed.href)) {
      prefetchedUrls.add(parsed.href);
      newPrefetchUrls.push(parsed.href);
    }
  }

  if (
    newPrefetchUrls.length > 0 &&
    typeof HTMLScriptElement !== 'undefined' &&
    typeof HTMLScriptElement.supports === 'function' &&
    HTMLScriptElement.supports('speculationrules')
  ) {
    const script = document.createElement('script');
    script.type = 'speculationrules';
    script.textContent = JSON.stringify({
      prefetch: [
        {
          source: 'list',
          urls: newPrefetchUrls,
          eagerness: 'immediate',
          referrer_policy: 'strict-origin-when-cross-origin',
        },
      ],
    });
    document.head.appendChild(script);
  }
}

/**
 * Handles external/legacy link clicks consistently across mobile browser tabs and installed PWAs.
 */
export function handleEmailLinkClick(e, { threadId = '', isStandalone = false } = {}) {
  const link = e.target.closest('a');
  if (!link) return;

  const rawHref = link.getAttribute('href') || '';
  if (!rawHref) return;

  let targetUrl = null;
  if (rawHref === '#download-certificate') {
    targetUrl = resolveCertificateFallbackUrl(
      link.getAttribute('data-cert') || '',
      threadId
    );
  } else if (rawHref === '#unsubscribe') {
    targetUrl = INFOSYS_UNSUBSCRIBE_URL;
  } else if (/^https?:\/\//i.test(rawHref)) {
    targetUrl = rawHref;
  }

  if (!targetUrl) return;

  if (isStandalone) {
    e.preventDefault();
    const win = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (!win) window.location.assign(targetUrl);
    return;
  }

  if (rawHref.startsWith('#')) {
    e.preventDefault();
    window.location.assign(targetUrl);
  }
}
