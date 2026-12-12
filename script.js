/* ==========================================================================
   Saloni's Garden — script.js
   Vanilla JS, no dependencies.
   Sections: helpers · lily art · garden · sky canvas · petal canvas ·
             interactions · wish · init
   ========================================================================== */
(() => {
  'use strict';

  /* ---- Easy edits ---- */
  const CONFIG = {
    name: 'Saloni'
  };

  /* ---------------------------------------------------------------------- *
   * Helpers
   * ---------------------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];

  const root = document.documentElement;
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerMQ = matchMedia('(hover: hover) and (pointer: fine)');
  const narrowMQ = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)');
  let reduce = reduceMQ.matches;

  // small seeded random so every lily is unique but stable between loads
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = n => (Math.round(n * 100) / 100).toString();

  /* ---------------------------------------------------------------------- *
   * Lily illustration (SVG markup generator)
   * Front-facing bloom: 3 outer sepals + 3 wider inner petals, speckles,
   * a glowing throat, six anthers and a pistil.
   * ---------------------------------------------------------------------- */
  const PALETTE = {
    white: { front: 'url(#gWhite)', back: 'url(#gWhiteBack)', vein: 'rgba(150,165,95,.42)', edge: 'rgba(255,255,255,.35)', halo: 'url(#haloWhite)', speck: null, stripe: '#c9d98c', stripeOp: .38 },
    pink:  { front: 'url(#gPink)',  back: 'url(#gPinkBack)',  vein: 'rgba(176,48,100,.38)', edge: 'rgba(255,230,240,.35)', halo: 'url(#haloPink)',  speck: '#a02a5c', stripe: '#c64a82', stripeOp: .3 },
    blush: { front: 'url(#gBlush)', back: 'url(#gBlushBack)', vein: 'rgba(190,110,130,.34)', edge: 'rgba(255,240,244,.4)',  halo: 'url(#haloBlush)', speck: '#c4637f', stripe: '#e08aa4', stripeOp: .26 }
  };
  const SEPAL = 'M100 105 C 80 93 66 64 76 37 C 82 22 92 12 101 3 C 110 13 119 24 125 38 C 134 64 120 93 100 105Z';
  const PETAL = 'M100 105 C 76 95 58 63 70 34 C 77 20 90 11 100 2 C 111 11 124 20 131 34 C 143 63 124 95 100 105Z';

  function petalMarkup(d, angle, scale, fill, P, i, wide, r) {
    // Outer <g> positions the petal (rotation + size); inner <g class="lp"> animates it,
    // so its transform-origin (bottom centre of its own box) is always the petal's base.
    let g = `<g transform="rotate(${f(angle)} 100 100) translate(100 105) scale(${f(scale)}) translate(-100 -105)"><g class="lp" style="--i:${i}">`;
    g += `<path d="${d}" fill="${fill}" stroke="${P.edge}" stroke-width=".7"/>`;
    // soft stripe down the middle
    g += `<path d="M100 104 C 99 82 100 56 100 ${wide ? 30 : 36}" fill="none" stroke="${P.stripe}" stroke-width="${wide ? 6 : 4.5}" stroke-linecap="round" opacity="${P.stripeOp}"/>`;
    // veins
    g += `<path d="M100 100 C 99 70 100 40 100 12" fill="none" stroke="${P.vein}" stroke-width="1.1"/>`;
    g += `<path d="M100 98 C 92 76 86 56 84 36 M100 98 C 108 76 114 56 116 36" fill="none" stroke="${P.vein}" stroke-width=".7" opacity=".6"/>`;
    // speckles
    if (P.speck && wide) {
      const n = P.speck === '#a02a5c' ? 16 : 8;
      for (let k = 0; k < n; k++) {
        const y = 50 + r() * 48;
        const x = 100 + (r() - .5) * (8 + (98 - y) * .55);
        g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.7 + r() * 1.1)}" fill="${P.speck}" opacity="${f(.55 + r() * .35)}"/>`;
      }
    }
    return g + '</g></g>';
  }

  function lilyMarkup(type, seed, delay) {
    const P = PALETTE[type] || PALETTE.white;
    const r = rng(seed);
    const spin = r() * 60;
    let s = `<g class="lily" style="--d:${f(delay)}s">`;
    s += `<circle class="halo" cx="100" cy="100" r="140" fill="${P.halo}"/>`;

    let i = 0;
    for (let k = 0; k < 3; k++) {
      s += petalMarkup(SEPAL, spin + k * 120 + (r() * 8 - 4), .96 + r() * .08, P.back, P, i++, false, r);
    }
    for (let k = 0; k < 3; k++) {
      s += petalMarkup(PETAL, spin + 60 + k * 120 + (r() * 8 - 4), .97 + r() * .07, P.front, P, i++, true, r);
    }

    s += '<circle class="lthroat" cx="100" cy="100" r="21" fill="url(#gThroat)"/>';

    // stamens + pistil
    s += '<g class="lstam">';
    const base = r() * 20;
    for (let k = 0; k < 6; k++) {
      const a = ((base + k * 60 + (r() * 10 - 5)) * Math.PI) / 180 - Math.PI / 2;
      const len = 30 + r() * 13;
      const x = 100 + Math.cos(a) * len, y = 100 + Math.sin(a) * len;
      const cx = 100 + Math.cos(a + .32) * len * .5, cy = 100 + Math.sin(a + .32) * len * .5;
      const deg = (a * 180) / Math.PI;
      s += `<path d="M100 100 Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}" fill="none" stroke="#eef3c8" stroke-width="1.6" stroke-linecap="round"/>`;
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.1" ry="8" transform="rotate(${f(deg - 90)} ${f(x)} ${f(y)})" fill="url(#gAnther)"/>`;
    }
    const pa = ((base + 28) * Math.PI) / 180 - Math.PI / 2;
    const px = 100 + Math.cos(pa) * 47, py = 100 + Math.sin(pa) * 47;
    s += `<path d="M100 100 L${f(px)} ${f(py)}" stroke="#dfe8a8" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<circle cx="${f(px)}" cy="${f(py)}" r="3.6" fill="#d9e48c" stroke="#a9b860" stroke-width=".6"/>`;
    s += '</g>';

    return s + '</g>';
  }

  function budMarkup(type, delay) {
    const grad = type === 'pink' ? 'url(#gBudPink)' : 'url(#gBudWhite)';
    return `<g class="bud" style="--d:${f(delay)}s">` +
      `<path d="M0 0 C -15 -18 -15 -60 0 -92 C 15 -60 15 -18 0 0Z" fill="${grad}" stroke="rgba(255,255,255,.3)" stroke-width=".7"/>` +
      '<path d="M0 -2 C -4 -30 -3 -62 0 -90" fill="none" stroke="rgba(120,140,90,.4)" stroke-width="1"/>' +
      '<path d="M0 -2 C 7 -26 9 -56 0 -90" fill="none" stroke="rgba(120,140,90,.3)" stroke-width="1"/></g>';
  }

  /* ---------------------------------------------------------------------- *
   * Garden scene (hero)
   * Two compositions: wide (landscape) and narrow (phones / portrait).
   * Coordinates live in each viewBox; blooms are placed by hand so the
   * centre stays clear of the title.
   * ---------------------------------------------------------------------- */
  const GARDENS = {
    wide: {
      w: 1600, h: 640,
      plants: [
        { x0: -60,  bx: -90,  by: 300, t: 'pink',  s: .95, tilt: .84, rot: -10, n: 3, d: 1.1, z: 0 },
        { x0: 110,  bx: 70,   by: 175, t: 'white', s: 1.2,  tilt: .85, rot: -12, n: 4, d: .5,  z: 1 },
        { x0: 250,  bx: 300,  by: 270, t: 'pink',  s: 1.05, tilt: .84, rot: 8,   n: 3, d: .8,  z: 1 },
        { x0: 395,  bx: 365,  by: 440, bud: 1, t: 'white', d: 1.3, z: 2 },
        { x0: 520,  bx: 525,  by: 355, t: 'white', s: 1.0,  tilt: .86, rot: 4,   n: 3, d: .2,  z: 2 },
        { x0: 690,  bx: 705,  by: 480, bud: 1, t: 'pink',  d: 1.5, z: 2 },
        { x0: 800,  bx: 810,  by: 325, t: 'white', s: 1.15, tilt: .86, rot: 0,   n: 4, d: 0,   z: 3 },
        { x0: 930,  bx: 925,  by: 460, bud: 1, t: 'white', d: 1.4, z: 2 },
        { x0: 1075, bx: 1095, by: 350, t: 'pink',  s: 1.0,  tilt: .85, rot: -6,  n: 3, d: .6,  z: 2 },
        { x0: 1235, bx: 1205, by: 430, bud: 1, t: 'pink',  d: 1.2, z: 2 },
        { x0: 1345, bx: 1385, by: 235, t: 'white', s: 1.1,  tilt: .85, rot: 10,  n: 4, d: .9,  z: 1 },
        { x0: 1490, bx: 1525, by: 175, t: 'pink',  s: 1.2,  tilt: .84, rot: 14,  n: 4, d: .4,  z: 1 },
        { x0: 1660, bx: 1690, by: 310, t: 'white', s: .95,  tilt: .84, rot: 10,  n: 3, d: 1.0, z: 0 }
      ]
    },
    narrow: {
      w: 600, h: 700,
      plants: [
        { x0: -10, bx: -25, by: 370, t: 'pink',  s: .9,  tilt: .82, rot: -12, n: 3, d: .9, z: 0 },
        { x0: 615, bx: 630, by: 350, t: 'white', s: .9,  tilt: .82, rot: 12,  n: 3, d: .8, z: 0 },
        { x0: 140, bx: 112, by: 255, t: 'white', s: 1.1, tilt: .85, rot: -6,  n: 4, d: .4, z: 1 },
        { x0: 462, bx: 488, by: 245, t: 'pink',  s: 1.1, tilt: .85, rot: 8,   n: 4, d: .5, z: 1 },
        { x0: 225, bx: 240, by: 445, bud: 1, t: 'pink',  d: 1.2, z: 1 },
        { x0: 385, bx: 368, by: 455, bud: 1, t: 'white', d: 1.3, z: 1 },
        { x0: 300, bx: 302, by: 335, t: 'white', s: 1.15, tilt: .86, rot: 0, n: 3, d: 0, z: 2 }
      ]
    }
  };

  function grassMarkup(cfg, count, seed, front) {
    const r = rng(seed);
    let s = '';
    for (let i = 0; i < count; i++) {
      const x = -140 + r() * (cfg.w + 280);
      const h = front ? 28 + r() * 70 : 60 + r() * 110;
      const dx = (r() - .5) * 46;
      s += `<path class="blade${front ? ' blade--front' : ''}" style="--d:${f(.3 + r() * 1.7)}s" d="M${f(x)} ${cfg.h + 10} Q${f(x + dx * .3)} ${f(cfg.h - h * .5)} ${f(x + dx)} ${f(cfg.h - h)}"/>`;
    }
    return s;
  }

  function plantMarkup(p, cfg, idx) {
    const r = rng(1000 + idx * 17);
    const x0 = p.x0, y0 = cfg.h + 12;
    const lean = p.lean || 0;
    const cx = x0 + (p.bx - x0) * .1 + lean;
    const cy = p.by + (y0 - p.by) * .55;
    const pt = t => { const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * p.bx, u * u * y0 + 2 * u * t * cy + t * t * p.by]; };
    const tan = t => Math.atan2(2 * (1 - t) * (cy - y0) + 2 * t * (p.by - cy), 2 * (1 - t) * (cx - x0) + 2 * t * (p.bx - cx)) * 180 / Math.PI;

    let g = `<g class="plant" style="transform-origin:${x0}px ${y0}px;--sd:${f(5 + (idx % 5) * .9)}s;--sdl:${f(-idx * 1.3)}s">`;
    g += `<path class="stem" pathLength="1" style="--d:${f(p.d)}s;stroke-width:${p.bud ? 4 : 5.5}" d="M${x0} ${y0} Q${f(cx)} ${f(cy)} ${p.bx} ${p.by}"/>`;

    // leaves
    const n = p.bud ? 2 : p.n || 3;
    for (let i = 0; i < n; i++) {
      const t = .13 + i * (.5 / n) + r() * .05;
      const [lx, ly] = pt(t);
      const side = i % 2 ? 1 : -1;
      const L = (p.bud ? 62 : 74 + (1 - t) * 64 + r() * 22) * (p.s ? clamp(p.s, .85, 1.15) : 1);
      const w = L * .085;
      const dir = tan(t) + side * (40 + r() * 22);
      const leafD = `M0 0 C ${f(L * .25)} ${f(-w)} ${f(L * .7)} ${f(-w * .9)} ${f(L)} ${f(L * .16)} C ${f(L * .72)} ${f(w * .5 + L * .08)} ${f(L * .3)} ${f(w * .9)} 0 0Z`;
      const rib = `M0 0 Q ${f(L * .55)} ${f(-w * .1)} ${f(L * .96)} ${f(L * .15)}`;
      const ld = p.d + .5 + t * 2.2;
      g += `<g transform="translate(${f(lx)} ${f(ly)}) rotate(${f(dir)})${side < 0 ? ' scale(1 -1)' : ''}">` +
        `<g class="leaf-sway" style="--ld:${f(-r() * 4)}s"><g class="leaf" style="--d:${f(ld)}s">` +
        `<path d="${leafD}" fill="url(#gLeaf)"/><path d="${rib}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1"/>` +
        '</g></g></g>';
    }

    // bloom or bud
    if (p.bud) {
      g += `<g transform="translate(${p.bx} ${p.by}) rotate(${f(tan(1) + 90)})">${budMarkup(p.t, p.d + 2)}</g>`;
    } else {
      g += `<g transform="translate(${p.bx} ${p.by}) rotate(${p.rot || 0}) scale(${f(p.s)} ${f(p.s * (p.tilt || 1))})">` +
        `<g transform="translate(-100 -100)">${lilyMarkup(p.t, 40 + idx * 7, p.d + 2.1)}</g></g>`;
    }
    return g + '</g>';
  }

  function buildGarden(svg) {
    const cfg = narrowMQ.matches ? GARDENS.narrow : GARDENS.wide;
    svg.setAttribute('viewBox', `0 0 ${cfg.w} ${cfg.h}`);
    const sorted = cfg.plants.map((p, i) => [p, i]).sort((a, b) => a[0].z - b[0].z);
    let html = '<g>' + grassMarkup(cfg, narrowMQ.matches ? 26 : 56, 7, false) + '</g>';
    sorted.forEach(([p, i]) => { html += plantMarkup(p, cfg, i); });
    html += '<g>' + grassMarkup(cfg, narrowMQ.matches ? 14 : 30, 99, true) + '</g>';
    svg.innerHTML = html;
  }

  /* Mini lilies used in the cards, the wish reveal and the footer */
  function buildMiniLilies() {
    $$('svg[data-lily]').forEach(svg => {
      svg.innerHTML = lilyMarkup(svg.dataset.lily, +svg.dataset.seed || 1, 0);
    });
    const wl = $('#wishLily');
    if (wl) wl.innerHTML = lilyMarkup('pink', 77, 0);
  }

  /* ---------------------------------------------------------------------- *
   * Text splitting for the headline
   * ---------------------------------------------------------------------- */
  function splitText(el) {
    const words = el.textContent.split(' ');
    el.textContent = '';
    let i = 0;
    words.forEach((word, wi) => {
      const w = document.createElement('span');
      w.className = 'w';
      for (const chr of word) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', i++);
        s.textContent = chr;
        w.appendChild(s);
      }
      el.appendChild(w);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }

  /* ---------------------------------------------------------------------- *
   * Shared viewport + pointer state
   * ---------------------------------------------------------------------- */
  let W = innerWidth, H = innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);
  let tx = 0, ty = 0, px = 0, py = 0; // pointer target / smoothed (-1..1)
  const hero = $('#top');

  function sizeCanvas(cv, ctx) {
    const r = cv.getBoundingClientRect();
    W = Math.round(r.width) || innerWidth;
    H = Math.round(r.height) || innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function glowSprite(rgb) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, `rgba(${rgb},1)`);
    grd.addColorStop(.25, `rgba(${rgb},.55)`);
    grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  /* ---------------------------------------------------------------------- *
   * Sky: twinkling stars, drifting golden motes, shooting stars
   * ---------------------------------------------------------------------- */
  const Sky = (() => {
    const cv = $('#sky');
    const ctx = cv.getContext('2d');
    const gold = glowSprite('255,222,160');
    let stars = [], motes = [], shooters = [];
    let nextShoot = rand(4, 8);

    function init() {
      sizeCanvas(cv, ctx);
      const n = Math.round(clamp((W * H) / 6500, 80, 230));
      stars = Array.from({ length: n }, () => {
        const warm = Math.random();
        return {
          x: Math.random(), y: Math.random() * .94,
          r: .35 + Math.pow(Math.random(), 3) * 1.4,
          a: .35 + Math.random() * .6,
          tw: .6 + Math.random() * 1.8, ph: Math.random() * 6.283,
          l: .2 + Math.random() * .8,
          fill: warm < .2 ? 'rgb(255,226,200)' : warm < .6 ? 'rgb(255,255,255)' : 'rgb(205,222,255)',
          big: Math.random() < .05
        };
      });
      const m = W < 700 ? 14 : 26;
      motes = Array.from({ length: m }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        s: rand(10, 26), v: rand(6, 18), a: rand(.25, .7),
        ph: Math.random() * 6.283, sw: rand(8, 22), sf: rand(.2, .6)
      }));
    }

    function shoot(count = 1) {
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const ang = rand(.3, .6);
          const sp = rand(700, 1000);
          shooters.push({ x: rand(W * .1, W * 1.0), y: rand(0, H * .35), vx: -Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: rand(.8, 1.3), len: rand(110, 190) });
        }, i * 260);
      }
    }

    function draw(t, dt) {
      ctx.clearRect(0, 0, W, H);
      const ox = px * 14, oy = py * 10;

      for (const s of stars) {
        const tw = reduce ? 1 : .65 + .35 * Math.sin(t * s.tw + s.ph);
        const x = s.x * W + ox * s.l, y = s.y * H + oy * s.l;
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = s.fill;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, 6.283);
        ctx.fill();
        if (s.big) {
          ctx.globalAlpha = s.a * tw * .55;
          ctx.strokeStyle = s.fill;
          ctx.lineWidth = .6;
          const k = s.r * 6;
          ctx.beginPath();
          ctx.moveTo(x - k, y); ctx.lineTo(x + k, y);
          ctx.moveTo(x, y - k); ctx.lineTo(x, y + k);
          ctx.stroke();
        }
      }

      if (!reduce) {
        ctx.globalCompositeOperation = 'lighter';
        for (const m of motes) {
          m.y -= m.v * dt;
          m.x += Math.sin(t * m.sf + m.ph) * m.sw * dt;
          if (m.y < -30) { m.y = H + 30; m.x = Math.random() * W; }
          ctx.globalAlpha = m.a * (.5 + .5 * Math.sin(t * 1.3 + m.ph));
          ctx.drawImage(gold, m.x - m.s / 2, m.y - m.s / 2, m.s, m.s);
        }
        ctx.globalCompositeOperation = 'source-over';

        nextShoot -= dt;
        if (nextShoot <= 0) { shoot(1); nextShoot = rand(7, 14); }
        for (let i = shooters.length - 1; i >= 0; i--) {
          const s = shooters[i];
          s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
          const k = s.life / s.max;
          if (k >= 1) { shooters.splice(i, 1); continue; }
          const a = Math.sin(k * Math.PI);
          const mag = Math.hypot(s.vx, s.vy);
          const tx2 = s.x - (s.vx / mag) * s.len, ty2 = s.y - (s.vy / mag) * s.len;
          const grd = ctx.createLinearGradient(s.x, s.y, tx2, ty2);
          grd.addColorStop(0, `rgba(255,248,230,${a})`);
          grd.addColorStop(1, 'rgba(255,248,230,0)');
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grd; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx2, ty2); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    return { init, draw, shoot };
  })();

  /* ---------------------------------------------------------------------- *
   * FX: falling petals, bursts, sparkles, rings (canvas above the page)
   * ---------------------------------------------------------------------- */
  const FX = (() => {
    const cv = $('#fx');
    const ctx = cv.getContext('2d');
    const goldGlow = glowSprite('255,222,160');
    const pinkGlow = glowSprite('255,170,200');
    const spriteCols = [
      ['#fff7f0', '#f3d9d0'], ['#ffe3ec', '#f4a9c4'], ['#fbc6d8', '#e57aa6'],
      ['#fffdf6', '#efe6d2'], ['#f9d6e2', '#e48fb0']
    ];
    const sprites = spriteCols.map(([c1, c2]) => {
      const w = 64, h = 96;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, h, 0, 0);
      grd.addColorStop(0, c2); grd.addColorStop(1, c1);
      g.beginPath();
      g.moveTo(w / 2, h - 4);
      g.bezierCurveTo(w * .02, h * .72, w * .0, h * .22, w / 2, 4);
      g.bezierCurveTo(w * 1.0, h * .22, w * .98, h * .72, w / 2, h - 4);
      g.closePath();
      g.fillStyle = grd; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(w / 2, h - 12); g.lineTo(w / 2, 16); g.stroke();
      return c;
    });

    const parts = [];
    const rings = [];
    let rainUntil = 0, rainAcc = 0, ambient = 0, clock = 0, dirty = false;
    const MAX = 560;

    const isSmall = () => W < 700;

    function petal(o) {
      parts.push(Object.assign({
        k: 0, x: 0, y: 0, vx: 0, vy: 0, rot: rand(0, 6.283), vr: rand(-3, 3),
        s: rand(14, 26), spr: pick(sprites), flip: rand(0, 6.283), fs: rand(2, 5),
        life: 5, max: 5, g: 140, drag: .965, swA: rand(10, 40), swF: rand(.8, 2), ph: rand(0, 6.283),
        t: 0, amb: false, a: 1
      }, o));
    }
    function spark(o) {
      parts.push(Object.assign({
        k: 1, x: 0, y: 0, vx: 0, vy: 0, s: rand(10, 24), life: 1, max: 1, g: 40, drag: .95,
        spr: Math.random() < .7 ? goldGlow : pinkGlow, t: 0, amb: false, a: 1, rot: 0, vr: 0
      }, o));
    }
    function trim() {
      if (parts.length > MAX) {
        for (let i = 0; i < parts.length && parts.length > MAX; i++) {
          if (!parts[i].amb) { parts.splice(i, 1); i--; }
        }
      }
    }

    function resize() { sizeCanvas(cv, ctx); }

    function setAmbient(n) {
      ambient = reduce ? 0 : n;
      // top up to the target number of ambient petals
      let have = parts.filter(p => p.amb).length;
      while (have < ambient) {
        petal({
          amb: true, x: rand(0, W), y: rand(-H * .3, -20), vy: rand(22, 48), vx: rand(-8, 8),
          s: rand(11, 20), a: rand(.55, .9), vr: rand(-1.2, 1.2), fs: rand(1, 2.5), swA: rand(14, 34)
        });
        have++;
      }
    }

    function burst(x, y, o = {}) {
      if (reduce) return;
      const power = o.power || 1;
      const np = Math.round((o.petals || 20) * (isSmall() ? .75 : 1));
      const ns = Math.round((o.sparks || 24) * (isSmall() ? .7 : 1));
      for (let i = 0; i < np; i++) {
        const a = rand(0, 6.283), v = rand(260, 1000) * power;
        petal({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * power,
          s: rand(16, 32) * (power > .6 ? 1 : .7), life: rand(3.6, 6.2), max: 6.2,
          vr: rand(-5, 5), g: 150, drag: .962
        });
      }
      for (let i = 0; i < ns; i++) {
        const a = rand(0, 6.283), v = rand(140, 760) * power;
        spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, s: rand(10, 28), life: rand(.7, 1.7), max: 1.7, g: 70 });
      }
      trim();
      dirty = true;
    }

    function sparkle(x, y) {
      if (reduce) return;
      spark({ x: x + rand(-6, 6), y: y + rand(-6, 6), vx: rand(-20, 20), vy: rand(-30, 6), s: rand(8, 16), life: rand(.5, .95), max: .95, g: 24, drag: .97 });
      dirty = true;
    }

    function ring(x, y) {
      if (reduce) return;
      rings.push({ x, y, r: 10, a: .9 });
      rings.push({ x, y, r: 4, a: .6, v: 1.45 });
      dirty = true;
    }

    function rain(seconds) {
      if (reduce) return;
      rainUntil = clock + seconds;
    }

    function step(dt) {
      clock += dt;

      if (clock < rainUntil) {
        rainAcc += dt * (isSmall() ? 9 : 16);
        while (rainAcc >= 1) {
          rainAcc -= 1;
          petal({
            x: rand(0, W), y: -30, vx: rand(-30, 30), vy: rand(60, 140),
            s: rand(13, 24), life: 9, max: 9, g: 30, drag: .99, a: .95
          });
        }
        trim();
      }

      if (!parts.length && !rings.length) {
        if (dirty) { ctx.clearRect(0, 0, W, H); dirty = false; }
        return;
      }
      dirty = true;
      ctx.clearRect(0, 0, W, H);

      // rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.r += (r.v || 1) * 640 * dt;
        r.a -= dt * 1.15;
        if (r.a <= 0) { rings.splice(i, 1); continue; }
        ctx.globalAlpha = r.a;
        ctx.strokeStyle = 'rgba(243,226,184,1)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283); ctx.stroke();
      }

      // particles
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.t += dt;

        if (p.amb) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(p.t * p.swF + p.ph) * p.swA) * dt;
          if (p.y > H + 40 || p.x < -60 || p.x > W + 60) {
            if (ambient === 0) { parts.splice(i, 1); continue; }
            p.y = -30; p.x = rand(0, W);
          }
        } else {
          const d = Math.pow(p.drag, dt * 60);
          p.vx *= d; p.vy = p.vy * d + p.g * dt;
          p.x += p.vx * dt + (p.k === 0 ? Math.sin(p.t * p.swF + p.ph) * p.swA * .5 * dt : 0);
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }
          p.a = Math.min(1, p.life / (p.max * (p.k ? .6 : .28)));
          if (p.k === 0) p.a = Math.min(p.a, 1) * .95;
        }

        if (p.k === 0) {
          p.rot += p.vr * dt;
          p.flip += p.fs * dt;
          const fy = .25 + .75 * Math.abs(Math.cos(p.flip));
          ctx.globalAlpha = p.a;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, fy);
          ctx.drawImage(p.spr, -p.s * .33, -p.s * .5, p.s * .66, p.s);
          ctx.restore();
        } else {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.a;
          const s = p.s * (.5 + .5 * p.a);
          ctx.drawImage(p.spr, p.x - s / 2, p.y - s / 2, s, s);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      ctx.globalAlpha = 1;
    }

    function clear() { parts.length = 0; rings.length = 0; ctx.clearRect(0, 0, W, H); }

    return { resize, setAmbient, burst, sparkle, ring, rain, step, clear };
  })();

  /* ---------------------------------------------------------------------- *
   * Main loop
   * ---------------------------------------------------------------------- */
  let raf = 0, last = 0, running = false;

  function frame(ts) {
    const dt = Math.min((ts - last) / 1000 || 0, .05);
    last = ts;

    // smooth pointer for parallax
    if (!reduce) {
      px += (tx - px) * .06;
      py += (ty - py) * .06;
      if (Math.abs(px - parseFloat(hero.style.getPropertyValue('--px') || 0)) > .001 ||
          Math.abs(py - parseFloat(hero.style.getPropertyValue('--py') || 0)) > .001) {
        hero.style.setProperty('--px', px.toFixed(3));
        hero.style.setProperty('--py', py.toFixed(3));
      }
    }

    Sky.draw(ts / 1000, dt);
    FX.step(dt);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running || reduce) return;
    running = true; last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function applyMotionPreference() {
    reduce = reduceMQ.matches;
    if (reduce) {
      stop();
      FX.clear();
      FX.setAmbient(0);
      hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0);
      Sky.draw(0, 0); // one static frame
    } else {
      FX.setAmbient(W < 700 ? 9 : 16);
      if (!document.hidden) start();
    }
  }

  /* ---------------------------------------------------------------------- *
   * Intro (also used by "Replay the opening")
   * ---------------------------------------------------------------------- */
  const gardenSvg = $('#heroGarden');

  function playIntro() {
    hero.classList.remove('play');
    gardenSvg.classList.remove('is-in');
    void hero.offsetWidth; // restart CSS animations
    hero.classList.add('play');
    // let stems start drawing just after the stars appear
    setTimeout(() => gardenSvg.classList.add('is-in'), reduce ? 0 : 700);
  }

  /* ---------------------------------------------------------------------- *
   * Interactions
   * ---------------------------------------------------------------------- */
  function setupReveal() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(el => io.observe(el));

    // mini lilies bloom as they scroll into view
    const lio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const g = $('.lily', e.target);
          if (g) g.classList.add('is-in');
          lio.unobserve(e.target);
        }
      });
    }, { threshold: .35 });
    $$('svg[data-lily]').forEach(s => lio.observe(s));

    // background mood follows the section in view
    const sio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) document.body.dataset.scene = e.target.dataset.scene;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-scene]').forEach(s => { if (s !== document.body) sio.observe(s); });
  }

  function setupProgress() {
    const bar = $('#progress');
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function setupPointer() {
    const glow = $('#cursorGlow');
    let lastTrail = 0, lx = 0, ly = 0;

    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || reduce) return;
      tx = (e.clientX / innerWidth - .5) * 2;
      ty = (e.clientY / innerHeight - .5) * 2;
      if (finePointerMQ.matches) {
        glow.classList.add('on');
        glow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        const now = performance.now();
        if (now - lastTrail > 40 && Math.hypot(e.clientX - lx, e.clientY - ly) > 16) {
          FX.sparkle(e.clientX, e.clientY);
          lastTrail = now; lx = e.clientX; ly = e.clientY;
        }
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => { tx = 0; ty = 0; glow.classList.remove('on'); });

    // a tiny shower of petals wherever she taps
    addEventListener('pointerdown', e => {
      if (reduce) return;
      if (e.target.closest('button, a, input, label')) return;
      FX.burst(e.clientX, e.clientY, { petals: 6, sparks: 12, power: .42 });
    }, { passive: true });

    // gently magnetic wish button
    const btn = $('#wishBtn');
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reduce) return;
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      btn.style.translate = dist < 130 ? `${(dx * .22).toFixed(1)}px ${(dy * .3).toFixed(1)}px` : '';
    }, { passive: true });
  }

  function setupMoon() {
    const moon = $('#moon');
    moon.addEventListener('click', () => {
      Sky.shoot(reduce ? 0 : 6);
      moon.classList.remove('pulse'); void moon.offsetWidth; moon.classList.add('pulse');
      if (navigator.vibrate) navigator.vibrate(15);
    });
  }

  function setupCards() {
    $$('.bloom-card').forEach(card => {
      const btn = $('.bloom-card__btn', card);
      const svg = $('.mini-lily', card);
      btn.addEventListener('click', () => {
        const open = !card.classList.contains('open');
        card.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        $('.bloom-card__hint', card).textContent = open ? 'Tap to close' : 'Tap to open';
        svg.classList.remove('pulse'); void svg.getBoundingClientRect(); svg.classList.add('pulse');
        if (open) {
          const r = svg.getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, { petals: 14, sparks: 22, power: .6 });
        }
      });
    });
  }

  /* ---------------------------------------------------------------------- *
   * The wish
   * ---------------------------------------------------------------------- */
  function setupWish() {
    const btn = $('#wishBtn');
    const label = $('#wishBtnLabel');
    const input = $('#wishInput');
    const reveal = $('#wishReveal');
    const echo = $('#wishEcho');
    const status = $('#wishStatus');
    const wlily = $('.lily', $('#wishLily'));
    let count = 0;

    function makeWish() {
      count++;
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;

      FX.ring(x, y);
      FX.burst(x, y, { petals: 120, sparks: 70, power: 1 });
      setTimeout(() => FX.burst(x, y, { petals: 40, sparks: 40, power: .75 }), 380);
      FX.rain(6);
      if (navigator.vibrate) navigator.vibrate([20, 40, 30]);

      const text = input.value.trim();
      if (text) {
        echo.textContent = '';
        echo.appendChild(document.createTextNode('\u201C' + text + '\u201D'));
        const small = document.createElement('small');
        small.textContent = 'planted in the garden';
        echo.appendChild(small);
        echo.hidden = false;
      } else {
        echo.hidden = true;
      }

      // (re)bloom the lily in the reveal
      wlily.classList.remove('is-in');
      reveal.classList.add('show');
      void wlily.getBoundingClientRect();
      setTimeout(() => wlily.classList.add('is-in'), reduce ? 0 : 250);

      status.textContent = 'Your wish has been planted in the garden. Happy Birthday, ' + CONFIG.name + '.';
      label.textContent = 'Make another wish';
      input.value = '';

      setTimeout(() => reveal.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), reduce ? 0 : 700);
    }

    btn.addEventListener('click', makeWish);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); makeWish(); } });
  }

  /* ---------------------------------------------------------------------- *
   * Gym photo: tap the lily and the picture blooms in
   * ---------------------------------------------------------------------- */
  function setupGym() {
    const fig = $('#gymFigure');
    const btn = $('#gymBtn');
    if (!fig || !btn) return;
    btn.addEventListener('click', () => {
      if (fig.classList.contains('revealed') || fig.classList.contains('no-photo')) return;
      const r = $('.photo__fallback', fig).getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      fig.classList.add('revealed');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-disabled', 'true');
      btn.setAttribute('aria-label', 'Photo of Saloni at the gym');
      FX.ring(x, y);
      FX.burst(x, y, { petals: 46, sparks: 36, power: .85 });
      if (navigator.vibrate) navigator.vibrate([15, 30, 20]);
    });
  }

  /* ---------------------------------------------------------------------- *
   * Init
   * ---------------------------------------------------------------------- */
  function init() {
    $$('[data-split]').forEach(splitText);
    buildGarden(gardenSvg);
    buildMiniLilies();

    Sky.init();
    FX.resize();

    setupReveal();
    setupProgress();
    setupPointer();
    setupMoon();
    setupCards();
    setupWish();
    setupGym();

    $('#replay').addEventListener('click', () => {
      FX.clear();
      scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(playIntro, reduce ? 0 : 700);
    });

    root.classList.add('ready');

    // start the show once fonts are in (but never wait long)
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise(r => setTimeout(r, 1200))]).then(() => {
      playIntro();
      applyMotionPreference();
      if (!reduce) setTimeout(() => FX.setAmbient(W < 700 ? 9 : 16), 3200);
    });

    // keep things tidy on resize / rotation
    let lastW = innerWidth, rt = 0;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        if (innerWidth !== lastW) {
          lastW = innerWidth;
          Sky.init(); FX.resize();
          if (reduce) Sky.draw(0, 0);
        }
      }, 180);
    });

    // swap garden composition when crossing the phone/desktop breakpoint
    const rebuild = () => {
      buildGarden(gardenSvg);
      requestAnimationFrame(() => requestAnimationFrame(() => gardenSvg.classList.add('is-in')));
    };
    (narrowMQ.addEventListener ? narrowMQ.addEventListener('change', rebuild) : narrowMQ.addListener(rebuild));

    (reduceMQ.addEventListener ? reduceMQ.addEventListener('change', applyMotionPreference) : reduceMQ.addListener(applyMotionPreference));
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : (!reduce && start()); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
