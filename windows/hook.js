// Dentro de cada web: avisa cuando empieza a sonar algo y obedece la orden de pausar.
(() => {
  if (window.top !== window || !['www.youtube.com', 'open.spotify.com'].includes(location.hostname)) return;

  const app = window.chrome.webview;
  const media = new Set();
  const sounds = m => !m.paused && !m.ended && !m.muted && m.volume > 0; // los vídeos mudos (vistas previas) no cuentan
  const check = e => { if (sounds(e.target)) app.postMessage('playing'); };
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

  app.addEventListener('message', e => {
    if (e.data !== 'pause') return;
    const list = [...media].filter(sounds);
    if (!list.length) return;
    const button = document.querySelector('[data-testid="control-button-playpause"]'); // Spotify
    button?.click();
    setTimeout(() => list.forEach(m => m.paused || m.pause()), button ? 400 : 0);
  });
})();
