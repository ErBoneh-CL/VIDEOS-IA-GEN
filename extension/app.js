const SITES = { youtube: 'https://www.youtube.com', spotify: 'https://open.spotify.com' };
const $ = id => document.getElementById(id);

// ---------- Cargar las webs ----------
// YouTube y Spotify prohíben que se las incruste. Se retira esa cabecera solo en esta pestaña.
async function start() {
  const { id } = await chrome.tabs.getCurrent();
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [id],
    addRules: [{
      id,
      condition: { tabIds: [id], resourceTypes: ['sub_frame'], requestDomains: ['youtube.com', 'spotify.com'] },
      action: { type: 'modifyHeaders', responseHeaders: ['x-frame-options', 'content-security-policy'].map(header => ({ header, operation: 'remove' })) }
    }]
  });
  addEventListener('pagehide', () => chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [id] }));
  for (const s in SITES) load(s);
}
async function load(site) {
  // Un service worker guardado respondería con la cabecera original. La web lo vuelve a crear sola.
  await chrome.browsingData.remove({ origins: [SITES[site]] }, { serviceWorkers: true });
  $(site).src = SITES[site] + '/';
}

// ---------- Al sonar una, se pausa la otra ----------
addEventListener('message', e => {
  const from = Object.keys(SITES).find(s => e.source === $(s).contentWindow && e.origin === SITES[s]);
  if (!from || e.data?.ytsp !== 'playing') return;
  const other = from === 'youtube' ? 'spotify' : 'youtube';
  $(other).contentWindow.postMessage({ ytsp: 'pause' }, SITES[other]);
});

// ---------- Iniciar sesión: en pestaña normal; al volver, se recarga ----------
let reload = null;
document.querySelectorAll('[data-login]').forEach(b => b.onclick = () => {
  reload = b.dataset.login;
  chrome.tabs.create({ url: SITES[reload] + '/' });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !reload) return;
  load(reload);
  reload = null;
});

// ---------- Vista y tamaño ----------
function setView(view) {
  document.body.dataset.view = localStorage.view = view;
  document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
}
document.querySelectorAll('.views button').forEach(b => b.onclick = () => setView(b.dataset.view));

let split;
function setSplit(value) {
  split = Math.min(80, Math.max(20, value || 50));
  localStorage.split = split;
  document.documentElement.style.setProperty('--split', split + '%');
  $('divider').setAttribute('aria-valuenow', Math.round(split));
}
$('divider').onpointerdown = e => {
  $('divider').setPointerCapture(e.pointerId);
  document.body.classList.add('dragging');
};
$('divider').onlostpointercapture = () => document.body.classList.remove('dragging');
$('divider').onpointermove = e => { if ($('divider').hasPointerCapture(e.pointerId)) setSplit(e.clientX / innerWidth * 100); };
$('divider').ondblclick = () => setSplit(50);
$('divider').onkeydown = e => {
  if (e.key === 'ArrowLeft') setSplit(split - 2);
  if (e.key === 'ArrowRight') setSplit(split + 2);
};

// Spotify no baja de 800 px de ancho: en menos espacio se reduce entero para que no se corte.
new ResizeObserver(([{ contentRect: { width } }]) => {
  if (!width) return; // oculto
  const scale = Math.min(1, width / 800);
  Object.assign($('spotify').style, { width: 100 / scale + '%', height: 100 / scale + '%', transform: `scale(${scale})` });
}).observe($('spotify-pane'));

setView(['youtube', 'spotify'].includes(localStorage.view) ? localStorage.view : 'both');
setSplit(+localStorage.split);
start();
