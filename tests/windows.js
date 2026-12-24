// Se conecta a la app abierta y comprueba que al sonar una web se pausa la otra.
const { chromium } = require('playwright-core');
const assert = require('assert');
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const pages = b.contexts().flatMap(c => c.pages());
  console.log(pages.map(p => p.url()));
  const yt = pages.find(p => p.url().startsWith('https://www.youtube.com/')), sp = pages.find(p => p.url().startsWith('https://open.spotify.com/'));
  assert(yt && sp, 'faltan webs');
  console.log('ancho', await yt.evaluate(() => innerWidth), await sp.evaluate(() => innerWidth));
  // Tono generado, fuera de la página, como hace Spotify
  const cdp = async p => { const s = await p.context().newCDPSession(p); return e => s.send('Runtime.evaluate', { expression: e, userGesture: true, awaitPromise: true, returnByValue: true }).then(r => r.exceptionDetails ? Promise.reject(new Error(JSON.stringify(r.exceptionDetails))) : r.result.value); };
  const Y = await cdp(yt), S = await cdp(sp);
  const make = `(() => { const c = new AudioContext(), o = c.createOscillator(), d = c.createMediaStreamDestination(); o.connect(d); o.start(); window.__t = new Audio(); __t.srcObject = d.stream; __t.volume = .1; return __t.play().then(() => 'ok') })()`;
  const paused = f => f('__t.paused'), wait = ms => new Promise(r => setTimeout(r, ms));
  await Y(make); assert.equal(await paused(Y), false);
  await S(make); await wait(1500);
  assert.equal(await paused(S), false); assert.equal(await paused(Y), true, 'YouTube debía pausarse');
  await Y('__t.play()'); await wait(1500);
  assert.equal(await paused(Y), false); assert.equal(await paused(S), true, 'Spotify debía pausarse');
  const drm = `navigator.requestMediaKeySystemAccess('com.widevine.alpha',[{initDataTypes:['cenc'],audioCapabilities:[{contentType:'audio/mp4; codecs="mp4a.40.2"'}]}]).then(a=>a.createMediaKeys()).then(()=>'si',e=>'no: '+e)`;
  console.log('Widevine en Spotify:', await S(drm));
  console.log('OK'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
