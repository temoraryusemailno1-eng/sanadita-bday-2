/* Layered sakura world, grown in code so every tree is different (nothing is a stock picture).
   Layer 1 sky + sun/moon + clouds      Layer 2 far hills, haze, paper cranes
   Layer 3 cherry-blossom trees         Layer 4 close hanging branches, leaves, big flowers
   Layer 5 falling petals that react to touch, mouse and phone tilt
   Optional: drop your own transparent PNGs at media/layers/layer3.png and layer4.png. */
(function () {
  const host = document.getElementById('scene');
  if (!host) return;
  const R0 = seed => { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const f1 = n => Math.round(n * 10) / 10;
  const BLOOM = ['#fff6f8', '#ffe6ee', '#ffd2e0', '#ffbdd2', '#ffa6c2', '#f68db0', '#ffeef3'];

  /* ---------- a tree grown from a seed ---------- */
  function grow(seed, x0, y0, len, ang, depth, o) {
    o = o || {};
    const R = R0(seed), wood = [], blooms = [], haze = [], leaves = [];
    const bs = o.bs || 1;
    function bloomAt(x, y, n, spread) {
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * spread, s = (4.2 + R() * 4.6) * bs;
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8;
        blooms.push(`<use href="#flw" x="${f1(px - s)}" y="${f1(py - s)}" width="${f1(s * 2)}" height="${f1(s * 2)}" style="color:${BLOOM[(R() * BLOOM.length) | 0]}" transform="rotate(${(R() * 360) | 0} ${f1(px)} ${f1(py)})"/>`);
      }
      haze.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(spread * 1.15)}" ry="${f1(spread * .85)}" fill="url(#hz${(R() * 3) | 0})" opacity="${f1(.5 + R() * .3)}"/>`);
    }
    function br(x, y, a, l, w, d) {
      const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, bend = (R() - .5) * l * .55;
      const cx = (x + x2) / 2 - Math.sin(a) * bend, cy = (y + y2) / 2 + Math.cos(a) * bend;
      wood.push(`<path d="M${f1(x)} ${f1(y)}Q${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}" stroke-width="${f1(Math.max(.7, w))}"/>`);
      if (d <= 2 && R() < .8) bloomAt((x + x2) / 2, (y + y2) / 2, 2 + ((R() * 2) | 0), 8 * bs);
      if (d <= 0) { bloomAt(x2, y2, 4 + ((R() * 4) | 0), 12 * bs); return; }
      const n = d > 3 ? 2 : (R() < .45 ? 3 : 2);
      for (let i = 0; i < n; i++) {
        const spread = (i - (n - 1) / 2) * (.55 + R() * .3) + (R() - .5) * .4;
        br(x2, y2, a + spread + (o.droop || 0), l * (.66 + R() * .16), w * .66, d - 1);
      }
      if (o.leaf && R() < .5) leaves.push([cx, cy, a + (R() - .5) * 2.2, (5 + R() * 5) * bs]);
    }
    br(x0, y0, ang, len, o.w || 8, depth);
    return { wood: wood.join(''), blooms: blooms.join(''), haze: haze.join(''), leaves };
  }
  const leafSVG = L => L.map(([x, y, a, s], i) => `<path d="M0 0C${f1(s * .5)} ${f1(-s * .7)} ${f1(s * 1.5)} ${f1(-s * .5)} ${f1(s * 2)} 0C${f1(s * 1.5)} ${f1(s * .5)} ${f1(s * .5)} ${f1(s * .7)} 0 0Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a * 57.3)})" fill="${['#a9c77f', '#c9b36d', '#9bb86f', '#d7a77a'][i % 4]}" opacity=".92"/>`).join('');

  const t1 = grow(11, 70, 800, 74, -1.62, 5, { w: 9, bs: .9 });
  const t2 = grow(27, 340, 800, 62, -1.5, 5, { w: 7, bs: .85 });
  const t3 = grow(5, 205, 650, 36, -1.57, 4, { w: 3, bs: .5 });
  const f1t = grow(41, -30, -24, 92, 1.0, 5, { w: 8, bs: 1.25, leaf: true, droop: .1 });
  const f2t = grow(63, 430, -30, 80, 2.2, 5, { w: 7, bs: 1.15, leaf: true, droop: -.1 });
  const f3t = grow(77, 170, -40, 40, 1.6, 4, { w: 3, bs: 1, leaf: true, droop: .05 });

  host.innerHTML = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <symbol id="flw" viewBox="-11 -11 22 22">
      <g fill="currentColor" stroke="rgba(196,64,112,.42)" stroke-width=".45">
        ${[0, 1, 2, 3, 4].map(i => `<path d="M0 0C-4 -3 -7.4 -8 -4.3 -10.8L0 -8.4L4.3 -10.8C7.4 -8 4 -3 0 0Z" transform="rotate(${i * 72})"/>`).join('')}
      </g>
      <g stroke="#d44a85" stroke-width=".5" opacity=".8">${[0, 1, 2, 3, 4].map(i => `<path d="M0 0L0 -3.6" transform="rotate(${i * 72 + 36})"/>`).join('')}</g>
      <circle r="1.5" fill="#d44a85"/>
    </symbol>
    <radialGradient id="hz0"><stop offset="0" stop-color="#ffc0d4" stop-opacity=".55"/><stop offset="1" stop-color="#ffc0d4" stop-opacity="0"/></radialGradient><radialGradient id="hz1"><stop offset="0" stop-color="#ffd2e0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd2e0" stop-opacity="0"/></radialGradient><radialGradient id="hz2"><stop offset="0" stop-color="#ffb0c8" stop-opacity=".5"/><stop offset="1" stop-color="#ffb0c8" stop-opacity="0"/></radialGradient>
  </defs></svg>
  <div class="sky"></div>
  <div class="stars"></div>
  <div class="sun"><i></i></div>
  <div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>
  <svg class="ly far" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 520C60 470 110 500 170 468C230 436 290 492 340 470C370 457 390 470 400 466L400 800L0 800Z" class="hill1"/>
    <path d="M0 580C70 540 120 566 190 540C260 514 320 560 400 536L400 800L0 800Z" class="hill2"/>
  </svg>
  <div class="cranes" aria-hidden="true"></div>
  <svg class="ly tree3" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g>
      <g>${t1.haze}${t2.haze}</g>
      <g class="wood" fill="none" stroke-linecap="round">${t1.wood}${t2.wood}</g>
      <g>${t1.blooms}${t2.blooms}</g>
    </g>
    <g opacity=".82"><g>${t3.haze}</g><g class="wood" fill="none" stroke-linecap="round">${t3.wood}</g>${t3.blooms}</g>
    <path d="M0 668C70 640 150 690 230 664C310 640 360 676 400 660L400 800L0 800Z" class="ground"/>
  </svg>
  <img class="slot s3" src="media/layers/layer3.png" alt="" onerror="this.remove()">
  <svg class="ly front" viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <g><g class="wood" fill="none" stroke-linecap="round">${f2t.wood}</g>${leafSVG(f2t.leaves)}${f2t.blooms}</g>
    <g><g class="wood" fill="none" stroke-linecap="round">${f1t.wood}</g>${leafSVG(f1t.leaves)}${f1t.blooms}</g>
    <g opacity=".9"><g class="wood" fill="none" stroke-linecap="round">${f3t.wood}</g>${leafSVG(f3t.leaves)}${f3t.blooms}</g>
  </svg>
  <img class="slot s4" src="media/layers/layer4.png" alt="" onerror="this.remove()">
  <div class="tint"></div><div class="vignette"></div>`;

  /* paper cranes gliding in the haze */
  const cr = host.querySelector('.cranes'), CC = ['#ffd2e0', '#fff0f4', '#ffb8cf'];
  for (let i = 0; i < 3; i++) {
    const c = document.createElement('i');
    c.style.cssText = `--y:${10 + i * 9}%;--d:${34 + i * 9}s;--delay:${-i * 11}s;--s:${.7 + i * .12}`;
    c.innerHTML = `<svg viewBox="0 0 40 24"><path d="M2 12L18 10L38 3L24 13L20 22L16 13Z" fill="${CC[i % 3]}" stroke="rgba(150,50,90,.35)" stroke-width=".6"/><path d="M18 10L26 2L24 13Z" fill="rgba(255,255,255,.55)"/></svg>`;
    cr.appendChild(c);
  }
  const st = host.querySelector('.stars');
  for (let i = 0; i < 22; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 50}%;--t:${2 + Math.random() * 4}s;--w:${(Math.random() * 2 + 1).toFixed(1)}px`; st.appendChild(s); }

  /* ---------- petals: depth, flutter, wind, touch ---------- */
  const cv = document.createElement('canvas'); cv.className = 'petals'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const PET = new Path2D('M0 0C-.5 -.35 -.9 -.95 -.5 -1.3L0 -1.02L.5 -1.3C.9 -.95 .5 -.35 0 0Z');
  const PC = ['#fff4f7', '#ffe0ea', '#ffcadb', '#ffb5cb', '#f9a0bd', '#ffe9c9'];
  let W = 0, H = 0, dpr = 1, P = [], wind = 0, raf = 0, last = 0, on = true, fT = 0, fN = 0;
  const low = () => document.body.classList.contains('lowfx');
  if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3) document.body.classList.add('lowfx');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mk(init, x, y, burst) {
    const z = Math.random();               // 0 = far, 1 = close
    return { x: x != null ? x : Math.random() * (W + 80) - 40, y: y != null ? y : (init ? Math.random() * H : -20), z,
      s: 5 + z * z * 18 + Math.random() * 3, vy: .3 + z * .9 + Math.random() * .4, vx: burst ? (Math.random() - .5) * 7 : (Math.random() - .3) * .4,
      vyb: burst ? -(2 + Math.random() * 4) : 0, ph: Math.random() * 6.28, fl: .03 + Math.random() * .05, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .03,
      c: PC[(Math.random() * PC.length) | 0], a: .35 + z * .5, life: burst ? 1 : 0 };
  }
  function resize() { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = low() ? 12 : Math.max(14, Math.min(26, Math.round(W * H / 24000))); while (P.filter(p => !p.life).length < n) P.push(mk(true)); }
  function loop(t) {
    const dt = Math.min(3, (t - last) / 16.67); last = t;
    fT += dt; if (++fN === 90) { if (fT / 90 > 1.7 && !low()) { document.body.classList.add('lowfx'); P = P.filter(p => p.life || Math.random() < .5); } fT = 0; fN = 0; }
    ctx.clearRect(0, 0, W, H); wind *= Math.pow(.97, dt);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.ph += p.fl * dt; p.rot += p.vr * dt;
      p.vyb *= Math.pow(.95, dt); p.vx *= p.life ? Math.pow(.97, dt) : 1;
      p.x += (p.vx + Math.sin(p.ph) * .6 + wind * (.4 + p.z)) * dt; p.y += (p.vy + p.vyb) * dt;
      if (p.y > H + 30 || p.x > W + 60 || p.x < -60) { if (p.life) { P.splice(i, 1); continue; } Object.assign(p, mk(false)); }
      ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.ph * 1.7) * .4);
      ctx.scale(p.s * (.45 + .55 * Math.abs(Math.cos(p.ph))), p.s); ctx.fillStyle = p.c; ctx.fill(PET);
      ctx.restore();
    }
    raf = on ? requestAnimationFrame(loop) : 0;
  }
  if (!reduce) { resize(); addEventListener('resize', resize); last = performance.now(); raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', () => { on = !document.hidden; if (on && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); } });

  /* wind from mouse / finger swipes, parallax from mouse / phone tilt */
  let lx = 0, ly = 0, pq = 0;
  addEventListener('pointermove', e => {
    const dx = e.clientX - lx; lx = e.clientX; ly = e.clientY;
    if (Math.abs(dx) < 90) wind = Math.max(-5, Math.min(5, wind + dx * .06));
    if (e.pointerType === 'mouse' && !pq) { pq = 1; requestAnimationFrame(() => { pq = 0; host.style.setProperty('--px', ((lx / innerWidth) - .5).toFixed(2)); host.style.setProperty('--py', ((ly / innerHeight) - .5).toFixed(2)); }); }
  }, { passive: true });
  let dq = 0; addEventListener('deviceorientation', e => { if (e.gamma == null || dq) return; dq = 1; setTimeout(() => dq = 0, 120); host.style.setProperty('--px', Math.max(-.5, Math.min(.5, e.gamma / 60)).toFixed(2)); wind += (e.gamma / 90) * .03; }, { passive: true });
  function burst(x, y, n) { if (reduce) return; for (let i = 0; i < (n || 8); i++) P.push(mk(false, x + (Math.random() - .5) * 20, y, true)); if (P.length > (low() ? 50 : 90)) P.splice(0, P.length - (low() ? 50 : 90)); }
  addEventListener('pointerdown', e => { if (e.target.closest('input,textarea,select,video')) return; burst(e.clientX, e.clientY, 5); }, { passive: true });

  window.Scene = {
    burst,
    gust(v) { wind += v || 4; },
    set(mood, cam) { document.body.dataset.mood = mood; host.style.setProperty('--cam', cam || 0); }
  };
  Scene.set('night', 0);
})();
