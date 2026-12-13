/* Tiny cartoon creatures (hand-drawn SVG) + flying butterflies. No images needed. */
(function (root) {
  'use strict';
  const INK = '#2b1d12';
  const st = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const st1 = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
  const CREAM = '#fff3df', ORANGE = '#e8892b', PEACH = '#f6c9a0';

  const eyes = (x1, x2, y, r = 3.4) => `<g class="eyes"><circle cx="${x1}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x1 - 1}" cy="${y - 1.2}" r="1.1" fill="#fff"/><circle cx="${x2 - 1}" cy="${y - 1.2}" r="1.1" fill="#fff"/></g>`;
  const cheeks = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="4.6" fill="#f6a97a" opacity=".7"/><circle cx="${x2}" cy="${y}" r="4.6" fill="#f6a97a" opacity=".7"/>`;
  const hat = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 -27 L-13 0 L13 0Z" fill="${ORANGE}" ${st}/><path d="M-6.5 -13 L6.5 -13" stroke="${CREAM}" stroke-width="3"/><circle cx="0" cy="-28" r="3.5" fill="#ffd166" stroke="${INK}" stroke-width="1.6"/></g>`;
  const smile = (x, y) => `<path d="M${x - 4.5} ${y}q4.5 4 9 0" fill="none" ${st} stroke-width="1.8"/>`;
  const wrap = body => `<svg viewBox="0 0 120 130" class="cr" aria-hidden="true"><g class="cr-body">${body}</g></svg>`;

  const Creatures = {
    bunny: wrap(`
      <ellipse cx="46" cy="30" rx="8" ry="22" fill="${CREAM}" ${st} transform="rotate(-8 46 30)"/><ellipse cx="46" cy="32" rx="3.5" ry="13" fill="${PEACH}" transform="rotate(-8 46 32)"/>
      <ellipse cx="76" cy="30" rx="8" ry="22" fill="${CREAM}" ${st} transform="rotate(8 76 30)"/><ellipse cx="76" cy="32" rx="3.5" ry="13" fill="${PEACH}" transform="rotate(8 76 32)"/>
      <ellipse cx="60" cy="100" rx="30" ry="24" fill="${CREAM}" ${st}/>
      <ellipse cx="45" cy="122" rx="12" ry="6" fill="${CREAM}" ${st}/><ellipse cx="75" cy="122" rx="12" ry="6" fill="${CREAM}" ${st}/>
      <circle cx="60" cy="66" r="26" fill="${CREAM}" ${st}/>
      ${eyes(50, 70, 64)}${cheeks(42, 78, 72)}
      <path d="M57 70q3 3 6 0q-3-3-6 0z" fill="${ORANGE}" ${st1}/>${smile(60, 74)}
      <g class="wave"><ellipse cx="94" cy="94" rx="7" ry="15" fill="${CREAM}" ${st} transform="rotate(-25 94 94)"/></g>
      ${hat(60, 42, -6)}`),
    fox: wrap(`
      <path d="M92 110Q126 108 116 70Q110 96 90 98Z" fill="${ORANGE}" ${st}/><path d="M116 70Q119 84 109 93Q113 82 116 70Z" fill="${CREAM}"/>
      <ellipse cx="60" cy="108" rx="27" ry="19" fill="${ORANGE}" ${st}/><ellipse cx="60" cy="112" rx="14" ry="12" fill="${CREAM}"/>
      <ellipse cx="46" cy="125" rx="10" ry="5" fill="#7a3b0b" ${st}/><ellipse cx="74" cy="125" rx="10" ry="5" fill="#7a3b0b" ${st}/>
      <path d="M26 66L32 36L52 52Q60 50 68 52L88 36L94 66Q94 94 60 96Q26 94 26 66Z" fill="${ORANGE}" ${st}/>
      <path d="M33 48L36 40L46 49Z M87 48L84 40L74 49Z" fill="#7a3b0b"/>
      <path d="M36 70Q60 62 84 70Q78 92 60 96Q42 92 36 70Z" fill="${CREAM}"/>
      ${eyes(47, 73, 66)}${cheeks(40, 80, 77)}<path d="M56 78q4 4 8 0q-4-3-8 0z" fill="${INK}"/>${smile(60, 83)}
      <g class="wave"><ellipse cx="90" cy="100" rx="6" ry="13" fill="${ORANGE}" ${st} transform="rotate(-25 90 100)"/></g>
      ${hat(60, 43, 6)}`),
    owl: wrap(`
      <ellipse cx="60" cy="78" rx="38" ry="44" fill="#a9703c" ${st}/>
      <path d="M30 48L24 24L46 40Z M90 48L96 24L74 40Z" fill="#a9703c" ${st}/>
      <ellipse cx="60" cy="92" rx="24" ry="28" fill="#f1d2a2"/>
      <path d="M48 84q4 4 0 8M60 90q4 4 0 8M72 84q-4 4 0 8M54 100q4 4 0 8M66 100q4 4 0 8" fill="none" stroke="#c99a62" stroke-width="2"/>
      <circle cx="46" cy="62" r="14" fill="#fff" ${st}/><circle cx="74" cy="62" r="14" fill="#fff" ${st}/>
      <g class="eyes"><circle cx="46" cy="63" r="6.5" fill="${INK}"/><circle cx="74" cy="63" r="6.5" fill="${INK}"/><circle cx="44" cy="61" r="2" fill="#fff"/><circle cx="72" cy="61" r="2" fill="#fff"/></g>
      <path d="M55 74L60 84L65 74Z" fill="${ORANGE}" ${st}/>
      <ellipse cx="22" cy="86" rx="9" ry="22" fill="#8a5a2c" ${st} transform="rotate(10 22 86)"/>
      <g class="wave"><ellipse cx="98" cy="84" rx="9" ry="22" fill="#8a5a2c" ${st} transform="rotate(-18 98 84)"/></g>
      <path d="M44 122l-2 6M50 122l0 6M70 122l0 6M76 122l2 6" ${st}/>
      ${hat(60, 36, 0)}`),
    fawn: wrap(`
      <ellipse cx="60" cy="102" rx="30" ry="22" fill="#d9a066" ${st}/>
      <circle cx="48" cy="98" r="3.5" fill="#fff3df"/><circle cx="66" cy="104" r="3.5" fill="#fff3df"/><circle cx="76" cy="94" r="3" fill="#fff3df"/><circle cx="56" cy="110" r="3" fill="#fff3df"/>
      <path d="M40 120v8M50 122v7M70 122v7M80 120v8" ${st} stroke-width="4"/>
      <ellipse cx="30" cy="52" rx="14" ry="7" fill="#d9a066" ${st} transform="rotate(-22 30 52)"/><ellipse cx="90" cy="52" rx="14" ry="7" fill="#d9a066" ${st} transform="rotate(22 90 52)"/>
      <ellipse cx="30" cy="52" rx="8" ry="3.5" fill="${PEACH}" transform="rotate(-22 30 52)"/><ellipse cx="90" cy="52" rx="8" ry="3.5" fill="${PEACH}" transform="rotate(22 90 52)"/>
      <ellipse cx="60" cy="68" rx="26" ry="25" fill="#d9a066" ${st}/>
      <ellipse cx="60" cy="80" rx="14" ry="11" fill="${CREAM}"/>
      ${eyes(49, 71, 64)}${cheeks(41, 79, 74)}<ellipse cx="60" cy="76" rx="4" ry="3" fill="${INK}"/>${smile(60, 81)}
      <g transform="translate(60 42)"><circle r="3" fill="${CREAM}" stroke="${INK}" stroke-width="1"/></g>
      ${hat(60, 44, 4)}`),
    hedgehog: wrap(`
      <path d="M14 100Q8 60 34 44L38 30L48 42L56 26L64 42L74 28L80 44L92 36L94 52L108 52L102 66L112 78L102 88Q108 104 98 114L22 114Q10 110 14 100Z" fill="#7a4a24" ${st}/>
      <path d="M30 80Q40 56 62 62Q92 62 96 96Q98 112 78 114L40 114Q28 108 30 80Z" fill="${PEACH}" ${st}/>
      <ellipse cx="48" cy="122" rx="10" ry="5" fill="#7a4a24" ${st}/><ellipse cx="78" cy="122" rx="10" ry="5" fill="#7a4a24" ${st}/>
      ${eyes(58, 80, 82)}${cheeks(52, 88, 91)}<circle cx="100" cy="92" r="4.5" fill="${INK}"/>${smile(80, 96)}
      <g class="wave"><ellipse cx="62" cy="106" rx="6" ry="9" fill="${PEACH}" ${st} transform="rotate(20 62 106)"/></g>
      ${hat(62, 50, 8)}`),
    bird: wrap(`
      <path d="M22 96L4 108L24 106L8 122L30 112Z" fill="#c96a1b" ${st}/>
      <circle cx="62" cy="84" r="36" fill="#f5b042" ${st}/>
      <ellipse cx="60" cy="98" rx="20" ry="16" fill="#ffe9a8"/>
      <path d="M66 62Q70 40 84 48Q74 54 76 66Z" fill="#e8892b" ${st1}/>
      <path d="M96 86L112 92L96 98Z" fill="${ORANGE}" ${st}/>
      ${eyes(76, 90, 80)}${cheeks(70, 94, 90)}
      <g class="wave"><ellipse cx="42" cy="92" rx="14" ry="22" fill="#e8892b" ${st} transform="rotate(20 42 92)"/></g>
      <path d="M54 118v8M70 118v8M48 127h12M64 127h12" ${st}/>
      ${hat(60, 54, -8)}`)
  };

  /* ===== butterflies ===== */
  const COLORS = ['#f2a14d', '#f5c04a', '#f6c9a0', '#fff3df', '#3aa0b5', '#e8892b'];
  function butterflySVG(c) {
    return `<svg viewBox="0 0 40 40" class="bf"><g class="wl"><path d="M20 20C7 3 -3 14 6 22C-1 29 9 37 20 23Z" fill="${c}" stroke="${INK}" stroke-width="1.2"/><circle cx="9" cy="19" r="2.2" fill="#fff" opacity=".7"/></g><g class="wr"><path d="M20 20C33 3 43 14 34 22C41 29 31 37 20 23Z" fill="${c}" stroke="${INK}" stroke-width="1.2"/><circle cx="31" cy="19" r="2.2" fill="#fff" opacity=".7"/></g><path d="M20 12v18" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  }
  const running = new Set();
  function startButterflies(box, n) {
    box.innerHTML = '';
    const list = [];
    const W = () => box.clientWidth || 360, H = () => box.clientHeight || 600;
    for (let i = 0; i < n; i++) {
      const wrap = document.createElement('div');
      wrap.innerHTML = butterflySVG(COLORS[i % COLORS.length]);
      const el = wrap.firstChild; box.appendChild(el);
      const b = { el, x: Math.random() * W(), y: Math.random() * H(), tx: 0, ty: 0, sp: 0.6 + Math.random() * 0.9, rot: 0, s: 0.9 + Math.random() * 0.6 };
      b.tx = Math.random() * W(); b.ty = Math.random() * H(); list.push(b);
    }
    let pointer = null;
    const mv = e => { const r = box.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
    addEventListener('pointermove', mv, { passive: true });
    let raf = 0, last = performance.now();
    const loop = now => {
      const dt = Math.min(3, (now - last) / 16.67); last = now;
      for (const b of list) {
        if (pointer && now - pointer.t < 1500 && Math.random() < 0.02) { b.tx = pointer.x + (Math.random() - .5) * 120; b.ty = pointer.y + (Math.random() - .5) * 120; }
        const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
        if (d < 24) { b.tx = Math.random() * W(); b.ty = Math.random() * (H() * 0.8); }
        else { b.x += dx / d * b.sp * 1.5 * dt + Math.sin(now / 260 + b.s * 9) * 0.7 * dt; b.y += dy / d * b.sp * 1.5 * dt + Math.cos(now / 310 + b.s * 7) * 0.7 * dt; }
        const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
        b.rot += (((ang - b.rot + 540) % 360) - 180) * 0.08 * dt;
        b.el.style.transform = `translate(${b.x - 16}px,${b.y - 16}px) rotate(${b.rot * 0.35}deg) scale(${b.s})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const stop = () => { cancelAnimationFrame(raf); removeEventListener('pointermove', mv); box.innerHTML = ''; running.delete(stop); };
    running.add(stop); return stop;
  }
  const stopAll = () => { [...running].forEach(f => f()); };

  /* ===== flower (for the garden) ===== */
  function flowerSVG(petal, centre, petals = 8, leaf = '#6f9a3c') {
    let p = '';
    for (let i = 0; i < petals; i++) p += `<ellipse cx="50" cy="22" rx="9" ry="16" fill="${petal}" ${st1} transform="rotate(${i * 360 / petals} 50 44)"/>`;
    return `<svg viewBox="0 0 100 190" aria-hidden="true"><path d="M50 60C46 100 54 140 50 190" stroke="#5f7f2f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 130C30 124 22 108 26 100C42 100 50 114 50 130Z" fill="${leaf}" ${st1}/><path d="M50 150C70 142 80 128 74 120C58 122 50 136 50 150Z" fill="${leaf}" ${st1}/>${p}<circle cx="50" cy="44" r="10" fill="${centre}" ${st1}/></svg>`;
  }

  root.Creatures = Creatures; root.Butter = { start: startButterflies, stopAll }; root.flowerSVG = flowerSVG;
})(window);
