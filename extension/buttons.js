(() => {
  if (document.getElementById('ytsp-switch')) return;
  const here = location.hostname === 'open.spotify.com' ? 'spotify' : 'youtube';
  const host = document.createElement('div');
  host.id = 'ytsp-switch';
  const root = host.attachShadow({ mode: 'open' });
  const css = new CSSStyleSheet();
  css.replaceSync(`
    div { position:fixed; right:0; top:50%; transform:translateY(-50%); z-index:2147483647; display:grid; gap:4px;
          padding:4px; background:#20232a; border:1px solid #4a505c; border-right:0; border-radius:12px 0 0 12px; }
    button { all:unset; box-sizing:border-box; cursor:pointer; min-height:44px; padding:0 12px; border-radius:8px;
             font:600 13px/44px system-ui,sans-serif; color:#d5d9e0; text-align:center; }
    button:hover { background:#353a44; }
    button:focus-visible { outline:2px solid #fff; }
    button[aria-current=true] { color:#111; background:${here === 'spotify' ? '#1ed760' : '#ff5a52'}; cursor:default; }
    @media print { div { display:none; } }`);
  root.adoptedStyleSheets = [css];
  const box = document.createElement('div');
  for (const [id, name] of [['youtube', 'YouTube'], ['spotify', 'Spotify']]) {
    const b = document.createElement('button');
    b.textContent = name;
    b.setAttribute('aria-current', id === here);
    if (id !== here) b.onclick = () => chrome.runtime.sendMessage({ go: id }).catch(() => location.reload()); // extensión actualizada
    box.append(b);
  }
  root.append(box);
  document.documentElement.append(host);
})();
