// Dentro de cada web: avisa cuando empieza a sonar algo y obedece la orden de pausar.
(() => {
  // Solo actúa dentro de la pantalla de la extensión, no en las pestañas normales.
  if (window.parent !== window.top || !location.ancestorOrigins[0]?.startsWith('chrome-extension://')) return;

  const media = new Set();
  const sounds = m => !m.paused && !m.ended && !m.muted && m.volume > 0; // los vídeos mudos (vistas previas) no cuentan
  const check = e => { if (sounds(e.target)) window.parent.postMessage({ ytsp: 'playing' }, location.ancestorOrigins[0]); };
  const track = m => {
    if (media.has(m)) return;
    media.add(m);
    m.addEventListener('playing', check);
    m.addEventListener('volumechange', check);
  };
  // Spotify reproduce con un elemento que no está en la página: se detecta al llamar a play().
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { track(this); return play.apply(this, arguments); };
  document.addEventListener('play', e => track(e.target), true);

  window.addEventListener('message', e => {
    if (e.source !== window.parent || e.data?.ytsp !== 'pause') return;
    const list = [...media].filter(sounds);
    if (!list.length) return;
    const button = document.querySelector('[data-testid="control-button-playpause"]'); // Spotify
    button?.click();
    setTimeout(() => list.forEach(m => m.paused || m.pause()), button ? 400 : 0);
  });
})();
