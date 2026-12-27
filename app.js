(() => {
'use strict';

const D = window.DINDE || {};
const app = document.getElementById('app');
const fx = document.getElementById('fx');
const params = new URLSearchParams(location.search);

/* ---------------- Stockage (préfixe propre à cette appli) ---------------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('dinde:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('dinde:' + k, JSON.stringify(v)); } catch (e) {} },
  clear() { try { Object.keys(localStorage).filter(k => k.startsWith('dinde:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} },
};
if (params.has('reset')) LS.clear();
if (params.get('test') === '0') LS.set('test', false); else if (params.has('test')) LS.set('test', true);
const TEST = LS.get('test', false);
// MARRON était l'exemple affiché à l'écran : ceux qui l'ont tapé sont renvoyés à la saisie du vrai code
if (!TEST && /^\s*marron\s*$/i.test(LS.get('partie', '') || '')) LS.set('partie', null);
if (params.has('partie')) LS.set('partie', params.get('partie'));
if (params.has('joueur')) { const j = (D.joueurs || []).find(x => norm(x.nom) === norm(params.get('joueur'))); if (j) LS.set('joueur', j.nom); }
if (params.has('tour') && LS.get('partie', null)) LS.set('tour:' + norm(LS.get('partie')), Math.max(1, Math.min(3, +params.get('tour') || 1)));
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* ---------------- Utilitaires ---------------- */
function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = (a, b) => a + Math.random() * (b - a);
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function hashStr(str) { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(arr, R) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const flat = x => norm(x).replace(/ /g, '');   // pour comparer les codes : sans espaces, tirets, accents ni majuscules
const list = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' et ' + names[names.length - 1];

/* ---------------- Sons ---------------- */
let MUTED = LS.get('mute', false), actx = null;
function ac() { if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (A) actx = new A(); } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
function tone(f, dur = 0.15, type = 'sine', vol = 0.2, when = 0) {
  if (MUTED) return; const a = ac(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur = 0.12, vol = 0.25, freq = 2000, when = 0) {
  if (MUTED) return; const a = ac(); if (!a) return;
  const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + when);
}
const sfx = {
  pop() { tone(620, 0.08, 'triangle', 0.2); tone(930, 0.12, 'triangle', 0.16, 0.05); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.09)); },
  nope() { tone(200, 0.18, 'sawtooth', 0.08); tone(150, 0.3, 'sawtooth', 0.08, 0.14); },
  gloups() { tone(220, 0.4, 'sine', 0.2); tone(196, 0.4, 'sine', 0.18, 0.35); tone(147, 0.9, 'sine', 0.2, 0.7); },   // « dun dun duuun »
  gobble() { for (let i = 0; i < 5; i++) tone(700 - i * 60, 0.06, 'square', 0.06, i * 0.07); },  // glouglou de dinde
  roll(sec = 2.4) { for (let t = 0; t < sec; t += 0.06) noise(0.05, 0.12 + t / sec * 0.25, 180, t); },
};
(function bigButton() {
  const b = document.createElement('button'); b.className = 'mute aa'; b.textContent = 'Aa'; b.setAttribute('aria-label', 'Texte plus gros');
  const paint = () => { const on = LS.get('big', false); document.documentElement.classList.toggle('bigtext', on); b.classList.toggle('sel', on); }; paint();
  b.onclick = () => { LS.set('big', !LS.get('big', false)); paint(); };
  document.body.appendChild(b);
})();
(function muteButton() {
  const b = document.createElement('button'); b.className = 'mute';
  const paint = () => { b.textContent = MUTED ? '🔇' : '🔊'; }; paint();
  b.onclick = () => { MUTED = !MUTED; LS.set('mute', MUTED); paint(); };
  document.body.appendChild(b);
})();

/* ---------------- Ambiance : neige, décors, profondeur ---------------- */
(function snow() {
  const el = document.getElementById('snow');
  for (let i = 0; i < 16; i++) {
    const f = document.createElement('i'); f.className = 'flake'; f.textContent = Math.random() < 0.3 ? '❄' : '•';
    f.style.cssText = `left:${rand(0, 100)}%;font-size:${rand(6, 16)}px;animation-duration:${rand(9, 18)}s;animation-delay:${-rand(0, 18)}s;--dx:${rand(-40, 40)}px;opacity:${rand(.3, .8)}`;
    el.appendChild(f);
  }
})();
const BG = document.getElementById('bg'); let currentScene = null;
function setScene(name, cam) {
  if (!name || name === currentScene) return; currentScene = name;
  const l = document.createElement('div'); l.className = 'bg-layer' + (cam ? ' ' + cam : ''); l.style.backgroundImage = `url(bg/${name}.jpg)`;
  BG.appendChild(l); requestAnimationFrame(() => requestAnimationFrame(() => l.classList.add('on')));
  setTimeout(() => { while (BG.children.length > 1) BG.firstElementChild.remove(); }, 1300);
}
const ROOT = document.documentElement;
const SNOW = document.getElementById('snow'); let tiltXY = null;
function tilt(x, y) {   // une seule mise à jour par image, directement sur les deux calques (pas de recalcul de toute la page)
  const first = !tiltXY; tiltXY = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
  if (first) requestAnimationFrame(() => { const [a, b] = tiltXY; tiltXY = null;
    BG.style.transform = `translate(${a * 14}px, ${b * 10}px) scale(1.06)`; SNOW.style.transform = `translate(${a * -22}px, ${b * -16}px)`; });
}
let tiltOn = false;
function enableTilt() {
  if (tiltOn) return;
  const go = () => { tiltOn = true; addEventListener('deviceorientation', e => tilt((e.gamma || 0) / 25, ((e.beta || 50) - 50) / 25)); };
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function')
    DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => {});
  else go();
}
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tilt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });

const COLORS = ['#e2b7ad', '#efe6d1', '#b5c8a8', '#b3c4d3', '#e3cf9c'];
function burst(el, n = 20) {
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), a = rand(0, 6.3), d = rand(60, 170); s.className = 'spark';
    s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;background:${COLORS[i % 5]}`;
    fx.appendChild(s); setTimeout(() => s.remove(), 900);
  }
}
function confetti(n = 100) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.cssText = `left:${rand(0, 100)}vw;background:${COLORS[i % 5]};animation-duration:${rand(2.4, 4.6)}s;animation-delay:${rand(0, .7)}s;--dx:${rand(-80, 80)}px;--r:${rand(-720, 720)}deg`;
    fx.appendChild(c); setTimeout(() => c.remove(), 5600);
  }
}

/* ---------------- Écrans ---------------- */
let cleanups = [];
const onCleanup = fn => cleanups.push(fn);
function screen(html, cls = '') {
  cleanups.forEach(f => { try { f(); } catch (e) {} }); cleanups = [];
  app.innerHTML = `<section class="screen ${cls}">${html}</section>`;
  app.scrollTop = 0;
  return app.firstElementChild;
}
function leave(cb, delay = 0) { setTimeout(() => { const s = app.firstElementChild; if (s) s.classList.add('out'); setTimeout(cb, 140); }, delay); }

/* Des pages qu'on tourne (flèches, onglets ou glissement du doigt) : tout tient sur l'écran, sans faire défiler. */
function pager(host, pages, o = {}) {
  let i = Math.max(0, Math.min(o.start || 0, pages.length - 1));
  host.classList.add('pager');
  host.innerHTML = (o.tabs ? `<div class="tabs">${o.tabs.map((t, k) => `<button class="tab" data-p="${k}">${t}</button>`).join('')}</div>` : '')
    + `<div class="page ${o.pageClass || ''}"></div>`
    + (!o.tabs && pages.length > 1 ? `<div class="pnav"><button class="pbtn" data-d="-1" aria-label="Page précédente">‹</button>
        <span class="dots">${pages.map((_, k) => `<i data-p="${k}"></i>`).join('')}</span>
        <button class="pbtn" data-d="1" aria-label="Page suivante">›</button></div>` : '');
  const pg = host.querySelector('.page');
  const show = k => {
    i = Math.max(0, Math.min(pages.length - 1, k));
    pg.innerHTML = typeof pages[i] === 'function' ? pages[i]() : pages[i]; pg.scrollTop = 0;
    host.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === i));
    host.querySelectorAll('[data-d]').forEach(b => { b.disabled = (+b.dataset.d < 0 ? i === 0 : i === pages.length - 1); });
    pg.classList.remove('turn'); void pg.offsetWidth; pg.classList.add('turn');
    if (o.onShow) o.onShow(i, pg);
  };
  host.querySelectorAll('button[data-p]').forEach(b => b.onclick = () => { ac(); tone(520, 0.04, 'triangle', 0.06); show(+b.dataset.p); });
  host.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { ac(); tone(520, 0.04, 'triangle', 0.06); show(i + +b.dataset.d); });
  if (o.swipe !== false && pages.length > 1) {
    let x0 = null;
    pg.addEventListener('pointerdown', e => { x0 = e.clientX; });
    pg.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) show(i + (dx < 0 ? 1 : -1)); });
  }
  show(i);
  return { show, get i() { return i; }, page: pg };
}

/* Installer l'appli sur l'écran d'accueil */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const installBtn = (big = false) => installed() ? '' : big
  ? `<button class="btn install-big" id="inst">📲 Installer l'appli</button>`
  : `<button class="link install" id="inst">📲 Installer l'appli</button>`;
function bindInstall(s) {
  const b = s.querySelector('#inst'); if (b) b.onclick = () => doInstall(b);
}
async function doInstall(b) {
    ac();
    if (installEvt) { const ev = installEvt; installEvt = null; ev.prompt(); const r = await ev.userChoice.catch(() => ({})); if (r.outcome === 'accepted' && b) b.remove(); return true; }
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const msg = ios
      ? `<b>Sur iPhone</b>, Apple ne permet pas d'installer avec un bouton.<br><br>Dans <b>Safari</b> : touche <b>Partager</b> (le carré avec une flèche ⬆️), puis <b>« Sur l'écran d'accueil »</b>.`
      : /Android/.test(ua)
        ? `Ouvre le menu <b>⋮</b> du navigateur (en haut à droite), puis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.`
        : `Dans <b>Chrome</b> ou <b>Edge</b>, clique sur l'icône d'installation à droite de la barre d'adresse (un petit écran avec une flèche), ou menu <b>⋮</b> › <b>« Installer »</b>.`;
    infoBox('📲 ' + msg);
}
/* Au démarrage, dans le navigateur : on propose tout de suite d'installer l'appli (une fois par visite) */
function installInvite() {
  let vu = false; try { vu = sessionStorage.getItem('dinde-invite') === '1'; sessionStorage.setItem('dinde-invite', '1'); } catch (e) {}
  if (installed() || vu) return;
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="card"><div class="newtitle">📲 Installe l'appli !</div>
    Elle s'ouvrira en plein écran depuis ton écran d'accueil, comme une vraie appli, et ce sera plus fluide.
    <div class="col"><button class="btn" id="y">Installer</button><button class="link" id="n">Plus tard</button></div></div>`;
  document.body.appendChild(o);
  o.querySelector('#y').onclick = () => { o.remove(); doInstall(document.getElementById('inst')); };
  o.querySelector('#n').onclick = () => o.remove();
}
function infoBox(msg, ok = 'OK') {
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="card">${msg}<div class="col" style="margin-top:16px"><button class="btn" id="y">${ok}</button></div></div>`;
  document.body.appendChild(o); o.querySelector('#y').onclick = () => o.remove(); onCleanup(() => o.remove());
}

/* ================= LE TIRAGE DE LA PARTIE =================
   Tout est calculé à partir du « code de partie » : tous les téléphones qui tapent
   le même code obtiennent exactement le même coupable, les mêmes alibis, etc.     */
function setup(partie) {
  const R = rng(hashStr('dinde|' + norm(partie)));
  const P = (D.joueurs || []).map(j => j.nom);
  const order = shuffle(P, R);
  const oi = order.findIndex(n => isOrga(n));   // l'organisateur ne peut jamais être le voleur
  if (oi === 0) { order.splice(0, 1); order.splice(1 + Math.floor(R() * (order.length - 1)), 0, P.find(n => isOrga(n))); }
  const culprit = order[0], faux = order[1], lone = order[2];
  const lieux = shuffle(D.lieux.map((_, i) => i), R);
  const where = { [lone]: lieux[0], [culprit]: lieux[0] };   // l'alibi (faux) du coupable : avec la personne seule
  const groups = [[faux], [], []];
  order.slice(3).forEach((n, i) => groups[i % 3].push(n));
  groups.forEach((g, gi) => g.forEach(n => { where[n] = lieux[1 + gi]; }));
  const cleared = shuffle(order.slice(3), R).slice(0, 4);
  const pick = (k, excl = []) => shuffle(P.filter(n => !excl.includes(n)), R).slice(0, k);
  const C = D.joueurs.find(j => j.nom === culprit);
  const leurre = shuffle(order.slice(3), R)[0];   // une fausse piste : la « trace » d'un autre innocent
  const RC = D.rumeursCachette || { vraies: [], fausses: [] };
  const rumors = {
    1: [{ txt: `${cap(D.bebe)} aurait été vue avec de la sauce plein les joues et une plume dans les cheveux…`, to: pick(3) },
        { txt: RC.vraies[0], to: pick(3, [culprit]), ex: [culprit] },
        { txt: RC.fausses[0], to: pick(3) }],
    2: [{ txt: C.trace, to: pick(2, [culprit]), ex: [culprit] },
        { txt: D.joueurs.find(j => j.nom === leurre).trace, to: pick(2, [culprit, leurre]), ex: [culprit, leurre], fausse: true },
        { txt: `Il paraît que ${faux} a disparu un bon moment au moment du vol… Très louche !`, to: pick(3, [faux]), ex: [faux] },
        { txt: RC.vraies[1], to: pick(2, [culprit]), ex: [culprit] },
        { txt: RC.fausses[1], to: pick(2) },
        // le mobile du voleur, en version vague : on sait seulement de quelle « famille » de mobile il s'agit (2 ou 3 suspects)
        { txt: (D.famillesMobile && C.famille) ? '🧩 ' + D.famillesMobile[C.famille] : '', to: pick(2, [culprit]), ex: [culprit] }],
    3: [{ txt: `${cap(D.bebe)} avait bien de la sauce sur les joues… mais c'était de la compote de pommes !`, to: pick(3) },
        { txt: `Quelqu'un est formel : sur la silhouette du voleur, on distinguait ${moitie(C.cam.voit, R)}.`, to: pick(2, [culprit]), ex: [culprit] },
        { txt: RC.vraies[2], to: pick(2, [culprit]), ex: [culprit] },
        { txt: RC.fausses[2], to: pick(2) }],
  };
  [1, 2, 3].forEach(k => { rumors[k] = rumors[k].filter(r => r.txt); });
  // personne ne reste sans rumeur : au moins 1 par tour (2 pour l'organisateur, qui n'a pas les codes).
  // Le voleur compte ses fausses rumeurs (tours 2 et 3). Tri déterministe : même résultat sur tous les téléphones.
  [1, 2, 3].forEach(k => {
    const L = rumors[k];
    P.forEach(n => {
      const need = isOrga(n) ? 2 : 1;
      let have = L.filter(r => r.to.includes(n)).length + (n === culprit && k > 1 ? 1 : 0);
      const cands = L.map((r, i) => ({ r, i })).filter(({ r }) => !r.to.includes(n) && !(r.ex || []).includes(n))
        .sort((a, b) => a.r.to.length - b.r.to.length || a.i - b.i);
      for (const { r } of cands) { if (have >= need) break; r.to.push(n); have++; }
    });
  });
  /* Les mobiles circulent : à chaque tour, chacun entend parler du mobile d'une autre personne (jamais le sien, jamais deux fois le même).
     Tout le monde a un mobile : ce n'est pas un indice, juste de quoi se soupçonner à table. Tirage à part pour ne rien changer au reste. */
  const ordre = shuffle(P.slice().sort(), rng(hashStr('mobiles|' + norm(partie))));
  [1, 2, 3].forEach(k => ordre.forEach((n, i) => {
    const sujet = D.joueurs.find(j => j.nom === ordre[(i + k) % ordre.length]);
    if (sujet && sujet.mobileRumeur) rumors[k].push({ txt: '🧩 ' + sujet.mobileRumeur, to: [n], mobile: true });
  }));
  const duo = shuffle([culprit, lone], R);   // bonus des 3 pièces : il reste ces deux-là
  /* La vidéo a été piratée : la moitié des téléphones montrent la vraie image (le voleur),
     l'autre moitié une image truquée (le faux suspect). Le faux suspect et le voleur voient la vraie. */
  const autres = shuffle(P.filter(n => n !== culprit && n !== faux).sort(), rng(hashStr('video|' + norm(partie))));
  const truquee = autres.slice(0, Math.floor((autres.length + 1) / 2));   // autant de téléphones avec la vraie et la fausse vidéo
  return { culprit, faux, lone, where, groups, cleared, rumors, leurre, duo, truquee };
}
/* --- La mise sur écoute ---
   À chaque étape, chacun choisit UN joueur et découvre une de ses rumeurs. Rien ne circule entre les téléphones :
   comme tous connaissent la même partie, chacun peut calculer ce que l'autre a entendu.
   Chez le voleur, au plat et au dessert, on tombe sur une fausse rumeur (sauf le faux suspect : il se reconnaîtrait). */
const ecouteKey = () => 'ecoute:' + norm(partie()) + ':' + me().nom;
function rumeurEcoutee(G, moi, cible, k, deja = []) {
  if (cible === G.culprit && moi !== G.faux && k > 1) {
    const f = fakeRumors(G).find(r => r.k === k && !deja.includes(r.txt)); if (f) return f.txt;
  }
  const su = new Set(deja);
  [1, 2, 3].filter(q => q <= k).forEach(q => G.rumors[q].forEach(r => { if (r.to.includes(moi)) su.add(r.txt); }));
  const surMoi = (D.joueurs.find(j => j.nom === moi) || {}).mobileRumeur;
  const R = rng(hashStr(['ecoute', norm(partie()), moi, cible, k].join('|')));
  for (let q = k; q >= 1; q--) {
    const L = G.rumors[q].filter(r => r.to.includes(cible) && !su.has(r.txt) && r.txt !== '🧩 ' + surMoi);
    const choix = L.some(r => !r.mobile) ? L.filter(r => !r.mobile) : L;   // les indices d'abord, les mobiles sinon
    if (choix.length) return choix[Math.floor(R() * choix.length)].txt;
  }
  return null;
}
/* --- Les lettres du corbeau ---
   Une par étape, lue à voix haute par l'organisateur : une phrase sur le voleur, une sur la dinde, une sur les coulisses.
   Une seule est fausse, et ce n'est jamais le même sujet d'une lettre à l'autre. Tirage à part : le reste de la partie ne change pas. */
function lettres(G) {
  const R = rng(hashStr('corbeau|' + norm(partie()))), K = D.corbeau || {};
  const S = D.joueurs.map(j => j.nom).filter(n => !isOrga(n)), C = D.joueurs.find(j => j.nom === G.culprit), F = D.joueurs.find(j => j.nom === G.faux);
  const lettre = [];
  'AEILOSU'.split('').forEach(l => {
    lettre.push({ l, txt: `Le prénom du voleur contient la lettre « ${l} ».`, ok: n => norm(n).includes(l) });
    lettre.push({ l, txt: `Le prénom du voleur ne contient pas la lettre « ${l} ».`, ok: n => !norm(n).includes(l) });
  });
  const vus = [];
  const surVoleur = vrai => {
    const bon = lettre.filter(x => !vus.includes(x.l) && x.ok(G.culprit) === vrai);
    const large = bon.filter(x => { const n = S.filter(x.ok).length; return n >= 3 && n <= 5; });   // jamais trop précis
    const L = large.length ? large : bon, c = L[Math.floor(R() * L.length)]; vus.push(c.l); return c.txt;
  };
  const coulisses = (k, vrai) => {
    if (k === 1) return vrai ? K.alibiVrai : K.alibiFaux;
    if (k === 2) {
      const fam = Object.keys(K.famillesNon), autres = fam.filter(f => f !== C.famille);
      const L = vrai ? (autres.some(f => f !== F.famille) ? autres.filter(f => f !== F.famille) : autres) : [C.famille];
      return K.famillesNon[L[Math.floor(R() * L.length)]];
    }
    const inn = shuffle(S.filter(n => ![G.culprit, G.faux].includes(n)), R);
    const trio = shuffle(vrai ? [G.culprit, G.faux, inn[0]] : [G.faux, inn[0], inn[1]], R);
    return `Le voleur est l'une de ces trois personnes : ${trio[0]}, ${trio[1]} ou ${trio[2]}.`;
  };
  const menteur = shuffle([0, 1, 2], R);
  return [1, 2, 3].map(k => {
    const m = menteur[k - 1];
    const ph = [{ txt: surVoleur(m !== 0), faux: m === 0 }, { txt: (m !== 1 ? K.dindeVrai : K.dindeFaux)[k - 1], faux: m === 1 }, { txt: coulisses(k, m !== 2), faux: m === 2 }];
    return { k, phrases: shuffle(ph, R) };
  });
}
const lettreHTML = L => `<div class="lettre"><div class="newtitle">✉️ ${TNOM[L.k]}</div><ol>${L.phrases.map(p => `<li>${esc(p.txt)}</li>`).join('')}</ol>
  <p>Une seule de ces phrases est un mensonge…</p><p class="sign">Le corbeau 🐦‍⬛</p></div>`;
function relireCorbeau(max) {
  const L = lettres(setup(partie())).filter(l => l.k <= max);
  infoBox('<div id="lp"></div>');
  const h = [...document.querySelectorAll('.modal #lp')].pop();
  if (L.length === 1) h.innerHTML = lettreHTML(L[0]);
  else pager(h, L.map(lettreHTML), { tabs: L.map(l => TNOM[l.k]), start: L.length - 1, swipe: false });
}
function moitie(voit, R) {   // un seul des deux signes distinctifs
  const parts = voit.split(' et ');
  return parts.length < 2 ? voit : parts[Math.floor(R() * parts.length)];
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function zoneDe(z) { return ({ COUR: 'de la cour', GRENIER: 'du grenier', CABANON: 'du cabanon au fond du jardin', 'ENTRÉE': "de l'entrée", GRANGE: 'de la grange', 'PRÉ': 'du pré', SALON: 'du salon', JARDIN: 'du jardin' })[z] || 'de dehors'; }
const TOURS = { 1: 'Apéro 🥂', 2: 'Plat 🍽️', 3: 'Dessert 🍰' };   // un tour par moment du repas : l'enquête est le fil rouge de la soirée
const TNOM = { 1: 'Apéro', 2: 'Plat', 3: 'Dessert' };

/* Mots magiques pour passer aux tours 2 et 3 : seul l'organisateur les voit, il les annonce à voix haute */
const MOTS = ['GUIRLANDE', 'CHEMINEE', 'BOUGIE', 'TRAINEAU', 'FLOCON', 'ETOILE', 'CLOCHETTE', 'BONNET', 'MOUFLE', 'HOUX', 'GUI', 'CHOCOLAT'];
function motDuTour(k) {
  const h = hashStr('mot|' + norm(partie()));
  const a = h % MOTS.length, b = (a + 1 + (h >>> 8) % (MOTS.length - 1)) % MOTS.length;
  return k === 2 ? MOTS[a] : MOTS[b];
}
const isOrga = n => norm(n) === norm(D.organisateur || '');

/* ---------------- État de l'appareil ---------------- */
const me = () => (D.joueurs || []).find(j => j.nom === LS.get('joueur', null)) || null;
const partie = () => LS.get('partie', null);
const tourKey = () => 'tour:' + norm(partie());
const tour = () => LS.get(tourKey(), 1);
const found = nom => LS.get('codes:' + norm(partie()) + ':' + nom, []);

function start() {
  if (!me()) return nameScreen();
  if (!partie()) return partieScreen();
  if (!LS.get('intro:' + norm(partie()) + ':' + me().nom, false)) return intro();
  hub();
}

/* --- Qui es-tu ? --- */
function nameScreen() {
  setScene('maison');
  const s = screen(`
    <div class="place">Noël au Bois Rouelle</div>
    <h1>Qui a volé<br>la dinde ? 🦃</h1>
    ${installBtn(true)}
    <div class="hint">Une enquête en famille. D'abord… qui es-tu ?</div>
    <div class="pick">${D.joueurs.map((j, i) => `<button class="btn ghost" data-i="${i}">${esc(j.nom)}</button>`).join('')}</div>`, 'fit');
  bindInstall(s);
  s.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    ac(); sfx.pop(); enableTilt(); LS.set('joueur', D.joueurs[+b.dataset.i].nom); leave(start);
  });
}

/* --- Le code de partie --- */
function partieScreen() {
  setScene('maison');
  const s = screen(`
    <h1>🎲 Code<br>de la partie</h1>
    <div class="hint">${esc(D.organisateur || 'Le meneur')} annonce un mot à voix haute. Tout le monde tape <b>exactement le même</b>.</div>
    <div class="tag"><input id="code" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" placeholder="LE MOT" enterkeyhint="go"></div>
    <div class="err" id="err"></div>
    <button class="btn" id="ok">C'est parti ! 🔍</button>
    <button class="link" id="back">← Ce n'est pas moi (${esc(me().nom)})</button>`);
  const inp = s.querySelector('#code');
  const go = () => {
    ac(); const v = norm(inp.value);
    if (v.length < 3) { s.querySelector('#err').textContent = 'Au moins 3 lettres 🙂'; sfx.nope(); return; }
    if (v === 'MARRON' && !TEST) { s.querySelector('#err').textContent = `Ce n'est pas le bon mot : demande à ${D.organisateur || 'ton meneur'} 😉`; sfx.nope(); return; }
    LS.set('partie', v); sfx.win(); leave(start);
  };
  s.querySelector('#ok').onclick = go;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  s.querySelector('#back').onclick = () => { LS.set('joueur', null); leave(start); };
}

/* --- Intro : le vol --- */
function intro() {
  const shots = [
    ['maison2', 'cam-door', 'Un après-midi de fêtes.<br>Au Bois Rouelle, tout le monde<br>se prépare pour le grand repas…'],
    ['grange', 'cam-zoom', 'Dans la cuisine, la dinde aux marrons<br>dorait tranquillement au four…'],
    ['boites', 'cam-pan', '… mais quand on est<br>venu la chercher…'],
  ];
  const s = screen(`<div class="intro-cap" id="cap"></div><div class="dark" id="dark"></div>
    <div class="col intro-end" id="end"></div><button class="link skip" id="skip">Passer ⏭</button>`, 'intro');
  const capEl = s.querySelector('#cap'), end = s.querySelector('#end');
  const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms)); onCleanup(() => timers.forEach(clearTimeout));
  let i = 0;
  const say = (html, cls = 'show') => { capEl.className = 'intro-cap'; void capEl.offsetWidth; capEl.innerHTML = html; capEl.classList.add(cls); };
  function shot() {
    if (i >= shots.length) return finale();
    const [bg, cam, txt] = shots[i++]; setScene(bg, cam); say(txt);
    if (i === 2) later(() => { tone(880, 0.3, 'sine', 0.06); tone(1175, 0.4, 'sine', 0.05, 0.25); }, 1200);
    later(shot, 4200);
  }
  function finale() {
    timers.forEach(clearTimeout);
    s.querySelector('#dark').classList.add('on'); sfx.gloups(); buzz([100, 60, 200]);
    say(`<span class="big">ELLE A DISPARU ! 🦃</span><br>Le voleur est parmi vous…<br><span class="small">Lis ta fiche secrète, discrètement.</span>`, 'stay');
    s.querySelector('#skip').hidden = true;
    end.innerHTML = `<button class="btn" id="go">Comment on joue ? 🔍</button>`;
    end.querySelector('#go').onclick = () => { ac(); LS.set('intro:' + norm(partie()) + ':' + me().nom, true); leave(() => tuto(fiche)); };
  }
  s.querySelector('#skip').onclick = () => { ac(); i = shots.length; finale(); };
  later(shot, 300);
}

/* --- Le hub de l'enquête --- */
function hub() {
  setScene('grange2');
  const G = setup(partie()), p = me(), t = tour(), orga = isOrga(p.nom);
  const myRumors = [1, 2, 3].filter(k => k <= t).flatMap(k => G.rumors[k].filter(r => r.to.includes(p.nom)).map(r => ({ ...r, k })));
  const nFound = found(p.nom).length;
  const nRum = LS.get('vuRum:' + norm(partie()) + ':' + p.nom, 0) < t;
  const nEc = [1, 2, 3].some(k => k <= t && !LS.get(ecouteKey(), {})[k]);
  const nEnig = !orga && t > LS.get('vuEnig:' + norm(partie()) + ':' + p.nom, 0);
  const nCal = Object.values(LS.get('cal:' + norm(partie()) + ':' + p.nom, {})).filter(d => d.e).length;
  const tiles = [
    `<button class="tile" data-go="fiche"><span>📜</span><b>Ma fiche</b><small>À lire discrètement</small></button>`,
    `<button class="tile ${nRum ? 'new' : ''}" data-go="rumeurs"><span>🗣️</span><b>Rumeurs</b><small>${nRum ? '🆕 Nouvelle rumeur !' : nEc ? '🎧 Écoute à faire' : (myRumors.length + (p.nom === G.culprit && t > 1 ? t - 1 : 0)) + ' reçue(s)'}</small></button>`,
    `<button class="tile" data-go="camera"><span>📹</span><b>Caméra</b><small>${t === 3 ? (LS.get('camok:' + norm(partie()) + ':' + p.nom, false) ? 'Image nette ✓' : 'Signal à régler 📡') : t === 2 ? 'Image pixelisée' : 'Image très floue'}</small></button>`,
    orga ? `<button class="tile gold" data-go="tableau"><span>🎩</span><b>Tableau de bord</b><small>Annonces, corbeau, votes</small></button>`
      : `<button class="tile ${nEnig ? 'new' : ''}" data-go="codes"><span>🔎</span><b>Pièces à conviction</b><small>${nEnig ? '🆕 Nouveau témoin !' : nFound + ' / ' + D.codes.length + ' trouvée' + (nFound > 1 ? 's' : '')}</small></button>`,
    `<button class="tile ${t < 3 ? 'wide' : ''}" data-go="calepin"><span>📓</span><b>Mon calepin</b><small>${nCal ? nCal + ' suspect' + (nCal > 1 ? 's' : '') + ' noté' + (nCal > 1 ? 's' : '') : 'Tes notes d\'enquête'}</small></button>`,
    t === 3 ? `<button class="tile gold" data-go="accuser"><span>⚖️</span><b>Accuser</b><small>${LS.get('vote:' + norm(partie()) + ':' + p.nom, null) ? 'Vote enregistré ✓' : 'Qui est le voleur ?'}</small></button>` : ''];
  const s = screen(`
    <div class="place">Qui a volé la dinde ? 🦃</div>
    <ol class="tourbar" aria-label="Tours">${[1, 2, 3].map(k => `<li class="${k === t ? 'on' : k < t ? 'done' : ''}"><i>${k < t ? '✓' : ['', '🥂', '🍽️', '🍰'][k]}</i><span>${TNOM[k]}</span></li>`).join('')}</ol>
    <div class="who">Enquêteur·rice : ${esc(p.nom)} · partie ${esc(partie())}</div>
    <div class="menu grid">${tiles.join('')}</div>
    ${t < 3 ? `<button class="btn ghost" id="next">⏭ Passer au ${TOURS[t + 1]}</button>` : `<button class="btn" id="reveal">🎬 La grande révélation</button>`}
    <div class="links"><button class="link" id="sw">👥 Joueur</button><button class="link" id="chcode">🔑 Code</button><button class="link" id="rules">❓ Règles</button>${installBtn()}${TEST ? '<button class="link" id="test">🧪 Test</button>' : ''}</div>`, 'fit');
  bindInstall(s);
  s.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { ac(); sfx.pop(); const f = { fiche, rumeurs, camera, codes, accuser, calepin, tableau }[b.dataset.go]; leave(() => f()); });
  const nx = s.querySelector('#next');
  if (nx) nx.onclick = () => {
    const passe = () => { LS.set(tourKey(), t + 1); sfx.gobble(); buzz(60); leave(() => { hub(); nouveautes(t + 1); }); };
    if (orga) confirmBox(`Passer au ${TOURS[t + 1]} ? Tu devras ensuite annoncer à voix haute le mot magique : <b class="mot">${motDuTour(t + 1)}</b>`, passe);
    else askWord(t + 1, passe);
  };
  const rv = s.querySelector('#reveal');
  if (rv) rv.onclick = () => confirmBox('Tout le monde a voté ? On révèle la vérité… ensemble !', () => leave(reveal));
  s.querySelector('#sw').onclick = () => { LS.set('joueur', null); leave(start); };
  s.querySelector('#chcode').onclick = () => confirmBox(`Tu joues avec le code <b class="mot">${esc(partie())}</b>. Le changer ?`, () => { LS.set('partie', null); leave(start); });
  s.querySelector('#rules').onclick = () => { ac(); leave(() => tuto(hub)); };
  const tb = s.querySelector('#test'); if (tb) tb.onclick = () => leave(testPanel);
}

/* --- « Quoi de neuf ? » : ce qui change au début de chaque tour --- */
function nouveautes(t) {
  const G = setup(partie()), p = me();
  const nR = G.rumors[t].filter(r => r.to.includes(p.nom)).length + (p.nom === G.culprit ? fakeRumors(G).filter(r => r.k === t).length : 0);
  const items = [
    nR ? `🗣️ <b>${nR} nouvelle${nR > 1 ? 's' : ''} rumeur${nR > 1 ? 's' : ''}</b> pour toi` : `🗣️ Pas de nouvelle rumeur pour toi…`,
    `🎧 Une <b>nouvelle écoute</b> : choisis qui espionner, dans « Rumeurs »`,
    isOrga(p.nom) ? `✉️ Le <b>corbeau</b> a écrit : lis sa lettre à voix haute (Tableau de bord)` : `✉️ ${esc(D.organisateur || 'Le meneur')} va lire une lettre du <b>corbeau</b>…`,
    t === 2 ? `📹 La caméra est moins floue : on devine des couleurs` : `📹 Tu peux maintenant <b>régler la caméra</b> pour une image nette`,
    !isOrga(p.nom) ? `📩 Un nouveau <b>témoignage</b> t'attend dans « Pièces à conviction »` : '',
    t === 3 ? `⚠️ Rumeur : la vidéo aurait été <b>piratée</b> sur certains téléphones… Comparez vos caméras !` : '',
    t === 3 ? `⚖️ Tu peux maintenant <b>accuser</b> le voleur` : ''].filter(Boolean);
  infoBox(`<div class="newtitle">${TOURS[t]} : quoi de neuf ?</div><ul class="news">${items.map(x => `<li>${x}</li>`).join('')}</ul>`, 'On y va ! 🔍');
}

/* --- Les règles en 4 pages (au début de la partie, puis via « ❓ Règles ») --- */
function tuto(next = hub) {
  setScene('grange');
  const s = screen(`<h1>❓ Comment on joue</h1><div id="pgr"></div>`, 'fit');
  const O = esc(D.organisateur || "l'organisateur");
  pager(s.querySelector('#pgr'), [
    `<div class="card"><b>🎯 Le but</b><br>La dinde a disparu, et le voleur est parmi vous !<br><br>
      😇 <b>Innocent·e :</b> pour gagner, trouve <b>qui</b> a volé la dinde, <b>pourquoi</b> (son mobile) et <b>où</b> elle est cachée (une vraie fausse dinde t'attend dans la maison).<br>
      😈 <b>Voleur :</b> fais accuser quelqu'un d'autre.<br><br>
      L'enquête est le <b>fil rouge de la soirée</b> : 🥂 apéro, 🍽️ plat, 🍰 dessert. À chaque étape, ${O} annonce un <b>mot magique</b> qui débloque la suite.</div>`,
    `<div class="card"><b>🔎 Enquêter</b><br>
      📜 <b>Ta fiche :</b> ton rôle, ton alibi et ton mobile.<br>
      🗣️ <b>Rumeurs :</b> des bruits qui courent… certains sont faux !<br>
      📹 <b>Caméra :</b> elle devient plus nette à chaque tour.<br>
      📓 <b>Calepin :</b> note qui tu soupçonnes.<br><br>
      Chaque indice (objet, bruit, trace…) correspond à <b>une seule personne</b>.<br>Enquête quand tu veux : à table, ou en t'éclipsant discrètement.</div>`,
    `<div class="card"><b>🎧 L'écoute</b><br>À chaque étape, espionne <b>un joueur</b> : tu découvres une de ses rumeurs. Le voleur en a de fausses !<br><br>
      <b>✉️ Le corbeau</b><br>À chaque étape, ${O} lit une lettre anonyme : trois phrases, <b>un seul mensonge</b>.<br><br>
      <b>📩 Les témoins</b><br>Leur récit mène à un <b>code caché</b> dans la maison. Trouve-le, remets-le en place, tape-le ici.</div>`,
    `<div class="card"><b>⚖️ La fin</b><br>Au dessert, chacun accuse sur son téléphone, puis annonce <b>à voix haute</b> qui et <b>pourquoi</b> (le mobile) : ${O} note.<br><br>
      🎬 À la fin du repas, tout le monde lance la révélation en même temps… puis ${O} affiche le <b>podium</b>.<br><br>
      😈 Le voleur gagne si la majorité se trompe !</div>
      <button class="btn" id="ok">J'ai compris ! 🔍</button>`],
    { onShow: (k, pg) => { const b = pg.querySelector('#ok'); if (b) b.onclick = () => { ac(); LS.set('tuto:' + norm(partie()) + ':' + me().nom, true); leave(next); }; } });
}

/* --- Le calepin : on marque chaque suspect et on prend des notes --- */
function calepin() {
  setScene('chaises');
  const p = me(), key = 'cal:' + norm(partie()) + ':' + p.nom, data = LS.get(key, {});
  const ETAT = { '': '❔', s: '🔍 Suspect', i: '✔️ Innocent·e' };
  const s = screen(`<h1>📓 Mon calepin</h1>
    <div class="hint">Touche un nom pour le marquer et noter ce que tu sais.</div>
    <div class="cal" id="cal"></div>
    <button class="link" id="corb">✉️ Relire le corbeau</button>${backBtn}`, 'fit');
  s.querySelector('#corb').onclick = () => { ac(); relireCorbeau(tour()); };
  const render = () => {
    s.querySelector('#cal').innerHTML = D.joueurs.filter(j => j.nom !== p.nom).map(j => { const d = data[j.nom] || {};
      return `<button class="calrow e-${d.e || 'n'}" data-n="${esc(j.nom)}"><b>${esc(j.nom)}</b><i>${ETAT[d.e || '']}</i><small>${d.t ? esc(d.t) : ''}</small></button>`; }).join('');
    s.querySelectorAll('[data-n]').forEach(b => b.onclick = () => edit(b.dataset.n));
  };
  function edit(n) {
    ac(); const d = data[n] || {}; let e = d.e || '';
    const o = document.createElement('div'); o.className = 'modal';
    o.innerHTML = `<div class="card"><div class="newtitle">${esc(n)}</div>
      <div class="seg">${[['', '❔ Je ne sais pas'], ['s', '🔍 Suspect'], ['i', '✔️ Innocent·e']].map(([k, l]) => `<button class="link ${k === e ? 'sel' : ''}" data-e="${k}">${l}</button>`).join('')}</div>
      <textarea id="tx" maxlength="200" placeholder="Mes notes… (alibi, objets, rumeurs)">${esc(d.t || '')}</textarea>
      <div class="col"><button class="btn" id="y">Noter ✍️</button><button class="link" id="n">Annuler</button></div></div>`;
    document.body.appendChild(o); onCleanup(() => o.remove());
    o.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { e = b.dataset.e; o.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('sel', x === b)); tone(600, 0.04, 'triangle', 0.08); });
    o.querySelector('#y').onclick = () => { data[n] = { e, t: o.querySelector('#tx').value.trim() }; LS.set(key, data); o.remove(); sfx.pop(); render(); };
    o.querySelector('#n').onclick = () => o.remove();
  }
  render(); bindBack(s);
}

/* --- Le tableau de bord de l'organisateur --- */
function tableau() {
  setScene('boites');
  const t = tour(), P = 'urne:' + norm(partie());
  const s = screen(`<h1>🎩 Tableau de bord</h1><div id="pgr"></div>${backBtn}`, 'fit');
  const ANNONCE = {
    1: `🥂 <b>À l'apéro</b> : lance la partie avec le code de partie. Chacun lit sa fiche, puis tu lis la <b>lettre du corbeau</b> (onglet ✉️) !`,
    2: `🍽️ <b>Quand le plat arrive</b>, annonce : « Le mot magique est <b class="mot">${motDuTour(2)}</b> ! » Puis lis la lettre du corbeau.`,
    3: `🍰 <b>Quand le dessert arrive</b>, annonce : « Le mot magique est <b class="mot">${motDuTour(3)}</b> ! » Puis lis la dernière lettre. À la fin du repas : les accusations à voix haute, la révélation et le podium.` };
  const pageTour = () => `<div class="small">Le fil rouge de la soirée, étape par étape :</div>
    <div class="clues">${[1, 2, 3].map(k => `<div class="clue ${k === t ? 'bonus' : k < t ? 'done' : ''}">${k < t ? '✓ ' : ''}${ANNONCE[k]}</div>`).join('')}</div>
    <div class="card tip">💡 Pas besoin de minuteur : on enquête quand on veut pendant le repas, en s'éclipsant discrètement de table.</div>`;
  const pageCorbeau = () => { const L = lettres(setup(partie()));
    return `<div class="small">📖 À lire à toute la table, à voix haute</div>
      <div class="card">${lettreHTML(L[t - 1])}</div>${t > 1 ? '<button class="link" id="anc">✉️ Relire les lettres précédentes</button>' : ''}`; };
  const pageCache = () => { const C = LS.get('cache:' + norm(partie()), {});
    return `<div class="small">Coche au fur et à mesure que tu caches (et pense à tout récupérer après la partie !)</div>
      <div class="clues">${[...D.codes.map(c => [c.code, c.ou]), [D.dinde.code, '🦃 La dinde : ' + D.dinde.ou]].map(([code, ou]) =>
        `<button class="clue check ${C[code] ? 'sel' : ''}" data-c="${esc(code)}"><i>${C[code] ? '☑' : '☐'}</i> <b>${esc(code)}</b><br>${esc(ou)}</button>`).join('')}</div>`; };
  const pageVote = () => { if (t < 3) return `<div class="clue locked">🔒 Les votes se notent à la fin du repas.</div>`;
    const U = LS.get(P, {});
    return `<div class="small">1. Chacun annonce à voix haute <b>qui</b> il accuse et <b>pourquoi</b> : touche son nom pour noter.<br>2. Après la révélation, coche 🧩 (bon mobile) et 🦃 (dinde retrouvée), puis affiche le podium.</div>
      <div class="urne">${D.joueurs.map(j => { const v = U[j.nom] || {}; return `<button class="clue" data-v="${esc(j.nom)}"><b>${esc(j.nom)}</b> ➜ ${v.qui ? esc(v.qui) : '…'}${v.mob ? ' 🧩' : ''}${v.dinde ? ' 🦃' : ''}</button>`; }).join('')}</div>
      <button class="btn" id="pod">🏆 Afficher le podium</button>`; };
  const PG = pager(s.querySelector('#pgr'), [pageTour, pageCorbeau, pageCache, pageVote], { tabs: ['📣 Dire', '✉️ Lettre', '📦 Caches', '🗳️ Votes'], swipe: false, start: LS.get('vuCorb:' + norm(partie()), 0) < t ? (t === 1 ? 0 : 1) : t === 3 ? 3 : 0, onShow: (k, pg) => {
    if (k === 1) { LS.set('vuCorb:' + norm(partie()), t);
      const an = pg.querySelector('#anc'); if (an) an.onclick = () => { ac(); relireCorbeau(t - 1); }; }
    if (k === 2) pg.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const C = LS.get('cache:' + norm(partie()), {}); C[b.dataset.c] = !C[b.dataset.c]; LS.set('cache:' + norm(partie()), C); tone(600, 0.04, 'triangle', 0.08);
      b.classList.toggle('sel', C[b.dataset.c]); b.querySelector('i').textContent = C[b.dataset.c] ? '☑' : '☐'; });
    if (k === 3 && t === 3) {
      pg.querySelectorAll('[data-v]').forEach(b => b.onclick = () => noteVote(b.dataset.v, () => PG.show(3)));
      pg.querySelector('#pod').onclick = () => confirmBox('Tout le monde a vu sa grande révélation ? On affiche le podium !', () => leave(podium));
    }
  } });
  bindBack(s);
}
function noteVote(nom, done) {
  const P = 'urne:' + norm(partie()), U = LS.get(P, {}), v = U[nom] || {}; let qui = v.qui, dinde = !!v.dinde, mob = !!v.mob;
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="card"><div class="newtitle">${esc(nom)} accuse…</div>
    <div class="pick">${D.joueurs.filter(j => j.nom !== nom).map(j => `<button class="btn ghost ${qui === j.nom ? 'sel' : ''}" data-q="${esc(j.nom)}">${esc(j.nom)}</button>`).join('')}</div>
    <div class="seg"><button class="link check ${mob ? 'sel' : ''}" id="mb">${mob ? '☑' : '☐'} 🧩 Bon mobile</button>
    <button class="link check ${dinde ? 'sel' : ''}" id="dd">${dinde ? '☑' : '☐'} 🦃 A retrouvé la dinde</button></div>
    <div class="col"><button class="btn" id="y">Noter</button><button class="link" id="n">Annuler</button></div></div>`;
  document.body.appendChild(o); onCleanup(() => o.remove());
  o.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { qui = b.dataset.q; o.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('sel', x === b)); tone(600, 0.04, 'triangle', 0.08); });
  const dd = o.querySelector('#dd'); dd.onclick = () => { dinde = !dinde; dd.classList.toggle('sel', dinde); dd.textContent = (dinde ? '☑' : '☐') + ' 🦃 A retrouvé la dinde'; };
  const mb = o.querySelector('#mb'); mb.onclick = () => { mob = !mob; mb.classList.toggle('sel', mob); mb.textContent = (mob ? '☑' : '☐') + ' 🧩 Bon mobile'; };
  o.querySelector('#y').onclick = () => { U[nom] = { qui, dinde, mob }; LS.set(P, U); o.remove(); sfx.pop(); done(); };
  o.querySelector('#n').onclick = () => o.remove();
}

/* --- Le podium (sur le téléphone de l'organisateur, après la révélation) --- */
function podium() {
  setScene('maison', 'cam-zoom');
  const G = setup(partie()), U = LS.get('urne:' + norm(partie()), {}), V = G.culprit;
  const votants = Object.keys(U).filter(n => n !== V && U[n].qui);
  const compte = {}; Object.values(U).forEach(v => { if (v.qui) compte[v.qui] = (compte[v.qui] || 0) + 1; });
  const justes = votants.filter(n => U[n].qui === V), grands = justes.filter(n => U[n].dinde && U[n].mob), fins = justes.filter(n => !(U[n].dinde && U[n].mob));
  const dindes = Object.keys(U).filter(n => U[n].dinde), mobs = Object.keys(U).filter(n => n !== V && U[n].mob && U[n].qui === V);
  const max = Math.max(1, ...Object.values(compte));
  const tort = Object.entries(compte).filter(([n]) => n !== V).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  const gagne = justes.length * 2 <= votants.length;
  const s = screen(`<div id="pgr"></div><button class="back" id="back">← Retour à l'enquête</button>`, 'fit');
  pager(s.querySelector('#pgr'), [
    `<div class="place">🗳️ Le dépouillement</div>
     <div class="bars-v">${Object.entries(compte).sort((a, b) => b[1] - a[1]).map(([n, k]) => `<div class="barv ${n === V ? 'v' : ''}"><b>${esc(n)}${n === V ? ' 🦃' : ''}</b><span style="width:${k / max * 100}%">${k}</span></div>`).join('') || '<div class="clue">Aucun vote noté…</div>'}</div>`,
    `<div class="place">🏆 Le podium</div>
     <div class="card verdict">${gagne ? `😈 <b>${esc(V)}</b> s'en sort ! Seulement ${justes.length} voix sur ${votants.length} : le voleur gagne !` : `🚔 <b>${esc(V)}</b> est démasqué·e par ${justes.length} voix sur ${votants.length} !`}</div>
     <div class="clues">
       <div class="clue">🏆 <b>Grand${grands.length > 1 ? 's' : ''} détective${grands.length > 1 ? 's' : ''}</b> (qui + pourquoi + la dinde) : ${grands.length ? list(grands) : 'personne…'}</div>
       <div class="clue">🕵️ <b>Fins limiers</b> (voleur démasqué) : ${fins.length ? list(fins) : 'personne…'}</div>
       <div class="clue">🦃 <b>Dinde retrouvée par</b> : ${dindes.length ? list(dindes) : 'personne !'}</div>
       <div class="clue">🧩 <b>Mobile trouvé par</b> : ${mobs.length ? list(mobs) : 'personne !'}</div>
       ${tort ? `<div class="clue">🎭 <b>Le plus soupçonné à tort</b> : ${esc(tort[0])} (${tort[1]} voix)</div>` : ''}
     </div>`], { start: 0 });
  setTimeout(() => { sfx.win(); confetti(100); }, 400);
  s.querySelector('#back').onclick = () => leave(tableau);
}
function askWord(k, ok) {
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="card">Pour passer au ${TOURS[k]}, tape le <b>mot magique</b> annoncé par ${esc(D.organisateur || "l'organisateur")} :
    <input class="motin" id="w" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters">
    <div class="err" id="e" style="color:var(--rouge);text-shadow:none"></div>
    <div class="col"><button class="btn" id="y">Valider</button><button class="link" id="n" style="color:var(--encre)">Annuler</button></div></div>`;
  document.body.appendChild(o);
  const w = o.querySelector('#w'); setTimeout(() => w.focus(), 100);
  const go = () => { ac(); if (flat(w.value) === flat(motDuTour(k))) { o.remove(); ok(); } else { sfx.nope(); o.querySelector('#e').textContent = 'Ce n\'est pas le bon mot… 🤔'; } };
  o.querySelector('#y').onclick = go; w.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  o.querySelector('#n').onclick = () => o.remove();
  onCleanup(() => o.remove());
}
function confirmBox(msg, yes) {
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="card">${msg}<div class="col" style="margin-top:16px"><button class="btn" id="y">Oui !</button><button class="link" id="n">Annuler</button></div></div>`;
  document.body.appendChild(o);
  o.querySelector('#y').onclick = () => { o.remove(); ac(); yes(); };
  o.querySelector('#n').onclick = () => o.remove();
  onCleanup(() => o.remove());
}
const backBtn = '<button class="back" id="back">← Retour à l\'enquête</button>';
const bindBack = s => { s.querySelector('#back').onclick = () => { ac(); leave(hub); }; };

/* --- Fiche secrète (à lire en gardant le doigt appuyé) --- */
function fichePages(p, G) {
  const j = p, lieu = i => D.lieux[i];
  const mates = n => Object.keys(G.where).filter(x => x !== n && x !== G.culprit && G.where[x] === G.where[n]);
  const head = role => `<div class="persona">Tu es <b>${p.nom}</b>, ${j.titre}.</div>${role}`;
  const regles = `<div class="sec"><b>📏 La règle :</b> les innocents disent la vérité sur leur alibi. Le voleur, lui, a le droit de mentir.</div>
    <div class="howto">🔎 <b>Comment enquêter :</b> chaque indice (objet vu par la caméra, bruit, trace, rumeur…) correspond à <b>une seule personne de la famille</b>. À toi de deviner laquelle !</div>`;
  if (p.nom === G.culprit) {
    const outils = [
      `<b>Ton alibi de secours :</b> si ${G.lone} jure qu'il·elle était seul·e, réponds : « Tu étais tellement dans ton truc que tu ne m'as pas vu·e ! J'étais resté·e près de l'entrée. » Et décris le lieu (${lieu(G.where[G.lone])}) pour faire vrai.`,
      `<b>Tes fausses rumeurs :</b> dans ton écran « Rumeurs », certaines rumeurs sont <b>fausses</b> et accusent ${G.faux}. Si quelqu'un te met sur écoute au plat ou au dessert, c'est là-dessus qu'il tombera ! Raconte-les aussi, l'air de rien.`,
      `<b>Tu as piraté la vidéo :</b> sur la moitié des téléphones, la caméra montre les objets de ${G.faux} au lieu des tiens ! Et sur le tien, garde le doigt appuyé <b>une seconde</b> sur l'image pour afficher la fausse version (refais-le pour revenir). Personne ne voit de bouton 😉`,
      `<b>Les pièces à conviction :</b> la n°1 révèle que la dinde est au rez-de-chaussée : si tu la trouves, garde-la pour toi. La n°2 innocente 4 personnes, jamais toi : fais croire que tu l'as trouvée… et que ton nom est dedans !`,
      `<b>Éloigne-les de la dinde :</b> parle du bruit de vaisselle, des pas à l'étage, du lit bizarrement bombé… et si quelqu'un traîne près de la buanderie, trouve-lui vite une autre occupation 😉`,
      `<b>Joue l'enquêteur zélé :</b> interroge tout le monde sur son alibi, prends des notes, et pose beaucoup de questions à ${G.faux}.`];
    const boite = (a, b) => `<div class="sec tools"><b>🎭 Ta boîte à outils de voleur (${a / 2 + 1}/3)</b><ul>${outils.slice(a, b).map(x => `<li>${x}</li>`).join('')}</ul></div>`;
    return [
      head(`<div class="role bad">🦃 C'EST TOI LE VOLEUR !</div>`) + `<div class="sec">Cet après-midi, tu as filé en douce à la cuisine et tu as caché la dinde <b>${D.dinde.ou}</b>.</div>
        <div class="sec">Ton alibi officiel : « J'étais <b>${lieu(G.where[G.lone])}</b>, avec <b>${G.lone}</b>. »<br>Problème : ${G.lone} pourrait bien dire le contraire… À toi de semer le doute !</div>`,
      `${j.mobile ? `<div class="sec"><b>🧩 Ton vrai mobile :</b> ${j.mobile}</div>` : ''}<div class="sec"><b>🎯 Ton but :</b> fais accuser quelqu'un d'autre. ${G.faux}, par exemple, a l'air de cacher quelque chose… Profites-en !</div>
        <div class="sec"><b>⚠️ Attention :</b> une caméra surveille le Bois Rouelle… et elle pourrait te reconnaître à : <b>${j.cam.voit}</b>.</div>`,
      boite(0, 2), boite(2, 4), boite(4, 6), regles];
  }
  let alibi;
  if (p.nom === G.faux) {
    alibi = `Tu n'as pas volé la dinde. Mais au moment du vol… <b>${D.escapade}</b>.<br>Tu préférerais mourir que de l'avouer : dis que tu n'as pas bougé <b>${lieu(G.where[p.nom])}</b>, avec ${list(mates(p.nom))}.`;
  } else if (p.nom === G.lone) {
    alibi = `Au moment du vol, cet après-midi, tu étais <b>${lieu(G.where[p.nom])}</b>, <b>tout·e seul·e</b>. Personne n'est passé te voir, tu en es sûr·e.`;
  } else {
    const m = mates(p.nom);
    alibi = `Au moment du vol, cet après-midi, tu étais <b>${lieu(G.where[p.nom])}</b>, avec ${list(m)}.`;
    if (m.includes(G.faux)) alibi += `<br>D'ailleurs, <b>${G.faux}</b> s'est absenté·e une dizaine de minutes… Bizarre.`;
  }
  return [
    head(`<div class="role good">😇 Tu es innocent·e</div>`) + `<div class="sec">${alibi}</div>`,
    `${j.mobile ? `<div class="sec"><b>🧩 Ton mobile :</b> ${j.mobile}<br><i>Tu n'as rien volé… mais avoue que l'idée t'a traversé l'esprit ! Chacun a le sien, et à table, ça peut te rendre suspect·e.</i></div>` : ''}<div class="sec"><b>🎯 Pour gagner, trouve :</b><br>🕵️ <b>qui</b> a volé la dinde,<br>🧩 <b>pourquoi</b> (son mobile),<br>${isOrga(p.nom) ? "🦃 et toi, pas besoin du <b>où</b> : c'est toi qui as caché la dinde !" : "🦃 <b>où</b> elle est cachée : une vraie fausse dinde t'attend quelque part dans la maison !"}</div>`,
    regles];
}
function fiche() {
  setScene('chaises');
  const G = setup(partie()), p = me();
  const s = screen(`<h1>📜 Ta fiche secrète</h1>
    <div class="hint">Garde le doigt appuyé pour lire, écran caché 🤫</div>
    <div id="pgr"></div>${backBtn}`, 'fit');
  const P = pager(s.querySelector('#pgr'), fichePages(p, G), { pageClass: 'card fiche', swipe: false });
  const f = P.page;
  const show = e => { e.preventDefault(); f.classList.add('open'); }, hide = () => f.classList.remove('open');
  f.addEventListener('pointerdown', show); ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => f.addEventListener(ev, hide));
  f.addEventListener('contextmenu', e => e.preventDefault());
  bindBack(s);
}

/* --- Rumeurs --- */
function rumeurs() {
  setScene('pipi');
  const nouvelles = LS.get('vuRum:' + norm(partie()) + ':' + me().nom, 0) < tour();
  LS.set('vuRum:' + norm(partie()) + ':' + me().nom, tour());
  const G = setup(partie()), p = me(), t = tour();
  const mine = [1, 2, 3].filter(k => k <= t).flatMap(k => G.rumors[k].filter(r => r.to.includes(p.nom)).map(r => ({ ...r, k })));
  if (p.nom === G.culprit) mine.push(...fakeRumors(G).filter(r => r.k <= t));
  mine.sort((a, b) => a.k - b.k);
  const s = screen(`<h1>🗣️ Les rumeurs</h1>
    <div class="hint">Ce qu'on t'a glissé à l'oreille… Attention, une rumeur peut être fausse !</div>
    <div id="pgr"></div>${backBtn}`, 'fit');
  const ks = [1, 2, 3].filter(k => k <= t), autres = D.joueurs.filter(j => j.nom !== p.nom).map(j => j.nom);
  const ecoute = () => {
    const E = LS.get(ecouteKey(), {}), k = ks.find(q => !E[q]);
    const passees = `<div class="clues bubbles">${ks.filter(q => E[q]).map(q => `<div class="clue"><small>🎧 ${TNOM[q]} · chez ${esc(E[q].qui)}</small>${E[q].txt ? `« ${esc(E[q].txt)} »` : 'Rien de neuf : cette personne en sait autant que toi !'}</div>`).join('')}</div>`;
    return k ? `<div class="card tip">🎧 <b>Écoute (${TNOM[k]}) :</b> choisis en secret quelqu'un à espionner. Tu découvriras une de ses rumeurs. <b>Une seule par étape.</b></div>
        <div class="pick">${autres.map(n => `<button class="btn ghost" data-e="${esc(n)}">${esc(n)}</button>`).join('')}</div>${ks.some(q => E[q]) ? '<button class="link" id="passees">🎧 Mes écoutes précédentes</button>' : ''}`
      : passees + `<div class="small">${t < 3 ? `🔒 Prochaine écoute au ${TOURS[t + 1]}` : 'Tu as utilisé toutes tes écoutes.'}</div>`;
  };
  const aFaire = ks.some(k => !LS.get(ecouteKey(), {})[k]);
  const PG = pager(s.querySelector('#pgr'), [...ks.map(k => () => { const rs = mine.filter(r => r.k === k);
    return `<div class="clues bubbles">${rs.length ? rs.map(r => `<div class="clue">« ${esc(r.txt)} »</div>`).join('')
      : `<div class="clue">Personne ne t'a rien glissé à l'oreille à ce tour-là…</div>`}</div>`; }), ecoute],
    { tabs: [...ks.map(k => TNOM[k]), '🎧 Écoute'], start: nouvelles || !aFaire ? ks.length - 1 : ks.length, swipe: false, onShow: (i, pg) => {
      if (i !== ks.length) return;
      const an = pg.querySelector('#passees'), E0 = LS.get(ecouteKey(), {});
      if (an) an.onclick = () => { ac(); infoBox(ks.filter(q => E0[q]).map(q => `<p><b>${TNOM[q]}, chez ${esc(E0[q].qui)} :</b><br>${E0[q].txt ? `« ${esc(E0[q].txt)} »` : 'rien de neuf'}</p>`).join('')); };
      pg.querySelectorAll('[data-e]').forEach(b => b.onclick = () => confirmBox(`Mettre <b>${esc(b.dataset.e)}</b> sur écoute ? Tu ne pourras plus changer.`, () => {
        const E = LS.get(ecouteKey(), {}), k = ks.find(q => !E[q]); if (!k) return;
        E[k] = { qui: b.dataset.e, txt: rumeurEcoutee(G, p.nom, b.dataset.e, k, Object.values(E).map(x => x.txt)) };
        LS.set(ecouteKey(), E); sfx.pop(); buzz(40); PG.show(ks.length);
      }));
    } });
  bindBack(s);
}

/* Les fausses rumeurs que le voleur peut montrer comme « preuves » : elles accusent le faux suspect */
function fakeRumors(G) {
  const F = D.joueurs.find(j => j.nom === G.faux);
  const C = D.joueurs.find(j => j.nom === G.culprit);
  const fm = (D.famillesMobile && F.famille && F.famille !== C.famille) ? [{ k: 2, txt: '🧩 ' + D.famillesMobile[F.famille] }] : [];
  return [{ k: 2, txt: F.trace }, ...fm, { k: 3, txt: `Quelqu'un est formel : sur la silhouette du voleur, on distinguait ${F.cam.voit.split(' et ')[0]}.` }];
}

/* --- Caméra de surveillance ---
   Tour 1 : silhouette floue. Tour 2 : image pixelisée (on devine des couleurs).
   Tour 3 : le signal est brouillé : il faut régler 3 boutons pour obtenir l'image nette (une fois réussi, c'est gardé). */
function camera(truquee = false) {
  const G = setup(partie()), t = tour(), p = me(), isThief = p.nom === G.culprit;
  const fausse = isThief ? truquee : G.truquee.includes(p.nom);   // ce téléphone montre-t-il la vidéo piratée ?
  const C = D.joueurs.find(j => j.nom === (fausse ? G.faux : G.culprit));
  const okKey = 'camok:' + norm(partie()) + ':' + p.nom;
  let solved = t === 3 && LS.get(okKey, false);
  setScene('maison2');
  const caps = {
    1: `Une silhouette traverse la maison en plein après-midi, la dinde sous le bras… L'image est bien trop floue.`,
    2: `On devine des couleurs… mais l'image est très pixelisée. Au prochain tour, tu pourras régler le signal !`,
  };
  const caption = () => t < 3 ? caps[t] : solved ? `Image nette ! On distingue clairement : <b>${C.cam.voit}</b>. Une seule personne de la famille correspond…` : `📡 Le signal est brouillé ! Règle les 3 boutons pour rendre l'image nette.`;
  const knobs = ['📻 Fréquence', '🌗 Contraste', '🔍 Mise au point'];
  const s = screen(`<h1>📹 La caméra</h1>
    <div class="cctv ${t === 3 && !solved ? '' : 'big'}"><canvas id="cv" width="360" height="480"></canvas><div class="scan"></div>
      <div class="rec">● REC  CAM 2 · MAISON</div></div>
    <div class="clue" id="cap">${caption()}</div>
    ${t === 3 && !solved ? `<div class="tuner">${knobs.map((k, i) => `<label><span>${k}<b class="bars" id="b${i}">▂</b></span><input type="range" min="0" max="100" value="${[8, 92, 15][i]}" data-k="${i}"></label>`).join('')}</div>` : ''}
${backBtn}`, 'fit');
  bindBack(s);
  if (isThief) {   // appui long (1 s) sur l'image : on truque / on remet la vraie image
    const box = s.querySelector('.cctv'); let lp = 0;
    box.addEventListener('pointerdown', () => { lp = setTimeout(() => { buzz(30); camera(!truquee); }, 1000); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => box.addEventListener(ev, () => clearTimeout(lp)));
    box.addEventListener('contextmenu', e => e.preventDefault());
    onCleanup(() => clearTimeout(lp));
  }
  const cv = s.querySelector('#cv'), c = cv.getContext('2d'), img = new Image();
  let base = null;
  // cibles des boutons : propres à chaque joueur (on ne peut pas copier les réglages du voisin)
  const R = rng(hashStr('cam|' + norm(partie()) + '|' + p.nom));
  const target = [0, 1, 2].map(() => 20 + Math.floor(R() * 60));
  const vals = [8, 92, 15];
  const closeness = i => Math.max(0, 1 - Math.abs(vals[i] - target[i]) / 45);   // 1 = parfait
  function quality() { return t < 3 ? 0 : solved ? 1 : Math.min(...[0, 1, 2].map(closeness)); }

  const t0 = performance.now();
  function draw() {
    if (!base) return;
    c.putImageData(base, 0, 0);
    // la silhouette marche d'un bout à l'autre de l'image, la dinde sous le bras (8 images/s, comme une vraie caméra)
    const ph = (performance.now() - t0) / 1000;
    const dx = 62 * Math.sin(ph * Math.PI * 2 / 10);             // va-et-vient lent
    const v = Math.abs(Math.cos(ph * Math.PI * 2 / 10));          // vitesse : on piétine aux demi-tours
    const pas = Math.sin(ph * 9) * 9 * v, bob = Math.abs(Math.sin(ph * 9)) * 3 * v;
    c.save(); c.translate(dx, -bob);
    c.fillStyle = 'rgba(5,10,5,.92)';
    c.beginPath(); c.arc(170, 250, 24, 0, 7); c.fill();
    c.beginPath(); c.moveTo(140, 278); c.quadraticCurveTo(170, 266, 200, 278); c.lineTo(212, 372); c.lineTo(128, 372); c.closePath(); c.fill();
    c.fillRect(136 + pas, 368, 22, 66 + bob); c.fillRect(182 - pas, 368, 22, 66 + bob);
    const q = quality();
    const px = t === 1 ? 3 : t === 2 ? 8 : Math.round(6 + Math.pow(q, 3) * 154);   // 6 (bouillie) → 160 (net)
    const POS = { torse: [170, 326, 100], pieds: [170, 418, 78], visage: [170, 254, 56], tete: [170, 216, 92], main: [236, 322, 56] };
    const ORDRE = ['torse', 'pieds', 'visage', 'tete', 'main'];
    C.cam.objets.slice().sort((a, b) => ORDRE.indexOf(a[1]) - ORDRE.indexOf(b[1])).forEach(([what, where]) => {
      const P = POS[where] || POS.main; pix(c, what, P[0], P[1], P[2], px);
    });
    pix(c, '🦃', 100, 322, 58, t === 1 ? 7 : 12);
    c.restore();
    if (t === 3 && !solved) {   // parasites tant que ce n'est pas réglé
      const noiseAmt = 1 - q;
      for (let k = 0; k < 120 * noiseAmt; k++) { c.fillStyle = `rgba(200,255,200,${Math.random() * 0.35})`; c.fillRect(Math.random() * 360, Math.random() * 480, rand(2, 40), rand(1, 3)); }
    }
  }
  img.onload = () => {
    const W = 360, H = 480, k = Math.max(W / img.width, H / img.height);
    c.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
    const im = c.getImageData(0, 0, W, H), d = im.data;
    for (let i = 0; i < d.length; i += 4) {   // vision de nuit verdâtre + grain
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) * 0.9 + (Math.random() - 0.5) * 40;
      d[i] = l * 0.55; d[i + 1] = l * 1.05; d[i + 2] = l * 0.6;
    }
    base = im; draw();
    const anim = setInterval(draw, 125); onCleanup(() => clearInterval(anim));
  };
  img.src = 'bg/maison2.jpg';

  // le réglage du signal (tour 3)
  const BARS = ['▂', '▂▃', '▂▃▅', '▂▃▅▆', '▂▃▅▆█'];
  let lastTick = 0, holdT = 0;
  s.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('input', () => {
    if (solved) return;
    ac(); const i = +inp.dataset.k; vals[i] = +inp.value;
    const cl = closeness(i);
    s.querySelector('#b' + i).textContent = BARS[Math.min(4, Math.floor(cl * 5))];
    s.querySelector('#b' + i).className = 'bars' + (cl > 0.9 ? ' hot' : '');
    if (performance.now() - lastTick > 70) { lastTick = performance.now(); tone(300 + cl * 700, 0.04, 'sine', 0.06); noise(0.03, 0.04 * (1 - cl), 3000); }
    draw();
    clearTimeout(holdT);
    if ([0, 1, 2].every(k => closeness(k) > 0.9)) holdT = setTimeout(() => {   // il faut tenir le bon réglage un instant
      solved = true; LS.set(okKey, true); sfx.win(); buzz([40, 30, 80]); burst(cv, 24);
      s.querySelector('#cap').innerHTML = caption(); const tu = s.querySelector('.tuner'); if (tu) tu.remove(); s.querySelector('.cctv').classList.add('big'); draw();
    }, 700);
  }));
  onCleanup(() => clearTimeout(holdT));
}

/* dessin d'un objet (emoji ou dessin spécial), pixelisé selon px */
function pix(c, what, x, y, size, px) {
  const o = document.createElement('canvas'); o.width = o.height = px; const g = o.getContext('2d'), u = px / 100;
  if (what === 'MOUSTACHE') {
    g.fillStyle = '#e8e2d0';
    g.beginPath(); g.moveTo(50 * u, 42 * u);
    g.bezierCurveTo(30 * u, 30 * u, 12 * u, 40 * u, 6 * u, 62 * u); g.bezierCurveTo(16 * u, 52 * u, 30 * u, 62 * u, 50 * u, 56 * u);
    g.bezierCurveTo(70 * u, 62 * u, 84 * u, 52 * u, 94 * u, 62 * u); g.bezierCurveTo(88 * u, 40 * u, 70 * u, 30 * u, 50 * u, 42 * u); g.fill();
  } else if (what === 'BOTTES') {
    g.fillStyle = '#3f8f4a';
    [18, 58].forEach(x0 => { g.fillRect(x0 * u, 18 * u, 22 * u, 58 * u); g.beginPath(); g.ellipse((x0 + 14) * u, 80 * u, 22 * u, 9 * u, 0, 0, 7); g.fill(); });
    g.fillStyle = '#2c6b35'; g.fillRect(16 * u, 16 * u, 26 * u, 7 * u); g.fillRect(56 * u, 16 * u, 26 * u, 7 * u);
  } else if (what === 'TRUELLE') {
    g.fillStyle = '#c9d0d6'; g.beginPath(); g.moveTo(22 * u, 30 * u); g.lineTo(78 * u, 30 * u); g.lineTo(50 * u, 92 * u); g.closePath(); g.fill();
    g.fillStyle = '#8a5a2b'; g.fillRect(45 * u, 6 * u, 10 * u, 26 * u);
  } else if (what.startsWith('TSHIRT')) {
    g.fillStyle = { TSHIRT_GEEK: '#4a5060', TSHIRT_FRANCE: '#1f3a8a', TSHIRT_CELINE: '#f7a8c8', TSHIRT_MARSEILLE: '#f4f8ff', TSHIRT_AMOURS: '#fbf3e4' }[what] || '#ddd';
    g.beginPath(); g.moveTo(30 * u, 6 * u); g.lineTo(70 * u, 6 * u); g.lineTo(98 * u, 24 * u); g.lineTo(86 * u, 42 * u); g.lineTo(76 * u, 36 * u);
    g.lineTo(76 * u, 96 * u); g.lineTo(24 * u, 96 * u); g.lineTo(24 * u, 36 * u); g.lineTo(14 * u, 42 * u); g.lineTo(2 * u, 24 * u); g.closePath(); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (what === 'TSHIRT_GEEK') {   // t-shirt noir de développeur
      g.fillStyle = '#5fe37a'; g.font = `bold ${26 * u}px monospace`; g.textBaseline = 'middle'; g.fillText('</>', 50 * u, 52 * u);
      g.font = `bold ${9 * u}px monospace`; g.fillText('GAME ON', 50 * u, 76 * u);
    } else if (what === 'TSHIRT_FRANCE') {
      g.fillStyle = '#fff'; g.fillRect(40 * u, 6 * u, 7 * u, 8 * u); g.fillStyle = '#e63946'; g.fillRect(53 * u, 6 * u, 7 * u, 8 * u); g.fillStyle = '#9bb4ff'; g.fillRect(47 * u, 6 * u, 6 * u, 8 * u);
      g.fillStyle = '#fff'; g.font = `bold ${34 * u}px sans-serif`; g.textBaseline = 'middle'; g.fillText('10', 50 * u, 62 * u);
    } else if (what === 'TSHIRT_AMOURS') {
      g.fillStyle = '#c0392b'; g.font = `italic bold ${14 * u}px Georgia, serif`; g.fillText('À nos', 50 * u, 56 * u); g.fillText('amours', 50 * u, 72 * u); g.font = `${16 * u}px serif`; g.fillText('♥', 50 * u, 90 * u);
    } else if (what === 'TSHIRT_MARSEILLE') {
      g.fillStyle = '#2f9fe0'; g.fillRect(24 * u, 40 * u, 52 * u, 6 * u);
      g.font = `bold ${11 * u}px sans-serif`; g.fillText("C'EST", 50 * u, 60 * u); g.font = `bold ${11.5 * u}px sans-serif`; g.fillText('MARSEILLE', 50 * u, 74 * u); g.font = `bold ${14 * u}px sans-serif`; g.fillText('BB !', 50 * u, 90 * u);
    } else {
      g.fillStyle = '#8b1e2d'; g.font = `bold ${13 * u}px Georgia, serif`; g.fillText('CÉLINE', 50 * u, 50 * u); g.font = `${20 * u}px serif`; g.fillText('♥', 50 * u, 72 * u);
    }
  } else if (what === 'SOMBRERO') {
    g.fillStyle = '#d9b46a';
    g.beginPath(); g.ellipse(50 * u, 70 * u, 49 * u, 13 * u, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(30 * u, 68 * u); g.quadraticCurveTo(34 * u, 18 * u, 50 * u, 16 * u); g.quadraticCurveTo(66 * u, 18 * u, 70 * u, 68 * u); g.fill();
    g.fillStyle = '#c0392b'; g.fillRect(31 * u, 56 * u, 38 * u, 7 * u);
  } else {
    g.font = `${px * 0.9}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(what, px / 2, px / 2 + px * 0.05);
  }
  /* Image floue : on mélange les pixels de l'objet. Les couleurs restent, mais plus la forme
     (sinon on reconnaît un ballon rond, même en gros pixels). Le mélange diminue quand on règle le signal. */
  const melange = px <= 12 ? 1 : px < 60 ? Math.max(0, 1 - (px - 12) / 48) : 0;
  if (melange > 0) {
    const im = g.getImageData(0, 0, px, px), d = im.data, n = px * px, R = rng(hashStr('flou|' + what + '|' + px));
    for (let i = n - 1; i > 0; i--) {
      if (R() > melange) continue;
      const j = Math.floor(R() * (i + 1));
      for (let k = 0; k < 4; k++) { const t = d[i * 4 + k]; d[i * 4 + k] = d[j * 4 + k]; d[j * 4 + k] = t; }
    }
    g.putImageData(im, 0, 0);
  }
  c.imageSmoothingEnabled = false; c.globalAlpha = 0.92; c.drawImage(o, x - size / 2, y - size / 2, size, size); c.globalAlpha = 1;
}

/* --- Pièces à conviction : les 3 codes cachés --- */
/* Chaque joueur reçoit UNE énigme par tour, pas la même que ses voisins :
   les joueurs sont répartis en 3 équipes (tirage fixé par la partie), et les énigmes tournent à chaque tour.
   Au tour 1 l'équipe A cherche la pièce 1, B la 2, C la 3 ; au tour 2 ça tourne… Au tour 3, chacun a eu les 3 énigmes. */
function pistes(nom) {
  const ps = shuffle(D.joueurs.map(j => j.nom).filter(n => !isOrga(n)), rng(hashStr('pistes|' + norm(partie()))));
  const g = ps.indexOf(nom); if (g < 0) return [];
  return [1, 2, 3].map(k => (g % 3 + k - 1) % D.codes.length);   // index de la pièce pour le tour k
}
function codeClue(i, G) {
  if (i === 0) return `Les gouttes de sauce <b>ne montent pas l'escalier</b> : la dinde est cachée <b>au rez-de-chaussée</b> !`;
  if (i === 1) return `Alibis en béton, innocents : <b>${list(G.cleared)}</b>.`;
  return `Foie gras vide au garde-manger, avec les empreintes de <b>${G.faux}</b> ! Il·elle cache quelque chose… mais pas la dinde.`;
}
function codes() {
  setScene('boites');
  const G = setup(partie()), p = me(), key = 'codes:' + norm(partie()) + ':' + p.nom;
  if (isOrga(p.nom)) {
    const so = screen(`<h1>🔎 Pièces<br>à conviction</h1>
      <div class="card tip">🎅 <b>Tu as caché les codes et la dinde</b> : interdiction de les utiliser !<br><br>
        Pour savoir ce que disent les pièces à conviction, tu devras <b>soutirer les infos aux autres</b> 😉</div>${backBtn}`, 'scroll');
    bindBack(so); return;
  }
  const dKey = 'dinde:' + norm(partie()) + ':' + p.nom;
  LS.set('vuEnig:' + norm(partie()) + ':' + p.nom, tour());
  const mesPistes = pistes(p.nom);
  const s = screen(`<h1>🔎 Pièces à conviction</h1><div id="pgr"></div>${backBtn}`, 'fit');
  let inp, err;
  const enigmes = () => `<div class="clues">${[1, 2, 3].map(k => { const i = mesPistes[k - 1], c = D.codes[i]; return k <= tour()
      ? `<div class="clue temoin"><small>${TOURS[k]} · 📩 un témoignage · pièce n°${i + 1}</small><br>${esc(c.indice || '')}</div>`
      : `<div class="clue locked">🔒 Prochain témoignage au ${TOURS[k]}</div>`; }).join('')}</div>
    <div class="small note">Chacun reçoit son propre témoignage à chaque étape : vous ne cherchez pas tous au même endroit !</div>`;
  const saisie = () => `<div class="card tip">🤫 Code trouvé ? <b>Regarde-le discrètement</b>, remets-le bien en place, puis tape-le ici.<br>🦃 La dinde aussi a un mot sur son étiquette !</div>
    <div class="tag"><input id="code" maxlength="20" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" placeholder="CODE" enterkeyhint="go"></div>
    <div class="err" id="err"></div>
    <button class="btn" id="ok">Analyser 🧪</button>`;
  const analyses = () => { const f = found(p.nom);
    return `<div class="clues">${D.codes.map((c, i) => f.includes(i)
      ? `<div class="clue"><small>${esc(c.nom)}</small><br>${codeClue(i, G)}</div>`
      : `<div class="clue locked">🔒 Pièce n°${i + 1} : pas encore trouvée</div>`).join('')
      + (LS.get(dKey, false) ? `<div class="clue bonus">🦃 <b>Tu as retrouvé la dinde</b> (${esc(D.dinde.ou)}) ! Chut… remets-la en place.</div>` : '')
      + (f.length === D.codes.length
        ? `<div class="clue bonus">🏆 <b>Bonus des 3 pièces :</b> le voleur est <b>${G.duo[0]}</b> ou <b>${G.duo[1]}</b> !</div>`
        : `<div class="clue locked">🏆 Trouve les 3 pièces pour un indice décisif…</div>`)}</div>`; };
  const P = pager(s.querySelector('#pgr'), [enigmes, saisie, analyses], {
    tabs: ['📩 Témoins', '⌨️ Code', `🧪 Analyses`], start: LS.get('vuEnigT:' + norm(partie()) + ':' + p.nom, 0) < tour() ? 0 : 1, swipe: false,
    onShow: (k, pg) => { if (k !== 1) return; inp = pg.querySelector('#code'); err = pg.querySelector('#err');
      pg.querySelector('#ok').onclick = go; inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); } });
  LS.set('vuEnigT:' + norm(partie()) + ':' + p.nom, tour());
  const go = () => {
    ac(); const v = flat(inp.value); if (!v) return;
    if (D.dinde && v === flat(D.dinde.code)) {
      LS.set(dKey, true); inp.blur();
      sfx.win(); setTimeout(sfx.gobble, 300); confetti(60); buzz([60, 40, 120]); P.show(2); return;
    }
    const i = D.codes.findIndex(c => flat(c.code) === v);
    if (i < 0) { err.textContent = 'Ce code ne correspond à aucune pièce à conviction… 🤔'; sfx.nope(); buzz([50, 30, 50]); return; }
    const f = found(p.nom);
    if (!f.includes(i)) { f.push(i); LS.set(key, f); }
    inp.blur(); sfx.win(); burst(s.querySelector('#ok'), 20); setTimeout(() => P.show(2), 250);
  };
  bindBack(s);
}

/* --- Accusation --- */
function accuser() {
  setScene('coucher2');
  const p = me(), key = 'vote:' + norm(partie()) + ':' + p.nom, v = LS.get(key, {});
  const mobiles = D.joueurs.filter(j => j.mobileCourt).map(j => ({ nom: j.nom, txt: j.mobileCourt }))
    .sort((a, b) => a.txt.localeCompare(b.txt));   // pas dans l'ordre des joueurs, pour ne rien souffler
  const s = screen(`<h1>⚖️ J'accuse !</h1><div id="pgr"></div>
    <div class="card recap" id="recap"></div>
    <button class="btn" id="ok">Enregistrer mon vote 🔒</button>${backBtn}`, 'fit');
  let qui = v.qui, pourquoi = v.pourquoi;
  const recap = () => { s.querySelector('#recap').innerHTML = `« C'est <b>${esc(qui || '…')}</b>, pour ${pourquoi ? '<b>' + esc(mobiles.find(m => m.nom === pourquoi).txt.toLowerCase()) + '</b>' : '…'} ! »`; };
  const P = pager(s.querySelector('#pgr'), [
    () => `<div class="pick">${D.joueurs.filter(j => j.nom !== p.nom).map(j => `<button class="btn ghost ${qui === j.nom ? 'sel' : ''}" data-q="${esc(j.nom)}">${esc(j.nom)}</button>`).join('')}</div>`,
    () => `<div class="mobs">${mobiles.map(m => `<button class="btn ghost ${pourquoi === m.nom ? 'sel' : ''}" data-m="${esc(m.nom)}">${esc(m.txt)}</button>`).join('')}</div>`],
    { tabs: ['1. Qui ?', '2. Pourquoi ?'], swipe: false, onShow: (k, pg) => {
      pg.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { ac(); qui = b.dataset.q; tone(600, 0.05, 'triangle', 0.1); recap(); setTimeout(() => P.show(1), 200); });
      pg.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { ac(); pourquoi = b.dataset.m; pg.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('sel', x === b)); tone(600, 0.05, 'triangle', 0.1); recap(); });
    } });
  recap();
  s.querySelector('#ok').onclick = () => {
    if (!qui) { sfx.nope(); P.show(0); return; }
    if (!pourquoi) { sfx.nope(); P.show(1); return; }
    LS.set(key, { qui, pourquoi }); sfx.win(); leave(hub);
  };
  bindBack(s);
}

/* --- La grande révélation --- */
function reveal() {
  setScene('maison', 'cam-zoom');
  const G = setup(partie()), p = me(), v = LS.get('vote:' + norm(partie()) + ':' + p.nom, {}), C = D.joueurs.find(j => j.nom === G.culprit);
  const s = screen(`<div class="intro-cap stay" id="cap">Le voleur de la dinde est…</div><div class="drum" id="dr">🥁</div>`, 'intro');
  sfx.roll(2.6);
  setTimeout(() => {
    sfx.gloups(); setTimeout(() => { sfx.win(); sfx.gobble(); }, 1400); confetti(120); buzz([80, 40, 200]);
    let verdict;
    if (p.nom === G.culprit) verdict = 'Alors, as-tu réussi à brouiller les pistes ? 😈';
    else {
      const dinde = LS.get('dinde:' + norm(partie()) + ':' + p.nom, false), orga = isOrga(p.nom);
      const mob = v.pourquoi === G.culprit;
      if (v.qui === G.culprit) verdict = ((dinde || orga) && mob ? `🏆 GRAND DÉTECTIVE ! ${p.nom}, tu as trouvé qui, pourquoi${orga ? '' : ' et où'} !`
        : `🕵️ Bravo ${p.nom}, tu avais démasqué le voleur !` + (!mob ? ' (Mais tu t\'es trompé·e de mobile…)' : '') + (!dinde && !orga ? ' (Et la dinde t\'a échappé…)' : ''));
      else verdict = (v.qui ? `Raté ! Tu avais accusé ${v.qui}… 😅` : 'Tu n\'avais pas voté… 🤷') + (dinde ? ' Mais au moins, tu as retrouvé la dinde ! 🦃' : '');
    }
    const s2 = screen(`<div id="pgr"></div><button class="back" id="back">← Retour à l'enquête</button>`, 'fit');
    pager(s2.querySelector('#pgr'), [
      `<div class="place">La vérité éclate !</div>
       <div class="culprit">🦃 ${esc(G.culprit)} ! 🦃</div>
       <div class="hint">${esc(C.titre)}${C.mobileRumeur ? `<span class="small">🧩 Le mobile : ${esc(C.mobileRumeur)}</span>` : ''}</div>
       <div class="card verdict">${verdict}</div>`,
      `<div class="place">Comment ${esc(G.culprit)} s'est trahi·e</div>
       <div class="clues">
        <div class="clue">🏠 La dinde était cachée <b>${esc(D.dinde.ou)}</b> !</div>
        <div class="clue">🕰️ Son alibi ne tenait pas : ${esc(G.culprit)} prétendait être avec <b>${esc(G.lone)}</b>… qui était tout·e seul·e.</div>
        <div class="clue">📹 La vraie vidéo l'avait trahi·e : ${esc(C.cam.voit)}. Sur ${G.truquee.length} téléphones, la vidéo piratée montrait ${esc(G.faux)} à la place !</div>
       </div>`,
      `<div class="place">Et les autres ?</div>
       <div class="clues">
        <div class="clue">🍫 Et ${esc(G.faux)} ? Innocent·e… mais pris·e la main dans le foie gras au garde-manger !</div>
        <div class="clue">👶 Et ${esc(D.bebe)} ? Totalement innocente : c'était de la compote de pommes.</div>
       </div>`,
      `<div class="place">✉️ Les mensonges du corbeau</div>
       <div class="clues">${lettres(G).map(L => `<div class="clue"><small>${TOURS[L.k]}</small><br>${esc(L.phrases.find(x => x.faux).txt)}</div>`).join('')}</div>`]);
    s2.querySelector('#back').onclick = () => leave(hub);
  }, 2800);
}

/* --- Panneau de test (seulement avec ?test) --- */
function testPanel() {
  const G = setup(partie());
  const s = screen(`<h1>🧪 Test</h1>
    <div class="card tip">Partie <b>${esc(partie())}</b> · tour <b>${tour()}</b><br>
      Voleur : <b>${G.culprit}</b><br>Seul·e (faux alibi du voleur) : <b>${G.lone}</b><br>
      Faux suspect : <b>${G.faux}</b><br>Vidéo piratée sur : ${G.truquee.join(', ')}<br>Fausse piste (rumeur du plat) : <b>${G.leurre}</b><br>Dinde : <b>${esc(D.dinde.ou)}</b> (code ${esc(D.dinde.code)})<br>Mots magiques : tour 2 <b>${motDuTour(2)}</b>, tour 3 <b>${motDuTour(3)}</b><br>Organisateur : <b>${esc(D.organisateur || '—')}</b><br>Énigmes (pièce n° aux tours 1/2/3) : ${D.joueurs.filter(j => !isOrga(j.nom)).map(j => `${esc(j.nom)} ${pistes(j.nom).map(i => i + 1).join('-')}`).join(', ')}<br>
      Innocentés par la pièce n°2 : ${list(G.cleared)}<br><br>
      Codes cachés : ${D.codes.map(c => `<b>${esc(c.code)}</b> (${esc(c.ou)})`).join(', ')}</div>
    <div class="hint">Voir la partie comme…</div>
    <div class="pick">${D.joueurs.map(j => `<button class="btn ghost ${j.nom === G.culprit ? 'sel' : ''}" data-j="${esc(j.nom)}">${esc(j.nom)}</button>`).join('')}</div>
    <div class="hint">Aller au tour…</div>
    <div class="row">${[1, 2, 3].map(k => `<button class="btn ghost" data-t="${k}">${k}</button>`).join('')}</div>
    <button class="btn ghost" id="new">🎲 Nouvelle partie (autre code)</button>
    <button class="back" id="back">← Retour à l'enquête</button>`, 'scroll');
  s.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { LS.set('joueur', b.dataset.j); LS.set('intro:' + norm(partie()) + ':' + b.dataset.j, true); leave(hub); });
  s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { LS.set(tourKey(), +b.dataset.t); leave(hub); });
  s.querySelector('#new').onclick = () => { LS.set('partie', null); leave(start); };
  s.querySelector('#back').onclick = () => leave(hub);
}

if (TEST) window.__dinde = { setup, partie, me, rumeurEcoutee, lettres, norm, motDuTour };
start();
if (!navigator.webdriver) installInvite();
})();
