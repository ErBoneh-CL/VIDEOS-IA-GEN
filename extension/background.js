const SITES = {
  youtube: { match: 'https://www.youtube.com/*', home: 'https://www.youtube.com/' },
  spotify: { match: 'https://open.spotify.com/*', home: 'https://open.spotify.com/' }
};

// Estas dos funciones se ejecutan dentro de la página.
function pausePage() {
  const spotify = location.hostname === 'open.spotify.com';
  const active = () => [...new Set([...(window.__ytspMedia || []), ...document.querySelectorAll('video, audio')])]
    .filter(m => !m.paused && !m.ended && !(spotify && m.muted)); // Spotify usa vídeos mudos de fondo
  const list = active();
  if (!list.length) return;
  window.__ytspResume = list;
  if (spotify) document.querySelector('[data-testid="control-button-playpause"]')?.click();
  setTimeout(() => list.forEach(m => m.paused || m.pause()), spotify ? 400 : 0);
}
function resumePage() {
  const list = window.__ytspResume;
  window.__ytspResume = null;
  if (!list || list.some(m => !m.paused)) return;
  const button = location.hostname === 'open.spotify.com' && document.querySelector('[data-testid="control-button-playpause"]');
  if (button) button.click();
  else list.forEach(m => m.play().catch(() => {}));
}
const run = (tab, func) => chrome.scripting.executeScript({ target: { tabId: tab.id }, world: 'MAIN', func }).catch(() => {});

async function go(target, from) {
  const other = target === 'youtube' ? 'spotify' : 'youtube';
  const [toPause, found] = await Promise.all([
    chrome.tabs.query({ url: SITES[other].match }), chrome.tabs.query({ url: SITES[target].match })
  ]);
  await Promise.all(toPause.filter(t => !t.discarded).map(t => run(t, pausePage)));
  const near = t => t.windowId === from?.windowId;
  const [tab] = found.sort((a, b) => near(b) - near(a) || b.lastAccessed - a.lastAccessed);
  if (!tab) {
    await chrome.tabs.create({ url: SITES[target].home, ...(from && { windowId: from.windowId, index: from.index + 1 }) });
    return;
  }
  await chrome.tabs.update(tab.id, { active: true });
  await chrome.windows.update(tab.windowId, { focused: true });
  await run(tab, resumePage);
}

chrome.runtime.onMessage.addListener((msg, sender) => { if (SITES[msg.go]) go(msg.go, sender.tab); });
// Icono de la extensión o Alt+Q
chrome.action.onClicked.addListener(tab => go(tab.url?.startsWith(SITES.youtube.home) ? 'spotify' : 'youtube', tab));
// Pestañas que ya estaban abiertas al instalar
chrome.runtime.onInstalled.addListener(async () => {
  for (const tab of await chrome.tabs.query({ url: Object.values(SITES).map(s => s.match) }))
    chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['buttons.js'] }).catch(() => {});
});
