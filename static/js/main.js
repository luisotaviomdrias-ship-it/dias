(() => {
  const cv = document.getElementById('scene'), cx = cv.getContext('2d');
  const msg = document.getElementById('message');
  const btnR = document.getElementById('restart'), btnS = document.getElementById('sound');
  const ROWS = 27, TIER = 9;
  const GREENS = ['#2dff7a', '#18d65f', '#7dffb0', '#0fa84a'];
  const LIGHTS = ['#ff3b3b', '#ffd54a', '#3ba7ff', '#ffb000', '#ff6bd6'];
  const SYM = '01{}[]<>/\\;=+*#$%&()|~^'.split('');
  const GIFTS = [
    { x: -8.5, w: 4, h: 3, c: '#e63946', r: '#ffd54a' }, { x: -4, w: 3, h: 2, c: '#3ba7ff', r: '#fff' },
    { x: 1.5, w: 3.5, h: 2.5, c: '#ffd54a', r: '#e63946' }, { x: 6, w: 3.5, h: 2, c: '#b86bff', r: '#2dff7a' }
  ];
  let W, H, dpr, cs, cw, oy, start, tree, garland, stars, snow, sparks = [], shoots = [], last = 0;
  const pointer = { x: -999, y: -999 };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rowW = i => 3 + (i % TIER) * 2 + Math.floor(i / TIER) * 4;
  const backOut = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const top = H * 0.15, reserve = Math.min(240, H * 0.32);
    cs = Math.min(W * 0.92 / (27 * 0.6), (H - top - reserve) / (ROWS + 6));
    cw = cs * 0.6;
    oy = top + cs * 2.6;
    tree = [];
    for (let i = 0; i < ROWS; i++) {
      const w = rowW(i);
      for (let j = 0; j < w; j++) {
        const light = Math.random() < 0.14 && j > 0 && j < w - 1;
        tree.push({ gx: -w / 2 + j + 0.5, gy: i, ch: pick(SYM), col: pick(GREENS), light, lc: pick(LIGHTS), ph: rnd(0, 6.3) });
      }
    }
    garland = [];
    for (let t = 0; t < 3; t++) {
      const end = t * TIER + TIER - 1, N = 28;
      for (let k = 0; k < N; k++) {
        const s = k / (N - 1), gy = end - 4 + Math.sin(Math.PI * s) * 2.6;
        garland.push({ gx: (2 * s - 1) * rowW(Math.floor(gy)) / 2 * 0.82, gy, t, s, ph: rnd(0, 6.3) });
      }
    }
    stars = Array.from({ length: Math.round(Math.min(220, W * H / 4500)) }, () => ({
      x: Math.random(), y: Math.random() * 0.95, r: rnd(0.4, 1.5), ph: rnd(0, 6.3), sp: rnd(0.6, 2.2), d: rnd(0, 3)
    }));
    snow = Array.from({ length: Math.round(Math.min(160, W / 4)) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: rnd(0.6, 2.6), v: rnd(18, 70), ph: rnd(0, 6.3), a: rnd(0.4, 0.95)
    }));
  }

  const px = gx => W / 2 + gx * cw, py = gy => oy + gy * cs;

  function drawStar(x, y, R, rot) {
    cx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R;
      cx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    cx.closePath(); cx.fill();
  }

  function frame(now) {
    const T = (now - start) / 1000, dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    cx.clearRect(0, 0, W, H);
    const fadeSky = clamp(T / 2);
    for (const s of stars) {
      const sx = s.x * W, sy = s.y * H, a = clamp((T - s.d * 0.5) / 1.5) * fadeSky;
      const near = clamp(1 - Math.hypot(sx - pointer.x, sy - pointer.y) / 90);
      const tw = 0.45 + 0.55 * Math.sin(T * s.sp + s.ph);
      cx.globalAlpha = a * clamp(0.3 + tw * 0.7 + near);
      cx.fillStyle = '#fff'; cx.shadowColor = '#bcd6ff'; cx.shadowBlur = near > 0.05 ? 14 : 0;
      cx.beginPath(); cx.arc(sx, sy, s.r * (1 + near * 2.2), 0, 6.283); cx.fill();
    }
    cx.shadowBlur = 0;
    if (Math.random() < 0.004 && T > 3) shoots.push({ x: rnd(0, W), y: rnd(0, H * 0.4), vx: rnd(300, 500), vy: rnd(120, 220), life: 1 });
    for (let i = shoots.length - 1; i >= 0; i--) {
      const m = shoots[i]; m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt * 1.1;
      if (m.life <= 0) { shoots.splice(i, 1); continue; }
      const g = cx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.15, m.y - m.vy * 0.15);
      g.addColorStop(0, `rgba(255,255,255,${m.life})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 1.6;
      cx.beginPath(); cx.moveTo(m.x, m.y); cx.lineTo(m.x - m.vx * 0.15, m.y - m.vy * 0.15); cx.stroke();
    }
    const grow = clamp((T - 4.5) / (ROWS * 0.13));
    if (grow > 0) {
      const gc = py(ROWS * 0.5), g = cx.createRadialGradient(W / 2, gc, 0, W / 2, gc, cs * 19);
      g.addColorStop(0, 'rgba(40,255,120,0.16)'); g.addColorStop(1, 'rgba(40,255,120,0)');
      cx.globalAlpha = grow; cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }
    const sy = oy - cs * 1.3;
    const pre = clamp((T - 1.5) / 1.5), big = backOut(clamp((T - 3) / 1.5));
    if (pre > 0) {
      const R = cs * 1.5 * (0.35 + 0.65 * big) * (1 + 0.06 * Math.sin(T * 3));
      const g = cx.createRadialGradient(W / 2, sy, 0, W / 2, sy, R * 4);
      g.addColorStop(0, 'rgba(255,230,140,0.55)'); g.addColorStop(1, 'rgba(255,200,60,0)');
      cx.globalAlpha = pre; cx.fillStyle = g; cx.fillRect(W / 2 - R * 4, sy - R * 4, R * 8, R * 8);
      cx.fillStyle = '#ffe27a'; cx.shadowColor = '#ffc933'; cx.shadowBlur = 24;
      if (T < 3) { cx.beginPath(); cx.arc(W / 2, sy, 2.5 + pre * 2, 0, 6.283); cx.fill(); }
      else { drawStar(W / 2, sy, R, Math.sin(T * 1.2) * 0.08); }
      cx.shadowBlur = 0;
    }
    cx.font = `bold ${cs * 0.95}px "Courier New",monospace`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (let k = 0; k < 2; k++) pick(tree).ch = pick(SYM);
    for (const c of tree) {
      const a = clamp((T - (4.5 + c.gy * 0.13)) / 0.5);
      if (a <= 0) continue;
      const on = c.light && T > 9 + c.gy * 0.06;
      if (on) {
        const p = 0.55 + 0.45 * Math.sin(T * 2.4 + c.ph);
        cx.globalAlpha = a * (0.6 + 0.4 * p); cx.fillStyle = c.lc; cx.shadowColor = c.lc; cx.shadowBlur = 12;
      } else { cx.globalAlpha = a * 0.9; cx.fillStyle = c.col; cx.shadowBlur = 0; }
      cx.fillText(c.ch, px(c.gx), py(c.gy));
    }
    cx.shadowBlur = 0;
    const ta = clamp((T - 8) / 1);
    if (ta > 0) { cx.globalAlpha = ta; cx.fillStyle = '#8a5a2b'; for (let r = 0; r < 2; r++) cx.fillText('||', W / 2, py(ROWS + r)); }
    for (const g of garland) {
      const a = clamp((T - (9.2 + g.t * 0.7 + g.s * 0.9)) / 0.4);
      if (a <= 0) continue;
      cx.globalAlpha = a * (0.65 + 0.35 * Math.sin(T * 3 + g.ph)); cx.fillStyle = '#ffd86b';
      cx.shadowColor = '#ffb400'; cx.shadowBlur = 10;
      cx.beginPath(); cx.arc(px(g.gx), py(g.gy), cs * 0.17, 0, 6.283); cx.fill();
    }
    cx.shadowBlur = 0;
    GIFTS.forEach((g, k) => {
      const p = clamp((T - (10.5 + k * 0.4)) / 0.7); if (p <= 0) return;
      const s = backOut(p), w = g.w * cw * 1.2 * s, h = g.h * cs * 0.8 * s;
      const x = px(g.x + g.w / 2) - w / 2, y = py(ROWS + 2.1) - h;
      cx.globalAlpha = p; cx.fillStyle = g.c; cx.shadowColor = g.c; cx.shadowBlur = 8; cx.fillRect(x, y, w, h);
      cx.shadowBlur = 0; cx.fillStyle = g.r; cx.fillRect(x + w / 2 - w * 0.07, y, w * 0.14, h); cx.fillRect(x, y + h / 2 - h * 0.07, w, h * 0.14);
      cx.beginPath(); cx.arc(x + w / 2 - w * 0.12, y - h * 0.08, w * 0.12, 0, 6.283); cx.arc(x + w / 2 + w * 0.12, y - h * 0.08, w * 0.12, 0, 6.283); cx.fill();
    });
    cx.fillStyle = '#fff'; cx.shadowBlur = 0;
    for (const f of snow) {
      f.y += f.v * dt; f.x += Math.sin(T * 0.8 + f.ph) * 12 * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      cx.globalAlpha = f.a * clamp(T / 2); cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; s.life -= dt * 0.9;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      cx.globalAlpha = s.life; cx.fillStyle = s.c; cx.shadowColor = s.c; cx.shadowBlur = 10;
      cx.beginPath(); cx.arc(s.x, s.y, s.r * s.life + 0.5, 0, 6.283); cx.fill();
    }
    cx.shadowBlur = 0; cx.globalAlpha = 1;
    if (T > 12.5) msg.classList.add('show');
    requestAnimationFrame(frame);
  }

  function burst(x, y) {
    for (let i = 0; i < 28; i++) {
      const a = rnd(0, 6.283), v = rnd(30, 190);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.5, 3.5), life: rnd(0.6, 1), c: pick(['#ffd86b', '#fff', ...LIGHTS]) });
    }
  }

  let actx = null, timer = null, soundOn = false;
  const E = 329.63, G = 392, C = 261.63, D = 293.66, F = 349.23;
  const MEL = [[E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],[F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2]];
  function playLoop() {
    if (!actx) return;
    const beat = 0.34; let t = actx.currentTime + 0.1;
    for (const [f, b] of MEL) {
      for (const [mul, vol, type] of [[1, 0.07, 'triangle'], [2, 0.025, 'sine']]) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f * mul;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + b * beat * 0.95);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + b * beat);
      }
      t += b * beat;
    }
    timer = setTimeout(playLoop, (t - actx.currentTime + 2.5) * 1000);
  }
  function setSound(on) {
    soundOn = on;
    btnS.textContent = on ? '♪ Som: ligado' : '♪ Som: desligado';
    btnS.setAttribute('aria-pressed', on);
    clearTimeout(timer);
    if (on) { actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); playLoop(); }
    else if (actx) { actx.close(); actx = null; }
  }

  btnS.addEventListener('click', e => { e.stopPropagation(); setSound(!soundOn); });
  btnR.addEventListener('click', e => { e.stopPropagation(); msg.classList.remove('show'); start = performance.now(); sparks = []; });
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; });
  addEventListener('pointerdown', e => { if (e.target.closest('button')) return; burst(e.clientX, e.clientY); });
  addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });
  let rt; const relayout = () => { clearTimeout(rt); rt = setTimeout(layout, 150); };
  addEventListener('resize', relayout);
  addEventListener('orientationchange', relayout);
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer.x = pointer.y = -999; });
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  layout();
  start = performance.now();
  requestAnimationFrame(frame);
})();
