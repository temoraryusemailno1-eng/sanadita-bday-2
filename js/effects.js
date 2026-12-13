/*! =====================================================================
   THEME KIT · effects.js   —  the JavaScript half of the animations
   ---------------------------------------------------------------------
   Plain JS, no dependencies.  Everything hangs off one global:  window.Fx

     Fx.init(opts)                 start ambient hearts + ripple + tilt/parallax
     Fx.Confetti.burst(x, y, o)    one burst   (rect · dot · heart pieces)
     Fx.Confetti.celebrate()       big centre burst + two side cannons
     Fx.Confetti.rain(ms)          confetti falling from the top
     Fx.Ambient.start() / .stop()  slow floating hearts, sparkles, bubbles
     Fx.Ambient.trail(x, y)        cursor sparkle trail (called by Fx.tilt)
     Fx.SFX.tap(n) back swap bad ok magic whoosh    synthesised sounds, no files
     Fx.Music.init({...})          background music with autoplay fallback
     Fx.ripple(selector)           click ripple on buttons
     Fx.tilt(opts)                 3-D card tilt + pointer gloss + parallax
     Fx.Screens.go(id, opts)       page transitions (.screen / .active / .melt)
     Fx.PolaroidStack(el, opts)    swipe-able photo stack
     Fx.shake(el) Fx.pop(el)       one-shot feedback animations
     Fx.lines(el, [..])            staggered line-by-line text reveal
     Fx.refreshPalette()           re-read colours after switching data-theme
   ===================================================================== */
(function (root) {
  'use strict';

  /* ---------- tiny helpers ------------------------------------------ */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand  = (a, b) => a + Math.random() * (b - a);
  const pick  = arr => arr[Math.floor(Math.random() * arr.length)];
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- colours: read from the CSS theme ----------------------- */
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const palette = { confetti: [], ambient: [] };
  const custom  = { confetti: null, ambient: null };
  function refreshPalette() {
    const b = n => css('--brand-' + n) || '#ec4899';
    palette.confetti = custom.confetti || [b(400), b(300), '#ffd166', '#fff176', '#ffffff', b(500), b(200), css('--g1') || b(400), '#ffe08a'];
    palette.ambient  = custom.ambient  || [b(400), b(300), b(500), css('--g1') || b(400), b(200)];
  }
  /* Fx.setColors({ confetti:[…], ambient:[…] }) pins your own colours */
  function setColors(o = {}) { custom.confetti = o.confetti || null; custom.ambient = o.ambient || null; refreshPalette(); }

  /* ---------- canvas + heart path ----------------------------------- */
  function makeCanvas(kind) {
    let cv = $('.fx-canvas--' + kind);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'fx-canvas fx-canvas--' + kind;
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
    }
    return cv;
  }
  function blossomPath(ctx, x, y, s) {            /* five-petal cherry blossom (replaces the heart) */
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - Math.PI / 2, cx = x + Math.cos(a) * s * 0.55, cy = y + Math.sin(a) * s * 0.55;
      ctx.moveTo(cx + Math.cos(a) * s * 0.5, cy + Math.sin(a) * s * 0.5);
      ctx.ellipse(cx, cy, s * 0.5, s * 0.34, a, 0, Math.PI * 2);
    }
  }
  function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y - s * 0.1, x - s * 0.7, y - s * 0.1, x - s * 0.7, y + s * 0.25);
    ctx.bezierCurveTo(x - s * 0.7, y + s * 0.6, x - s * 0.1, y + s * 0.8, x, y + s);
    ctx.bezierCurveTo(x + s * 0.1, y + s * 0.8, x + s * 0.7, y + s * 0.6, x + s * 0.7, y + s * 0.25);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 0.1, x, y - s * 0.1, x, y + s * 0.35);
    ctx.closePath();
  }

  /* =====================================================================
     CONFETTI
     ===================================================================== */
  const Confetti = (() => {
    let cv, ctx, W = 0, H = 0, dpr = 1, parts = [], raf = 0, last = 0, rainUntil = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ensure() {
      if (cv) return;
      cv = makeCanvas('confetti'); ctx = cv.getContext('2d');
      addEventListener('resize', resize); resize();
    }
    function make(x, y, vx, vy) {
      const r = Math.random();
      return {
        x, y, vx, vy, rot: rand(0, 6.28), vr: rand(-0.3, 0.3),
        w: rand(6, 11), h: rand(3, 6), color: pick(palette.confetti),
        shape: r < 0.3 ? 'heart' : r < 0.42 ? 'dot' : 'rect',
        wob: rand(0, 6.28), wobS: rand(0.06, 0.16), life: rand(110, 190)
      };
    }
    /* o: { count, power, spread (radians), angle (radians, -PI/2 = up) } */
    function burst(x, y, o = {}) {
      if (reduceMotion()) return;
      ensure();
      if (x == null) x = W / 2;
      if (y == null) y = H * 0.42;
      const { count = 110, power = 14, spread = Math.PI * 2, angle = -Math.PI / 2 } = o;
      for (let i = 0; i < count; i++) {
        const a = angle + rand(-spread / 2, spread / 2), p = rand(power * 0.35, power);
        parts.push(make(x, y, Math.cos(a) * p, Math.sin(a) * p));
      }
      run();
    }
    function celebrate() {
      ensure();
      burst(W / 2, H * 0.4, { count: 130 });
      setTimeout(() => burst(W * 0.15, H * 0.62, { count: 60, angle: -1.15, spread: 0.9, power: 17 }), 180);
      setTimeout(() => burst(W * 0.85, H * 0.62, { count: 60, angle: -1.99, spread: 0.9, power: 17 }), 320);
    }
    function rain(ms = 3500) { if (reduceMotion()) return; ensure(); rainUntil = performance.now() + ms; run(); }

    function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function loop(now) {
      const dt = Math.min(2.2, (now - last) / 16.67); last = now;
      ctx.clearRect(0, 0, W, H);
      if (now < rainUntil && parts.length < 220) {
        for (let i = 0; i < 2; i++) { const p = make(rand(0, W), -12, rand(-1.2, 1.2), rand(1.5, 4)); p.life = 400; parts.push(p); }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vx *= Math.pow(0.985, dt); p.vy = p.vy * Math.pow(0.985, dt) + 0.26 * dt;   // air drag + gravity
        p.wob += p.wobS * dt;
        p.x += (p.vx + Math.sin(p.wob) * 0.8) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= dt;
        if (p.y > H + 30 || p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = clamp(p.life / 40, 0, 1);                                    // fade out at the end
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        if (p.shape === 'rect')      { ctx.scale(1, Math.abs(Math.cos(p.wob))); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }  // flutter
        else if (p.shape === 'dot')  { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.7, 0, 6.28); ctx.fill(); }
        else                         { blossomPath(ctx, 0, 0, p.w * 0.8); ctx.fill(); }
        ctx.restore();
      }
      if (parts.length || now < rainUntil) raf = requestAnimationFrame(loop);
      else { raf = 0; ctx.clearRect(0, 0, W, H); }
    }
    return { burst, celebrate, rain };
  })();

  /* =====================================================================
     AMBIENT  — floating hearts / sparkles / bubbles + cursor trail
     ===================================================================== */
  const Ambient = (() => {
    let cv, ctx, W = 0, H = 0, dpr = 1, P = [], T = [], raf = 0, last = 0, lastTrail = 0, wired = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = clamp(Math.round(W * H / 60000), 12, 30);          // fewer on small screens
      while (P.length < n) P.push(spawn(true));
      P.length = n;
    }
    function spawn(initial) {
      const r = Math.random();
      return {
        kind: r < 0.5 ? 'heart' : r < 0.8 ? 'spark' : 'bubble',
        x: rand(0, W), y: initial ? rand(0, H) : H + 30,
        s: rand(7, 20), vy: rand(0.12, 0.5), sway: rand(0, 6.28), swayS: rand(0.004, 0.012),
        a: rand(0.18, 0.5), color: pick(palette.ambient), tw: rand(0, 6.28)
      };
    }
    function star(x, y, r) {                                       // 4-point sparkle
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath();
    }
    function draw(p, a) {
      ctx.globalAlpha = a;
      if (p.kind === 'heart')      { ctx.fillStyle = p.color; blossomPath(ctx, p.x, p.y, p.s * 0.7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.gold ? '#ffc94d' : '#ffe9a8'; star(p.x, p.y, p.s * 0.8); ctx.fill(); }
      else                         { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 0.6, 0, 6.28); ctx.stroke(); }
    }
    function loop(now) {
      const dt = Math.min(3, (now - last) / 16.67); last = now;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.vy * dt; p.sway += p.swayS * dt; p.tw += 0.03 * dt;
        p.x += Math.sin(p.sway) * 0.35 * dt;
        if (p.y < -30) Object.assign(p, spawn(false), { x: rand(0, W) });
        draw(p, p.a * (p.kind === 'spark' ? 0.5 + 0.5 * Math.sin(p.tw) : 1));   // sparkles twinkle
      }
      for (let i = T.length - 1; i >= 0; i--) {                    // cursor trail
        const t = T[i];
        t.life -= dt; t.x += t.vx * dt; t.y += t.vy * dt; t.vy += 0.012 * dt;
        if (t.life <= 0) { T.splice(i, 1); continue; }
        draw(t, clamp(t.life / 40, 0, 1) * 0.85);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    }
    function trail(x, y) {
      if (!raf) return;
      const now = performance.now();
      if (now - lastTrail < 45 || T.length > 40) return;           // throttle
      lastTrail = now;
      const heart = Math.random() < 0.55;
      T.push({ kind: heart ? 'heart' : 'spark', gold: !heart && Math.random() < 0.6,
               x: x + rand(-4, 4), y: y + rand(-4, 4), s: rand(5, 10),
               vx: rand(-0.5, 0.5), vy: rand(-0.7, -0.15), life: rand(36, 58), color: pick(palette.ambient) });
    }
    function start() {
      if (reduceMotion() || raf) return;
      if (!cv) { cv = makeCanvas('ambient'); ctx = cv.getContext('2d'); }
      if (!wired) {
        wired = true;
        addEventListener('resize', () => { if (cv && !reduceMotion()) resize(); });
        document.addEventListener('visibilitychange', () => {       // save battery in background tabs
          if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (wantRun) start();
        });
      }
      wantRun = true;
      resize(); last = performance.now(); raf = requestAnimationFrame(loop);
    }
    let wantRun = false;
    function stop() { wantRun = false; cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, W, H); P = []; T = []; }
    return { start, stop, trail };
  })();

  /* =====================================================================
     SFX — tiny synthesised sounds (Web Audio), no audio files needed
     ===================================================================== */
  const SFX = (() => {
    let ctx = null, master = null;
    const SC = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51, 1396.91];  // C-major pentatonic-ish scale
    const api = { enabled: true };
    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        try { ctx = new AC(); } catch (e) { return false; }
        master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    function tone({ f = 440, t = 0, d = 0.2, type = 'sine', g = 0.1, to = null, a = 0.006 }) {
      const now = ctx.currentTime + t;
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, now);
      if (to) o.frequency.exponentialRampToValueAtTime(to, now + d);          // pitch glide
      v.gain.setValueAtTime(0.0001, now);
      v.gain.linearRampToValueAtTime(g, now + a);                              // quick attack
      v.gain.exponentialRampToValueAtTime(0.0001, now + d);                    // smooth decay
      o.connect(v); v.connect(master); o.start(now); o.stop(now + d + 0.05);
    }
    const can = force => (force || api.enabled) && ensure();
    api.tap    = (n = 0, force) => { if (!can(force)) return; const f = SC[((n % 10) + 10) % 10]; tone({ f, d: 0.16, g: 0.09 }); tone({ f: f * 2, d: 0.09, g: 0.025, type: 'triangle' }); };
    api.back   = () => { if (!can()) return; tone({ f: 420, to: 300, d: 0.12, g: 0.07, type: 'triangle' }); };
    api.swap   = () => { if (!can()) return; tone({ f: 660, to: 920, d: 0.1, g: 0.07, type: 'triangle' }); tone({ f: 990, t: 0.07, d: 0.12, g: 0.05 }); };
    api.bad    = () => { if (!can()) return; tone({ f: 250, to: 150, d: 0.32, g: 0.11, type: 'sawtooth' }); };
    api.ok     = () => { if (!can()) return; [0, 2, 4, 6].forEach((n, i) => tone({ f: SC[n], t: i * 0.075, d: 0.5, g: 0.075, type: 'triangle' })); };
    api.magic  = () => { if (!can()) return; [2, 4, 5, 6, 7, 8, 9].forEach((n, i) => tone({ f: SC[n] * (n > 6 ? 1.5 : 1), t: i * 0.055, d: 0.55, g: 0.06 })); };
    api.whoosh = () => { if (!can()) return; tone({ f: 200, to: 1400, d: 0.35, g: 0.035, type: 'sine' }); };
    return api;
  })();

  /* =====================================================================
     MUSIC — starts by itself; if the browser blocks autoplay, it starts on
     the first tap / click / key press.  Fades in, loops, pauses when the tab
     is hidden, remembers mute for the session.
       Fx.Music.init({ src:'audio/music.mp3', volume:.45,
                       button:'#music-btn', hint:'#music-hint', audio:'#bg-music' })
     The button gets .is-playing / .is-off (the .eq bars react to them).
     ===================================================================== */
  const Music = (() => {
    const api = { on: true, init };
    function init(o = {}) {
      const el   = (typeof o.audio === 'string' ? $(o.audio) : o.audio) || new Audio();
      const btn  = typeof o.button === 'string' ? $(o.button) : o.button;
      const hint = typeof o.hint   === 'string' ? $(o.hint)   : o.hint;
      const target = clamp(o.volume != null ? o.volume : 0.45, 0, 1);
      const key = o.storageKey || 'fx-music';
      let wantOn = true, playing = false, pending = false, failed = false, raf = 0, armed = false;
      try { if (sessionStorage.getItem(key) === 'off') wantOn = false; } catch (e) {}

      if (o.src) el.src = o.src;
      el.loop = true; el.volume = 0; el.preload = 'auto';
      el.addEventListener('error', () => { failed = true; pending = false; ui(); });

      function ui() {
        api.on = wantOn; SFX.enabled = wantOn;
        if (btn) {
          btn.classList.toggle('is-playing', playing && wantOn);
          btn.classList.toggle('is-off', !wantOn);
          btn.setAttribute('aria-pressed', String(wantOn));
        }
        if (hint) hint.hidden = !(pending && wantOn && !failed);
      }
      function fade(to, ms = 1800, done) {
        cancelAnimationFrame(raf);
        const from = el.volume, t0 = performance.now();
        const step = now => {
          const k = clamp((now - t0) / ms, 0, 1);
          el.volume = clamp(from + (to - from) * (k * k * (3 - 2 * k)), 0, 1);     // smoothstep ease
          if (k < 1) raf = requestAnimationFrame(step); else if (done) done();
        };
        raf = requestAnimationFrame(step);
      }
      async function start() {
        if (!wantOn || failed) { ui(); return; }
        try { await el.play(); playing = true; pending = false; fade(target, 2200); }
        catch (err) {
          playing = false;
          if (err && err.name === 'NotAllowedError') { pending = true; arm(); } else { failed = true; pending = false; }
        }
        ui();
      }
      const evs = ['pointerup', 'touchend', 'mousedown', 'click', 'keydown'];
      function onGesture(e) {
        if (btn && e.target && e.target.closest && btn.contains(e.target)) return;   // the button handles itself
        evs.forEach(ev => removeEventListener(ev, onGesture, true));
        armed = false; start();
      }
      function arm() { if (armed) return; armed = true; evs.forEach(ev => addEventListener(ev, onGesture, true)); }

      if (btn) btn.addEventListener('click', () => {
        if (pending) { wantOn = true; start(); return; }
        wantOn = !wantOn;
        try { sessionStorage.setItem(key, wantOn ? 'on' : 'off'); } catch (e) {}
        if (wantOn) start(); else { fade(0, 600, () => el.pause()); playing = false; ui(); }
        SFX.tap(wantOn ? 6 : 2, true);
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (playing) el.pause(); }
        else if (playing && wantOn) el.play().catch(() => {});
      });
      ui(); start();
      return { start, el };
    }
    return api;
  })();

  /* =====================================================================
     RIPPLE — white circle that grows from the click point
     ===================================================================== */
  function ripple(selector = '.btn') {
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest(selector); if (!b) return;
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s); setTimeout(() => s.remove(), 700);
    });
  }

  /* =====================================================================
     TILT / GLOSS / PARALLAX / CURSOR TRAIL  (mouse only, off for touch)
       Fx.tilt({ selector:'.card', maxY:3, maxX:2.2, parallax:true, trail:true })
     Writes --rx --ry --gx --gy on each card and --px --py on <html>.
     ===================================================================== */
  function tilt(o = {}) {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || reduceMotion()) return;
    const { selector = '.card', maxY = 3, maxX = 2.2, parallax = true, trail = true } = o;
    const html = document.documentElement;
    let mx = innerWidth / 2, my = innerHeight / 2, ticking = false;
    const apply = () => {
      ticking = false;
      if (parallax) {
        html.style.setProperty('--px', ((mx / innerWidth) - 0.5) * 2);
        html.style.setProperty('--py', ((my / innerHeight) - 0.5) * 2);
      }
      $$(selector).forEach(card => {
        const r = card.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight || r.width === 0) return;     // skip off-screen / hidden
        const nx = clamp((mx - (r.left + r.width / 2)) / (r.width / 2), -1.2, 1.2);
        const ny = clamp((my - (r.top + r.height / 2)) / (r.height / 2), -1.2, 1.2);
        card.style.setProperty('--ry', (nx * maxY) + 'deg');
        card.style.setProperty('--rx', (-ny * maxX) + 'deg');
        card.style.setProperty('--gx', ((mx - r.left) / r.width * 100) + '%');
        card.style.setProperty('--gy', ((my - r.top) / r.height * 100) + '%');
      });
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (trail) Ambient.trail(mx, my);
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    });
    document.addEventListener('mouseleave', () => {
      $$(selector).forEach(c => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* =====================================================================
     SCREENS — page transitions.  Markup:  <section class="screen" id="screen-home">
       Fx.Screens.go('home')                         fade + rise + un-blur
       Fx.Screens.go('next', { melt:true, delay:700 })   old page melts upward
       Fx.Screens.hooks.next = () => {…}             runs when 'next' becomes active
     ===================================================================== */
  const Screens = (() => {
    const hooks = {};
    let cur = null, timer = 0;
    const find = id => $('#screen-' + id) || $('[data-screen="' + id + '"]');
    function go(id, opts = {}) {
      const next = find(id), prev = cur ? find(cur) : null;
      if (!next || cur === id) return;
      clearTimeout(timer);
      const show = () => {
        if (prev) prev.classList.remove('melt');
        next.scrollTop = 0; next.classList.add('active'); cur = id;
        if (hooks[id]) hooks[id]();
        if (api.onChange) api.onChange(id);
      };
      if (prev) {
        prev.classList.remove('active');
        if (opts.melt) prev.classList.add('melt');
        cur = null;
        timer = setTimeout(show, opts.delay != null ? opts.delay : 560);   // wait for the exit transition
      } else show();
    }
    const api = { go, hooks, onChange: null, get current() { return cur; } };
    return api;
  })();

  /* Progress dots:  const p = Fx.Progress('#progress', 6);  p.set(2) */
  function Progress(nav, n) {
    nav = typeof nav === 'string' ? $(nav) : nav;
    nav.innerHTML = '';
    const dots = Array.from({ length: n }, () => nav.appendChild(document.createElement('i')));
    return { set(c) { dots.forEach((d, i) => { d.classList.toggle('on', i === c); d.classList.toggle('done', c != null && i < c); }); } };
  }

  /* =====================================================================
     POLAROID STACK — drag / swipe / click / arrow keys.
     Markup:  <div class="polaroids"> <figure class="polaroid">…</figure> ×N </div>
     ===================================================================== */
  function PolaroidStack(box, o = {}) {
    box = typeof box === 'string' ? $(box) : box;
    const SLOTS = [
      { tx: '0rem',    ty: '0rem',  rot: '0deg',    sc: 1,   op: 1 },
      { tx: '-.55rem', ty: '.9rem', rot: '-3.2deg', sc: .97, op: 1 },
      { tx: '.75rem',  ty: '1.7rem', rot: '3.6deg', sc: .94, op: 1 },
      { tx: '.75rem',  ty: '1.7rem', rot: '3.6deg', sc: .94, op: 0 }
    ];
    let order = $$('.polaroid', box), drag = null;

    function applySlot(c, i) {
      const s = SLOTS[Math.min(i, 3)];
      c.style.setProperty('--tx', s.tx); c.style.setProperty('--ty', s.ty);
      c.style.setProperty('--rot', s.rot); c.style.setProperty('--sc', s.sc); c.style.setProperty('--op', s.op);
      c.dataset.pos = i;
    }
    const layout = () => order.forEach(applySlot);

    function next(dir = 1) {
      if (order.length < 2) return;
      const top = order.shift(); order.push(top);
      top.classList.remove('dragging'); top.style.zIndex = 5;
      top.style.setProperty('--tx', (dir * innerWidth * 0.75) + 'px');     // fly off the side
      top.style.setProperty('--ty', '-1rem');
      top.style.setProperty('--rot', (dir * 26) + 'deg');
      top.style.setProperty('--op', 0);
      order.slice(0, -1).forEach(applySlot);
      if (o.onSwap) o.onSwap();
      setTimeout(() => {                                                    // tuck it quietly behind the stack
        top.style.transition = 'none'; top.style.zIndex = '';
        applySlot(top, order.length - 1);
        top.style.setProperty('--op', 0);
        void top.offsetWidth;                                               // force reflow
        top.style.transition = '';
        top.style.setProperty('--op', SLOTS[Math.min(order.length - 1, 3)].op === 0 ? 0 : 1);
      }, 520);
    }
    box.addEventListener('pointerdown', e => {
      if (order.length < 2 || !order[0].contains(e.target)) return;
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
      order[0].classList.add('dragging');
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
    });
    box.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 7) drag.moved = true;
      const c = order[0];
      c.style.setProperty('--tx', dx + 'px'); c.style.setProperty('--ty', dy * 0.3 + 'px');
      c.style.setProperty('--rot', clamp(dx / 14, -28, 28) + 'deg');
    });
    function release(e) {
      if (!drag) return;
      const dx = e.clientX - drag.x, v = dx / Math.max(1, performance.now() - drag.t);
      const moved = drag.moved; drag = null;
      const c = order[0]; c.classList.remove('dragging');
      if (!moved) next(1);                                                  // a tap = next photo
      else if (Math.abs(dx) > 70 || Math.abs(v) > 0.55) next(dx >= 0 ? 1 : -1);   // far or fast enough = swipe
      else applySlot(c, 0);                                                 // otherwise spring back
    }
    box.addEventListener('pointerup', release);
    box.addEventListener('pointercancel', release);
    if (o.keys !== false) addEventListener('keydown', e => {
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.width === 0) return;
      if (e.key === 'ArrowRight') next(1); else if (e.key === 'ArrowLeft') next(-1);
    });
    layout();
    return { next, reset() { order = $$('.polaroid', box); layout(); } };
  }

  /* =====================================================================
     SMALL HELPERS
     ===================================================================== */
  function oneShot(cls) {
    return (el, ms) => {
      if (typeof el === 'string') el = $(el); if (!el) return;
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);   // restart the animation
      setTimeout(() => el.classList.remove(cls), ms);
    };
  }
  const shake = oneShot('a-shake').bind(null);
  const pop   = oneShot('a-pop').bind(null);
  const shakeEl = (el, ms = 520) => shake(el, ms);
  const popEl   = (el, ms = 420) => pop(el, ms);

  /* Fx.lines(el, ['first line', 'second line'])  → staggered reveal */
  function lines(el, arr) {
    el = typeof el === 'string' ? $(el) : el;
    el.classList.add('a-lines'); el.innerHTML = '';
    arr.forEach((t, i) => {
      const s = document.createElement('span');
      s.className = 'line'; s.style.setProperty('--i', i); s.textContent = t;
      el.appendChild(s);
    });
  }

  /* =====================================================================
     INIT — one call to switch on the "always-on" effects
       Fx.init({ ambient:true, ripple:true, tilt:true, parallax:true, trail:true })
     ===================================================================== */
  function init(o = {}) {
    refreshPalette();
    if (o.ambient  !== false) Ambient.start();
    if (o.ripple   !== false) ripple(o.rippleSelector || '.btn');
    if (o.tilt     !== false) tilt({ selector: o.tiltSelector || '.card', parallax: o.parallax !== false, trail: o.trail !== false });
  }

  refreshPalette();
  root.Fx = {
    init, setColors, refreshPalette,
    Confetti, Ambient, SFX, Music, Screens, Progress, PolaroidStack,
    ripple, tilt, shake: shakeEl, pop: popEl, lines
  };
})(window);
