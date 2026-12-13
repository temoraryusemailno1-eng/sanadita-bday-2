(() => {
'use strict';
const C = CONFIG;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

/* ---------- fill in names ---------- */
$$('[data-name]').forEach(n => n.textContent = C.name);
$$('[data-from]').forEach(n => n.textContent = C.fromName);

/* ---------- time (uses the server clock when possible, so changing the phone clock does not unlock it) ---------- */
let skew = 0;
(async () => { try { const t0 = Date.now(); const r = await fetch(location.pathname || './', { method: 'HEAD', cache: 'no-store' }); const d = Date.parse(r.headers.get('date')); if (!isNaN(d)) skew = d - (t0 + Date.now()) / 2; } catch (e) {} })();
const now = () => Date.now() + skew;
const targetMs = () => { const o = LS.get('bday.target'); return o ? +o : Date.parse(C.unlockAt); };
const modeNow = () => LS.get('bday.mode') || C.mode || 'auto';
const isOpen = () => { const m = modeNow(); if (m === 'open') return true; if (m === 'countdown') return false; return now() >= targetMs(); };

/* ---------- toast ---------- */
let toastT = 0;
function toast(msg, ms = 3200) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

/* ---------- sound ---------- */
const Snd = {
  ctx: null, master: null, cur: null, curSrc: null, want: undefined, unlocked: false, muted: false, level: 1, token: 0,
  tryUnlock() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!this.ctx) { try { this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); } catch (e) { return; } }
    this.ctx.resume().then(() => {
      if (this.ctx.state === 'running' && !this.unlocked) { this.unlocked = true; this.apply(); }
      if (this.unlocked && this.want !== undefined && this.want !== this.curSrc) this.play(this.want, true);
    }).catch(() => {});
  },
  apply() { if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.level, this.ctx.currentTime, 0.15); $$('video').forEach(v => v.muted = this.muted); },
  setLevel(x) { this.level = x; this.apply(); },
  async play(src, force) {
    this.want = src;
    if (!this.unlocked) return;
    if (src === this.curSrc && !force) return;
    const t = ++this.token;
    if (!src) { this.fadeOut(); this.curSrc = null; return; }
    const a = new Audio(); a.loop = true; a.preload = 'auto'; a.src = src;
    const ok = await new Promise(r => { a.addEventListener('canplay', () => r(true), { once: true }); a.addEventListener('error', () => r(false), { once: true }); setTimeout(() => r(false), 10000); a.load(); });
    if (!ok || t !== this.token) return;            // missing file: whatever plays now keeps playing
    const g = this.ctx.createGain(); g.gain.value = 0;
    try { this.ctx.createMediaElementSource(a).connect(g); g.connect(this.master); } catch (e) { return; }
    try { await a.play(); } catch (e) { toast('Tap the screen once to hear the music ✨'); return; }
    this.fadeOut(); this.cur = { a, g }; this.curSrc = src;
    const n = this.ctx.currentTime; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(1, n + 2.2);
    $('#mute').classList.add('is-playing');
  },
  fadeOut() {
    const o = this.cur; if (!o) return; this.cur = null;
    const n = this.ctx.currentTime; o.g.gain.cancelScheduledValues(n); o.g.gain.setValueAtTime(o.g.gain.value, n); o.g.gain.linearRampToValueAtTime(0, n + 1.6);
    setTimeout(() => { o.a.pause(); o.a.removeAttribute('src'); }, 1800);
  }
};
let gestureEver = false, gestureWaiters = [];
const onGesture = e => {
  gestureEver = true;
  if (['pointerdown', 'pointerup', 'touchend', 'keydown', 'click', 'mousedown'].includes(e.type)) Snd.tryUnlock();
  const w = gestureWaiters; gestureWaiters = []; w.forEach(f => f());
};
['pointerdown', 'pointerup', 'touchend', 'touchmove', 'keydown', 'click', 'wheel'].forEach(ev => addEventListener(ev, onGesture, { capture: true, passive: true }));
const waitGesture = () => new Promise(r => gestureWaiters.push(r));

$('#mute').onclick = () => { Snd.muted = !Snd.muted; Snd.apply(); $('#mute').classList.toggle('is-off', Snd.muted); };

/* ---------- navigation ---------- */
const FLOW = ['countdown', 'world', 'video1', 'creatures', 'tree', 'memories', 'reasons', 'quiz', 'wish', 'blessings', 'garden', 'letter', 'cake', 'gate', 'video2', 'finale'];
const KIND = { countdown: 'black', world: 'black', video1: 'black', creatures: 'black', tree: 'petals', memories: 'melt', reasons: 'melt', quiz: 'melt', wish: 'petals', blessings: 'melt', garden: 'petals', letter: 'melt', cake: 'melt', gate: 'melt', video2: 'black', finale: 'black' };
const NIGHT = new Set(['countdown', 'world', 'gate']);
const MOOD = { countdown: 'night', world: 'night', creatures: 'day', tree: 'day', memories: 'day', reasons: 'day', quiz: 'day', wish: 'dusk', blessings: 'dusk', garden: 'day', letter: 'dusk', cake: 'night', gate: 'night', finale: 'dawn' };
function sweep() { const s = $('#sweep'); s.style.transition = 'none'; s.style.transform = 'translateX(-120%) skewX(-14deg)'; void s.offsetWidth; s.style.transition = 'transform .5s cubic-bezier(.7,0,.3,1)'; s.style.transform = 'translateX(0) skewX(-14deg)'; setTimeout(() => { s.style.transition = 'transform .55s cubic-bezier(.7,0,.3,1)'; s.style.transform = 'translateX(125%) skewX(-14deg)'; }, 540); }
let cur = null, busy = false, pageTok = 0, timers = [];
const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
const veil = on => $('#veil').classList.toggle('on', on);
const next = () => { const i = FLOW.indexOf(cur); if (i >= 0 && i < FLOW.length - 1) go(FLOW[i + 1]); };

async function go(id, kind) {
  if (busy || cur === id) return; busy = true;
  kind = kind || KIND[id] || 'melt';
  timers.forEach(clearTimeout); timers = []; Butter.stopAll();
  $$('video').forEach(v => { v.pause(); v.onended = null; });
  const tok = ++pageTok;
  if (kind === 'black') { veil(true); await wait(950); }
  else if (kind === 'petals') { Fx.Confetti.rain(1500); Fx.SFX.whoosh(); }
  if (kind !== 'black') sweep();
  Fx.Screens.go(id, { melt: kind !== 'black', delay: kind === 'black' ? 0 : 520 });
  document.body.classList.toggle('night', NIGHT.has(id));
  document.body.classList.toggle('vid', id === 'video1' || id === 'video2');
  Scene.set(MOOD[id] || 'day', Math.max(0, FLOW.indexOf(id)));
  cur = id;
  $('#mute').hidden = id === 'countdown' && !Snd.unlocked;
  Snd.play(C.music[id] === undefined ? null : C.music[id]);
  await wait(kind === 'black' ? 250 : 600);
  if (kind === 'black') veil(false);
  busy = false;
  if (tok === pageTok && Enter[id]) Enter[id](tok);
  Hunt.show(id);
}

/* ---------- video helper ---------- */
const metaReady = (v, ms) => new Promise(r => {
  if (v.readyState >= 1) return r(true);
  if (v.error || v.networkState === 3) return r(false);
  const done = ok => { v.removeEventListener('loadedmetadata', a); v.removeEventListener('error', b); r(ok); };
  const a = () => done(true), b = () => done(false);
  v.addEventListener('loadedmetadata', a); v.addEventListener('error', b); setTimeout(() => done(false), ms);
});
async function playVideo(v) {
  v.muted = Snd.muted;
  try { await v.play(); return true; } catch (e) {
    v.muted = true;
    try { await v.play(); toast('Tap the video to hear the sound 🔊'); v.addEventListener('pointerdown', () => { v.muted = Snd.muted; }, { once: true }); return true; } catch (e2) { return false; }
  }
}
async function runVideo(vid, miss, skip, nextId, tok) {
  const v = $('#' + vid), m = $('#' + miss), s = $('#' + skip);
  m.hidden = true; s.hidden = true; v.classList.remove('ready');
  try { v.currentTime = 0; } catch (e) {}
  if (!(await metaReady(v, 7000)) || tok !== pageTok) { m.hidden = false; return; }
  v.classList.add('ready');
  await playVideo(v);
  v.onended = () => go(nextId);
  s.onclick = () => go(nextId);
  later(() => { s.hidden = false; }, 3500);
}
$$('[data-next]').forEach(b => b.addEventListener('click', next));

/* ---------- page 1: countdown ---------- */
let wasCounting = false, unlockedFired = false;
const nums = {}; $$('.cd-num').forEach(n => nums[n.dataset.u] = n);
function setNum(k, v) { const t = String(v).padStart(2, '0'); const n = nums[k]; if (n.textContent !== t) { n.textContent = t; n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick'); } }
function tickCountdown() {
  if (cur !== 'countdown') return;
  const left = Math.max(0, targetMs() - now());
  const s = Math.floor(left / 1000);
  setNum('d', Math.floor(s / 86400)); setNum('h', Math.floor(s % 86400 / 3600)); setNum('m', Math.floor(s % 3600 / 60)); setNum('s', s % 60);
  if (left > 0) wasCounting = true;
  if (isOpen() && !unlockedFired) onUnlock();
}
async function onUnlock() {
  unlockedFired = true;
  const live = wasCounting;
  $('#screen-countdown').classList.add('zero');
  $('#cd-title').textContent = "It's time ✨";
  $('#cd-sub').textContent = 'Your surprise is ready';
  Fx.Confetti.celebrate(); Fx.SFX.magic();
  const tok = pageTok;
  if (live && gestureEver) { await wait(3200); if (tok === pageTok) go('world'); return; }
  $('#cd-open').hidden = false;
  toast('Touch or scroll slightly to continue ✨', 6000);
  await waitGesture(); await wait(500);
  if (tok === pageTok) go('world');
}
$('#cd-open').onclick = () => go('world');
setInterval(tickCountdown, 250);

/* install button */
let deferredInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
if (!(matchMedia('(display-mode: standalone)').matches || navigator.standalone)) $('#install').hidden = false;
$('#install').onclick = async () => {
  if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  toast(ios ? 'Tap Share, then "Add to Home Screen"' : 'Open the browser menu ⋮, then "Install app" or "Add to Home screen"', 6000);
};

/* ---------- page 4: creatures ---------- */
$('#cr-title').textContent = C.creaturesTitle;
const crCells = C.creatures.map(c => {
  const cell = el('div', 'cr-cell', `<div class="bubble"><span>${c.say}</span></div><div class="cr-art">${Creatures[c.kind] || Creatures.bunny}</div><div class="cr-name">${c.name}</div>`);
  cell.onclick = () => { if (!cell.classList.contains('in')) return; cell.classList.remove('hop'); void cell.offsetWidth; cell.classList.add('hop'); Fx.SFX.tap(Math.floor(Math.random() * 8), true); };
  $('#cr-grid').appendChild(cell); return cell;
});

/* ---------- page 5: photo tree ---------- */
$('#tree-title').textContent = C.treeTitle;
function buildTree() {
  const tree = $('#tree'), svg = $('#tree-svg'), leaves = $('#leaves'), scr = $('#screen-tree');
  const W = tree.clientWidth || 360, n = C.photos.length, H = Math.max(300, Math.min(W * 0.95, 400)), top = 150;
  const xs = i => (i % 2 === 0 ? 0.3 : 0.7) * W;
  let d = `M ${W / 2} 120 C ${W / 2} ${top - 40}, ${xs(0)} ${top - 30}, ${xs(0)} ${top}`;
  for (let i = 0; i < n - 1; i++) { const y0 = top + i * H, y1 = y0 + H; d += ` C ${xs(i)} ${y0 + H / 2}, ${xs(i + 1)} ${y0 + H / 2}, ${xs(i + 1)} ${y1}`; }
  const endY = top + (n - 1) * H + H * 0.8; d += ` C ${xs(n - 1)} ${top + (n - 1) * H + H * 0.4}, ${W / 2} ${endY - 80}, ${W / 2} ${endY}`;
  tree.style.height = (endY + 120) + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${endY + 120}`); svg.style.height = (endY + 120) + 'px';
  svg.innerHTML = `<path class="trunk-bg" d="${d}"/><path class="trunk" id="trunk" d="${d}"/>`;
  const trunk = $('#trunk'), len = trunk.getTotalLength(); trunk.style.strokeDasharray = len; trunk.style.strokeDashoffset = len;
  $('#tree-next').style.top = (endY + 30) + 'px';
  leaves.innerHTML = '';
  const lw = Math.min(W * 0.5, 216);
  C.photos.forEach((p, i) => {
    const y = top + i * H, x = xs(i), right = i % 2 === 0;              // path on the left -> leaf on the right
    const lx = right ? x + 26 : x - 26 - lw;
    const ty = y + 40;
    svg.insertAdjacentHTML('beforeend', `<path class="twig" d="M ${x} ${ty} q ${right ? 14 : -14} -4 ${right ? 26 : -26} 8"/>`);
    const leaf = el('div', 'leaf' + (right ? '' : ' r'), `<div class="leaf-img"><img alt="${p.caption}" loading="lazy" src="${p.src}"></div><div class="leaf-cap">${p.caption}</div>`);
    leaf.style.cssText = `left:${lx}px;top:${y - 30}px;width:${lw}px;--tilt:${right ? 3 : -3}deg`;
    const img = $('img', leaf); img.onerror = () => { const b = el('div', '', '📷'); img.replaceWith(b); };
    leaves.appendChild(leaf);
    const bx = x + (right ? 10 : -10); svg.insertAdjacentHTML('beforeend', `<g transform="translate(${bx - 12} ${y - 18})"><svg width="24" height="24" viewBox="0 0 24 24">${blossomSVG()}</svg></g>`);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { root: scr, threshold: 0.2 });
  $$('.leaf', leaves).forEach(l => io.observe(l));
  const onScroll = () => { const p = Math.min(1, Math.max(0, (scr.scrollTop + scr.clientHeight * 0.65 - 100) / (endY - 60))); trunk.style.strokeDashoffset = len * (1 - p); };
  scr.addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
function blossomSVG() { let s = ''; for (let i = 0; i < 5; i++) s += `<ellipse cx="12" cy="6" rx="4.6" ry="6.2" fill="#f6c9a0" stroke="#7a4a24" stroke-width=".7" transform="rotate(${i * 72} 12 12)"/>`; return s + '<circle cx="12" cy="12" r="2.2" fill="#e8892b"/>'; }
$('#tree-next').onclick = next;

/* ---------- page 6: memory videos ---------- */
$('#mem-title').textContent = C.memoriesTitle;
C.memoryVideos.forEach(m => {
  const card = el('div', 'mem', `<video preload="metadata" muted playsinline src="${m.src}#t=0.6"></video><span class="play">▶</span><span class="ttl">${m.title}</span>`);
  const v = $('video', card); let ok = true;
  v.addEventListener('error', () => { ok = false; v.remove(); card.insertAdjacentHTML('beforeend', `<span class="nofile">Put ${m.src.split('/').pop()} in media</span>`); });
  card.onclick = () => { if (!ok) { toast('Add ' + m.src.split('/').pop() + ' to the media folder'); return; } openModal(m.src); };
  $('#mem-grid').appendChild(card);
});
function openModal(src) { const vm = $('#vm'); vm.src = src; $('#vmodal').hidden = false; Snd.setLevel(0); vm.muted = Snd.muted; vm.play().catch(() => {}); }
function closeModal() { const vm = $('#vm'); vm.pause(); vm.removeAttribute('src'); vm.load(); $('#vmodal').hidden = true; Snd.setLevel(1); }
$('#vm-close').onclick = closeModal;

/* ---------- reasons (flip cards) ---------- */
$('#rs-title').textContent = C.reasonsTitle; let flipped = 0;
C.reasons.forEach((t, i) => {
  const f = el('div', 'flip', `<div class="flip-in"><div class="flip-f"><svg viewBox="0 0 24 24">${blossomSVG()}</svg><span>Reason ${i + 1}</span></div><div class="flip-b">${t}</div></div>`);
  f.onclick = () => { if (!f.classList.contains('on')) { f.classList.add('on'); Fx.SFX.tap(i + 3, true); if (++flipped >= Math.min(4, C.reasons.length)) $('#rs-next').hidden = false; } else f.classList.remove('on'); };
  $('#rs-grid').appendChild(f);
});
$('#rs-next').onclick = next;

/* ---------- quiz ---------- */
let qi = 0;
const TICK = '<span class="tick"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span>';
function showQ() {
  const q = C.quiz[qi]; $('#qz-n').textContent = `${C.quizTitle} · ${qi + 1} of ${C.quiz.length}`; $('#qz-q').textContent = q.q;
  const box = $('#qz-opts'); box.className = 'options a-stagger'; box.hidden = false;
  box.innerHTML = q.options.map((t, i) => `<button class="opt" style="--i:${i}">${t}${TICK}</button>`).join(''); $('#qz-reply').textContent = '';
  $$('.opt', box).forEach(b => b.onclick = () => pickQ(b, q));
}
function pickQ(b, q) {
  const box = $('#qz-opts'); if (box.classList.contains('locked')) return;
  b.classList.add('ok'); box.classList.add('locked'); Fx.SFX.ok();
  const r = b.getBoundingClientRect(); Fx.Confetti.burst(r.left + r.width / 2, r.top, { count: 50, power: 11 });
  $('#qz-reply').textContent = q.reply; Fx.pop($('#qz-reply'));
  later(() => { if (++qi < C.quiz.length) showQ(); else { $('#qz-opts').hidden = true; $('#qz-q').hidden = true; $('#qz-n').hidden = true; $('#qz-reply').hidden = true; $('#qz-end').hidden = false; $('#qz-end-t').textContent = C.quizEnd; Fx.Confetti.celebrate(); Fx.SFX.magic(); } }, 2400);
}
$('#qz-next').onclick = next;
function resetQuiz() { qi = 0; ['#qz-q', '#qz-n', '#qz-reply'].forEach(s => $(s).hidden = false); $('#qz-end').hidden = true; showQ(); }

/* ---------- page 7: blessings ---------- */
const ICONS = ['🌼', '🌟', '🌿', '🦋', '🌸'];
C.blessings.forEach((b, i) => $('#bl-stack').appendChild(el('figure', 'polaroid', `<div class="bl-in"><span>${ICONS[i % ICONS.length]}</span><p>${b}</p></div>`)));
let blSwaps = 0;
const blStack = Fx.PolaroidStack('#bl-stack', { onSwap: () => { Fx.SFX.swap(); if (++blSwaps >= C.blessings.length - 1) $('#bl-next').hidden = false; } });
$('#bl-next').onclick = next;

/* ---------- page 8: garden ---------- */
$('#garden-title').textContent = C.gardenTitle;
$('#garden').insertAdjacentHTML('afterbegin', '<div class="gardenbg"></div>');
const FL = [['#ffc2d6', '#e8719a'], ['#ffffff', '#f08db0'], ['#ffa6c2', '#9a3a6a'], ['#ffe0ea', '#e8719a'], ['#ffd2e0', '#c9487f'], ['#fff0f4', '#9a3a6a'], ['#ffffff', '#e8719a']];
const flowersBox = $('#flowers'); let wordsDone = new Set();
C.flowerWords.forEach((w, i) => {
  const f = el('div', 'flower', flowerSVG(FL[i % FL.length][0], FL[i % FL.length][1], 6 + (i % 3) * 2));
  const wdt = 17 + (i % 3) * 3; f.style.cssText = `left:${2 + i * (96 / C.flowerWords.length)}%;width:${wdt}%;animation-delay:${-i * .5}s;bottom:${(i % 2) * 3}%`;
  f.onclick = e => {
    const r = f.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.25;
    f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); Fx.SFX.tap(i, true);
    petalBurst(x, y); floatWord(w, x, y);
    wordsDone.add(i); if (wordsDone.size >= Math.min(4, C.flowerWords.length)) $('#garden-next').hidden = false;
  };
  flowersBox.appendChild(f);
});
const PC = ['#fff4f7', '#ffe0ea', '#ffcadb', '#ffb5cb', '#f9a0bd', '#9bbf5a', '#ffe9c9'];
function petalBurst(x, y) {
  Scene.burst(x, y, 14);
  for (let i = 0; i < 18; i++) {
    const p = el('i', 'petal-fx'); p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = PC[i % PC.length];
    document.body.appendChild(p);
    const dx = (Math.random() - .5) * 220, rise = 120 + Math.random() * 240, dur = 2600 + Math.random() * 1800;
    p.animate([{ transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 1 }, { transform: `translate(${dx * .5}px,${-rise}px) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${-rise - 60 + Math.random() * 160}px) rotate(${Math.random() * 720}deg) scale(.8)`, opacity: 0 }], { duration: dur, easing: 'ease-out' }).onfinish = () => p.remove();
  }
}
function floatWord(w, x, y) { const e = el('div', 'word-fx', w); e.style.left = (x - 40) + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); e.animate([{ transform: 'translateY(0) scale(.6)', opacity: 0 }, { transform: 'translateY(-50px) scale(1.1)', opacity: 1, offset: .3 }, { transform: 'translateY(-150px) scale(1)', opacity: 0 }], { duration: 2600, easing: 'ease-out' }).onfinish = () => e.remove(); }
$('#garden-next').onclick = next;

/* ---------- page 9: letter ---------- */
$('#letter-title').textContent = C.letter.title; $('#letter-sign').textContent = C.letter.sign;
$('#env').onclick = async () => {
  const env = $('#env'); if (env.classList.contains('open')) return; env.classList.add('open'); Fx.SFX.magic(); $('#env-hint').hidden = true;
  await wait(900); env.classList.add('gone'); const L = $('#letter'); L.hidden = false; Fx.lines('#letter-lines', C.letter.lines);
  await wait(C.letter.lines.length * 130 + 900); $('#letter-next').hidden = false; checkVoice();
};
function checkVoice() { const a = new Audio(); a.src = C.media.voice; a.addEventListener('canplay', () => { $('#voice').hidden = false; $('#voice').onclick = () => { Snd.setLevel(.15); a.currentTime = 0; a.play(); a.onended = () => Snd.setLevel(1); }; }, { once: true }); a.load(); }
$('#letter-next').onclick = next;

/* ---------- page 10: cake ---------- */
$('#cake-title').textContent = C.cakeTitle;
function buildCake() {
  const n = C.candles, xs = Array.from({ length: n }, (_, i) => 120 + (i - (n - 1) / 2) * (110 / Math.max(1, n - 1)) * (n > 1 ? 1 : 0));
  let candles = '';
  xs.forEach((x, i) => { candles += `<rect x="${x - 3}" y="52" width="6" height="26" rx="2" fill="${i % 2 ? '#fff3df' : '#f2a14d'}" stroke="#2b1d12" stroke-width="1.6"/><g class="flame" data-i="${i}" style="animation-delay:${-i * .08}s"><path d="M${x} 28C${x + 8} 38 ${x + 6} 50 ${x} 51C${x - 6} 50 ${x - 8} 38 ${x} 28Z" fill="#ffd166" stroke="#e8892b" stroke-width="1.6"/><path d="M${x} 38C${x + 3} 43 ${x + 2} 48 ${x} 49C${x - 2} 48 ${x - 3} 43 ${x} 38Z" fill="#fff"/><rect x="${x - 14}" y="14" width="28" height="42" fill="transparent"/></g><circle class="smoke" cx="${x}" cy="30" r="6" fill="#bbb"/>`; });
  $('#cake').innerHTML = `<svg viewBox="0 0 240 250" aria-hidden="true">
    <ellipse cx="120" cy="228" rx="108" ry="14" fill="#c9a06a" stroke="#2b1d12" stroke-width="2"/>
    <path d="M30 150h180v66q0 12-12 12H42q-12 0-12-12Z" fill="#f7bf84" stroke="#2b1d12" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M30 150h180v14q-15 14-30 0q-15 14-30 0q-15 14-30 0q-15 14-30 0q-15 14-30 0q-15 14-30 0Z" fill="#fff3df" stroke="#2b1d12" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M58 100h124v52H58Z" fill="#f2a14d" stroke="#2b1d12" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M58 100h124v12q-12 12-24 0q-12 12-24 0q-12 12-24 0q-12 12-24 0q-12 12-28 0Z" fill="#fff3df" stroke="#2b1d12" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M82 78h76v24H82Z" fill="#e8892b" stroke="#2b1d12" stroke-width="2.6" stroke-linejoin="round"/>
    <text x="120" y="216" text-anchor="middle" font-family="Dancing Script,cursive" font-weight="700" font-size="22" fill="#7a3b0b">${C.name}</text>
    ${[52, 120, 188].map(x => `<g transform="translate(${x - 12} 170)"><svg width="24" height="24" viewBox="0 0 24 24">${blossomSVG()}</svg></g>`).join('')}
    ${candles}</svg>`;
  let out = 0;
  $$('.flame', $('#cake')).forEach(f => f.addEventListener('click', () => {
    if (f.classList.contains('out')) return; f.classList.add('out'); Fx.SFX.tap(out + 2, true);
    if (++out === n) { $('#cake-hint').textContent = 'Make a wish… 🌟'; Fx.Confetti.celebrate(); Fx.SFX.ok(); later(() => { $('#cake-next').hidden = false; }, 1400); }
  }));
}
$('#cake-next').onclick = next;

/* ---------- page 11: gate ---------- */
$('#feather').onclick = async () => {
  const g = $('#screen-gate'); if (g.classList.contains('open')) return; g.classList.add('open'); Fx.SFX.magic(); Fx.Confetti.burst(undefined, undefined, { count: 70 });
  const tok = pageTok; await wait(4300); if (tok === pageTok) go('video2');
};

/* ---------- page 13: finale ---------- */
$('#fin1').textContent = C.finalLine1; $('#fin2').textContent = C.finalLine2; $('#fin3').textContent = C.finalNote;
['bunny', 'fox', 'owl', 'bird'].forEach(k => $('#fin-row').appendChild(el('div', 'cr-art', Creatures[k])));
if (C.whatsapp) { const a = $('#wa'); a.hidden = false; a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent('Thank you for the birthday surprise 🌸')}`; }
$('#again').onclick = () => { $('#screen-gate').classList.remove('open'); resetPages(); go('world'); };
$('#to-tree').onclick = () => go('tree', 'melt'); $('#to-mem').onclick = () => go('memories', 'melt');
function resetPages() { $$('.flip').forEach(f => f.classList.remove('on')); flipped = 0; $('#rs-next').hidden = true; $('#cr-next').hidden = true; crCells.forEach(c => c.classList.remove('in')); $$('.leaf').forEach(l => l.classList.remove('in')); }


/* ---------- wish tree ---------- */
$('#wish-title').textContent = C.wishTitle; $('#wish-in').placeholder = C.wishPlaceholder; $('#wish-hint').textContent = C.wishHint;
const WSLOTS = [[3, 1.7], [28, 2.5], [52, 1.2], [75, 2.3], [12, 8.6], [38, 9.2], [62, 8.4], [80, 9.4]];
(function () { // little blossoms on the two branches
  const g = $('#wt-blooms'); let s = '';
  [[40, 24], [120, 30], [205, 28], [300, 18], [370, 30], [60, 150], [150, 156], [250, 148], [340, 154]].forEach(([x, y], i) => { s += `<use href="#flw" x="${x - 9}" y="${y - 9}" width="18" height="18" style="color:${['#ffd2e0', '#fff6f8', '#ffbdd2'][i % 3]}" transform="rotate(${i * 37} ${x} ${y})"/>`; });
  g.innerHTML = s;
})();
let wishes = []; try { wishes = JSON.parse(LS.get('bday.wishes') || '[]'); } catch (e) {}
function drawWishes(newOne) {
  $$('#wishtree .wishtag').forEach(t => t.remove());
  wishes.slice(-WSLOTS.length).forEach((w, i) => {
    const t = el('div', 'wishtag' + (newOne && i === Math.min(wishes.length, WSLOTS.length) - 1 ? ' new' : ''), '');
    t.textContent = w; t.style.left = WSLOTS[i][0] + '%'; t.style.top = WSLOTS[i][1] + 'rem'; t.style.animationDelay = (-i * .6) + 's'; $('#wishtree').appendChild(t);
  });
  if (wishes.length) { $('#wish-next').hidden = false; if (C.whatsapp) { const a = $('#wish-wa'); a.hidden = false; a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent('My birthday wish: ' + wishes[wishes.length - 1])}`; } }
}
$('#wish-hang').onclick = () => {
  const inp = $('#wish-in'), v = inp.value.trim(); if (!v) { Fx.shake(inp); return; }
  wishes.push(v); LS.set('bday.wishes', JSON.stringify(wishes.slice(-20))); inp.value = ''; drawWishes(true);
  Fx.SFX.magic(); Scene.gust(3); const r = $('#wishtree').getBoundingClientRect(); petalBurst(r.left + r.width / 2, r.top + r.height * .3); if (navigator.vibrate) navigator.vibrate(30);
};
$('#wish-in').addEventListener('keydown', e => { if (e.key === 'Enter') $('#wish-hang').click(); });
$('#wish-next').onclick = next;
$('#wish-hint').addEventListener('click', () => { if (!wishes.length) next(); });

/* ---------- hidden blossom hunt ---------- */
const HUNT = { creatures: [5, 66], tree: [90, 30], memories: [4, 48], reasons: [92, 74], quiz: [5, 80], wish: [90, 52], blessings: [6, 30], garden: [48, 40], letter: [92, 36], cake: [6, 56], gate: [8, 20], finale: [90, 60] };
let found = new Set(); try { found = new Set(JSON.parse(LS.get('bday.found') || '[]')); } catch (e) {}
const huntEl = () => $('#hunt-count');
function huntUpdate() { huntEl().textContent = `🌸 ${found.size}/${Object.keys(HUNT).length}`; }
const Hunt = {
  btn: null,
  show(id) {
    if (Hunt.btn) { Hunt.btn.remove(); Hunt.btn = null; }
    const on = HUNT[id] && !['countdown', 'world', 'video1', 'video2'].includes(id);
    huntEl().hidden = !on && id !== 'finale'; huntUpdate();
    if (!on || found.has(id)) return;
    const b = el('button', 'hunt-btn', '<svg viewBox="-11 -11 22 22"><use href="#flw" style="color:#ffd2e0"/></svg>');
    b.style.left = HUNT[id][0] + '%'; b.style.top = HUNT[id][1] + '%'; b.setAttribute('aria-label', 'A hidden blossom');
    b.onclick = e => {
      e.stopPropagation(); found.add(id); LS.set('bday.found', JSON.stringify([...found])); b.classList.add('got'); huntUpdate();
      const r = b.getBoundingClientRect(); petalBurst(r.left + 16, r.top + 16); Fx.SFX.ok(); if (navigator.vibrate) navigator.vibrate(20);
      toast(found.size >= Object.keys(HUNT).length ? 'All hidden blossoms found! 🌸' : 'You found a hidden blossom! 🌸');
    };
    document.body.appendChild(b); Hunt.btn = b; setTimeout(() => b.classList.add('show'), 2200);
  }
};

/* ---------- what happens when each page opens ---------- */
const Enter = {
  countdown() {},
  world(tok) {
    const box = $('#world-lines'); box.classList.add('slow'); Fx.lines(box, C.worldLines);
    later(() => go('video1'), C.worldLines.length * 2200 + 3600);
  },
  video1(tok) { runVideo('v1', 'v1-miss', 'v1-skip', 'creatures', tok); },
  async creatures(tok) {
    const layer = $('#fly-cr'); Butter.start(layer, 5); $('#cr-next').hidden = true;
    for (let i = 0; i < crCells.length; i++) { await wait(i ? 1500 : 700); if (tok !== pageTok) return; crCells[i].classList.add('in'); Fx.SFX.tap(i + 2, true); }
    await wait(900); if (tok !== pageTok) return; Fx.Confetti.celebrate(); $('#cr-next').hidden = false;
  },
  tree() { const s = $('#screen-tree'); s.scrollTop = 0; },
  memories() { $('#screen-memories').scrollTop = 0; },
  garden(tok) { Butter.start($('#fly-garden'), 7); },
  reasons() { $('#screen-reasons').scrollTop = 0; },
  quiz() { resetQuiz(); },
  wish() { drawWishes(false); $('#wish-in').value = ''; },
  letter() { /* envelope waits for a tap */ },
  cake() {},
  gate() { $('#screen-gate').classList.remove('open'); },
  video2(tok) { runVideo('v2', 'v2-miss', 'v2-skip', 'finale', tok); },
  finale() { const all = found.size >= Object.keys(HUNT).length; $('#fin-hunt') || $('#fin-row').insertAdjacentElement('afterend', Object.assign(el('p', 'pill-hint', ''), { id: 'fin-hunt' })); $('#fin-hunt').textContent = all ? C.huntSecret : `Hidden blossoms you found: ${found.size} of ${Object.keys(HUNT).length}. Open it again to find the rest!`; Fx.Confetti.celebrate(); Fx.Confetti.rain(5000); later(() => Fx.Confetti.rain(4000), 7000); later(() => Fx.Confetti.celebrate(), 12000); }
};
$('#cr-next').onclick = next;

/* ---------- admin ---------- */
const adm = $('#admin');
let hot = 0, hotT = 0;
$('#adm-hot').onclick = () => { hot++; clearTimeout(hotT); hotT = setTimeout(() => hot = 0, 3000); if (hot >= 5) { hot = 0; openAdmin(); } };
function openAdmin() { adm.hidden = false; $('#adm-login').hidden = LS.get('bday.admin') === '1'; $('#adm-panel').hidden = LS.get('bday.admin') !== '1'; adminStatus(); }
function adminStatus() { $('#adm-status').textContent = `Mode: ${modeNow()} · opens ${new Date(targetMs()).toLocaleString()}`; }
$('#adm-go').onclick = () => { if ($('#adm-code').value === C.adminCode) { LS.set('bday.admin', '1'); openAdmin(); } else { Fx.shake($('#adm-code')); toast('Wrong code'); } };
$('#adm-close').onclick = () => { adm.hidden = true; };
$$('[data-mode]').forEach(b => b.onclick = () => { LS.set('bday.mode', b.dataset.mode); if (b.dataset.mode === 'open') { LS.del('bday.target'); } unlockedFired = false; $('#screen-countdown').classList.remove('zero'); adminStatus(); toast('Mode: ' + b.dataset.mode); if (b.dataset.mode === 'open' && cur === 'countdown') { adm.hidden = true; } });
$('#adm-test').onclick = () => { LS.set('bday.mode', 'auto'); LS.set('bday.target', String(now() + 20000)); unlockedFired = false; wasCounting = false; $('#screen-countdown').classList.remove('zero'); $('#cd-title').textContent = 'Something special is waiting for you'; $('#cd-sub').textContent = 'It opens at 12:00 midnight · 30 December'; $('#cd-open').hidden = true; adm.hidden = true; if (cur !== 'countdown') go('countdown'); adminStatus(); };
$('#adm-reset').onclick = () => { ['bday.mode', 'bday.target', 'bday.admin'].forEach(LS.del); unlockedFired = false; adminStatus(); toast('Reset'); };
FLOW.forEach(p => $('#adm-page').appendChild(el('option', '', p))); $('#adm-page').lastChild;
$('#adm-jump').onclick = () => { adm.hidden = true; const id = $('#adm-page').value; busy = false; go(id, 'melt'); };
if (location.hash === '#admin') openAdmin();

/* ---------- start ---------- */
Fx.setColors({
  confetti: ['#ffc2d6', '#ffb0c8', '#f68db0', '#e8719a', '#fff4f7', '#ffffff', '#ffe0ea', '#ffd9a8', '#c9487f'],
  ambient: ['#ffc2d6', '#ffe0ea', '#fff4f7']
});
Fx.init({ ambient: false, ripple: false, tilt: false, trail: false });
$('#v1').src = C.media.video1; $('#v2').src = C.media.video2;
buildCake();
requestAnimationFrame(() => { buildTree(); });
addEventListener('resize', () => { if (cur !== 'tree') buildTree(); });
Fx.Screens.go('countdown'); cur = 'countdown'; Enter.countdown();
Snd.want = C.music.countdown;
tickCountdown();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__bday = { go: (id, k) => { busy = false; return go(id, k); }, FLOW, Snd, LS };
})();
