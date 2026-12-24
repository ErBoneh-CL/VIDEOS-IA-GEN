// Spotify reproduce con un elemento que no está en la página: se anota al sonar.
(() => {
  const media = window.__ytspMedia = new Set();
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    media.add(this);
    this.addEventListener('emptied', () => media.delete(this), { once: true });
    return play.apply(this, arguments);
  };
})();
