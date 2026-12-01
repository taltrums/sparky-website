const platformCodes = {
  yt: 'youtube', tt: 'tiktok', ig: 'instagram', fb: 'facebook', x: 'x',
  th: 'threads', li: 'linkedin', sc: 'snapchat', pin: 'pinterest',
  rd: 'reddit', wa: 'whatsapp', em: 'email', qr: 'qr'
};
const knownHosts = [
  ['youtube.com', 'youtube'], ['youtu.be', 'youtube'], ['tiktok.com', 'tiktok'],
  ['instagram.com', 'instagram'], ['facebook.com', 'facebook'], ['fb.com', 'facebook'],
  ['x.com', 'x'], ['twitter.com', 'x'], ['t.co', 'x'], ['threads.net', 'threads'],
  ['linkedin.com', 'linkedin'], ['reddit.com', 'reddit'], ['pinterest.com', 'pinterest'],
  ['google.com', 'google'], ['bing.com', 'bing'], ['duckduckgo.com', 'duckduckgo.com']
];
const clean = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const storage = (kind) => { try { return window[kind]; } catch { return null; } };

function incomingSource() {
  const parts = location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'free') {
    const platform = platformCodes[parts[1]];
    if (platform) return { source: platform, campaign: clean(parts[2]) || 'general' };
  }
  const params = new URLSearchParams(location.search);
  if (params.get('utm_source')) return {
    source: clean(params.get('utm_source')), campaign: clean(params.get('utm_campaign')) || 'general'
  };
  try {
    const referrer = new URL(document.referrer);
    if (referrer.host === location.host) return null;
    const match = knownHosts.find(([host]) => referrer.hostname === host || referrer.hostname.endsWith('.' + host));
    return { source: match?.[1] || 'other', campaign: 'untagged' };
  } catch { return null; }
}

let attribution;
export function getAttribution() {
  if (typeof window === 'undefined') return { source: 'direct', campaign: 'none' };
  if (attribution) return attribution;
  const fresh = incomingSource();
  let saved;
  try { saved = JSON.parse(storage('localStorage')?.getItem('sf_source') || 'null'); } catch { /* storage is optional */ }
  attribution = fresh || (saved && Date.now() - saved.savedAt < 30 * 864e5 ? saved : null) ||
    { source: 'direct', campaign: 'none' };
  if (fresh) {
    try { storage('localStorage')?.setItem('sf_source', JSON.stringify({ ...fresh, savedAt: Date.now() })); } catch { /* optional */ }
  }
  return attribution;
}

function currentSession(event, page, source, campaign) {
  try {
    const store = storage('sessionStorage');
    const now = Date.now();
    let state = JSON.parse(store?.getItem('sf_insight_session') || 'null');
    if (!state || state.source !== source || state.campaign !== campaign ||
        now - state.touched > 30 * 60 * 1000 || now - state.started > 24 * 60 * 60 * 1000) {
      state = { id: crypto.randomUUID(), source, campaign, sequence: 0, started: now, touched: now, lastPage: null };
    }
    const previousPage = event === 'view' && state.lastPage !== page ? state.lastPage : null;
    state.sequence += 1;
    state.touched = now;
    state.lastPage = page;
    store?.setItem('sf_insight_session', JSON.stringify(state));
    const ua = navigator.userAgent || '';
    const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'tablet' :
      /Mobi|iPhone|iPod/i.test(ua) ? 'mobile' : ua ? 'desktop' : 'unknown';
    return { id: state.id, sequence: state.sequence, previousPage, device };
  } catch { return undefined; }
}

export function track(event, page) {
  if (typeof window === 'undefined') return;
  const { source, campaign } = getAttribution();
  const session = currentSession(event, page, source, campaign);
  fetch('/api/insights', {
    method: 'POST', mode: 'same-origin', credentials: 'omit', keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, page, source, campaign, session })
  }).catch(() => {});
}

export function gumroadLink(url, spot) {
  if (!url) return '#';
  if (typeof window === 'undefined') return url;
  const link = new URL(url);
  const { source, campaign } = getAttribution();
  link.searchParams.set('utm_source', source);
  link.searchParams.set('utm_medium', spot);
  link.searchParams.set('utm_campaign', campaign);
  return link.toString();
}
