/* ==========================================================================
   Merry & Bright — scene, gifts, wishes, snow and sparkles
   Everything is hand-built here: no images, no libraries, no tracking.
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Tiny helpers
     ------------------------------------------------------------------------ */

  const $ = (selector, root = document) => root.querySelector(selector);
  const TAU = Math.PI * 2;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function seededRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function starPoints(cx, cy, outer, inner, points = 5, rotation = -Math.PI / 2) {
    const coords = [];
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = rotation + (i * Math.PI) / points;
      coords.push(`${(cx + Math.cos(angle) * radius).toFixed(2)} ${(cy + Math.sin(angle) * radius).toFixed(2)}`);
    }
    return `M${coords.join(" L")} Z`;
  }

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = motionQuery.matches;

  /* ------------------------------------------------------------------------
     1. Distant village and pine silhouettes (inside the landscape SVG)
     ------------------------------------------------------------------------ */

  function buildLandscape() {
    const villageLayer = $("#villageLayer");
    const pineLayer = $("#pineLayer");
    if (!villageLayer || !pineLayer) return;

    const pineMarkup = (x, baseY, height, color, opacity = 1) => {
      const w = height * 0.42;
      const h = height;
      return `<g transform="translate(${x} ${baseY})" opacity="${opacity}">
        <rect x="${(-h * 0.026).toFixed(1)}" y="${(-h * 0.1).toFixed(1)}" width="${(h * 0.052).toFixed(1)}" height="${(h * 0.14).toFixed(1)}" fill="#061a24"/>
        <path d="M0 ${(-h).toFixed(1)} L${(-w * 0.34).toFixed(1)} ${(-h * 0.62).toFixed(1)} L${(-w * 0.14).toFixed(1)} ${(-h * 0.62).toFixed(1)} L${(-w * 0.55).toFixed(1)} ${(-h * 0.34).toFixed(1)} L${(-w * 0.28).toFixed(1)} ${(-h * 0.34).toFixed(1)} L${(-w * 0.72).toFixed(1)} 0 L${(w * 0.72).toFixed(1)} 0 L${(w * 0.28).toFixed(1)} ${(-h * 0.34).toFixed(1)} L${(w * 0.55).toFixed(1)} ${(-h * 0.34).toFixed(1)} L${(w * 0.14).toFixed(1)} ${(-h * 0.62).toFixed(1)} L${(w * 0.34).toFixed(1)} ${(-h * 0.62).toFixed(1)} Z" fill="${color}"/>
        <path d="M0 ${(-h).toFixed(1)} L${(-w * 0.19).toFixed(1)} ${(-h * 0.79).toFixed(1)} L0 ${(-h * 0.85).toFixed(1)} L${(w * 0.22).toFixed(1)} ${(-h * 0.75).toFixed(1)} Z" fill="#dcecef" opacity=".26"/>
      </g>`;
    };

    const houses = [
      // left hamlet — nestled below the headline
      { x: 112, y: 329, w: 34, h: 24, roof: 16 },
      { x: 158, y: 322, w: 43, h: 31, roof: 21, chimney: true },
      { x: 214, y: 315, w: 30, h: 22, roof: 15 },
      { x: 256, y: 311, w: 39, h: 28, roof: 19, chimney: true },
      { x: 308, y: 312, w: 32, h: 24, roof: 16 },
      { x: 354, y: 314, w: 26, h: 35, roof: 23, steeple: 23 },
      { x: 396, y: 317, w: 34, h: 24, roof: 15 },
      // right hamlet — beneath the tree's glow
      { x: 1078, y: 323, w: 32, h: 24, roof: 15 },
      { x: 1122, y: 331, w: 43, h: 32, roof: 21, chimney: true },
      { x: 1178, y: 338, w: 34, h: 26, roof: 17 },
      { x: 1226, y: 339, w: 40, h: 30, roof: 20, chimney: true },
      { x: 1282, y: 331, w: 34, h: 28, roof: 18 },
      { x: 1332, y: 327, w: 40, h: 30, roof: 20, chimney: true },
      { x: 1384, y: 328, w: 28, h: 22, roof: 15 },
    ];

    const houseMarkup = (house, index) => {
      const { x, y, w, h: wallH, roof: roofH } = house;
      const bodyTop = y - wallH;
      const peak = bodyTop - roofH;
      const peakX = x + w / 2;
      const overhang = Math.max(3.5, roofH * 0.28);
      const wallFill = index % 2 === 0 ? "#102d3a" : "#0d2733";
      const roofFill = "#0a202b";
      const winW = Math.max(3.4, w * 0.135);
      const winH = winW * 1.28;
      const windows = [
        { x: x + w * 0.2, y: bodyTop + wallH * 0.3, lit: true },
        { x: x + w * 0.66, y: bodyTop + wallH * 0.3, lit: (index + 1) % 4 !== 0 },
      ];

      let out = `<g class="house">`;

      windows.forEach((win) => {
        if (!win.lit) return;
        out += `<circle cx="${(win.x + winW / 2).toFixed(1)}" cy="${(win.y + winH / 2).toFixed(1)}" r="${(winW * 3.2).toFixed(1)}" fill="url(#windowGlow)"/>`;
      });

      // little chimneys peeking through the snow
      if (house.chimney) {
        const cw = Math.max(4, w * 0.11);
        const cx = x + w * 0.68;
        const cy = bodyTop - roofH * 0.74;
        out += `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cw.toFixed(1)}" height="${(roofH * 0.55).toFixed(1)}" fill="#0a222d"/>`;
        out += `<rect x="${(cx - 1.2).toFixed(1)}" y="${(cy - 2).toFixed(1)}" width="${(cw + 2.4).toFixed(1)}" height="2.6" rx="1.2" fill="#d4e4e9" opacity=".5"/>`;
      }

      // steeple tower (for the tiny chapel)
      if (house.steeple) {
        const towerW = w * 0.46;
        const towerX = x + (w - towerW) / 2;
        const towerTop = bodyTop - roofH * 0.92;
        out += `<rect x="${towerX.toFixed(1)}" y="${towerTop.toFixed(1)}" width="${towerW.toFixed(1)}" height="${(bodyTop - towerTop + 5).toFixed(1)}" fill="#102d3a"/>`;
        out += `<path d="M${(towerX - 2).toFixed(1)} ${(towerTop + 1.5).toFixed(1)} L${(towerX + towerW / 2).toFixed(1)} ${(towerTop - house.steeple).toFixed(1)} L${(towerX + towerW + 2).toFixed(1)} ${(towerTop + 1.5).toFixed(1)} Z" fill="${roofFill}"/>`;
        out += `<path d="M${(towerX - 0.5).toFixed(1)} ${(towerTop - 0.5).toFixed(1)} L${(towerX + towerW / 2).toFixed(1)} ${(towerTop - house.steeple).toFixed(1)} L${(towerX + towerW + 0.5).toFixed(1)} ${(towerTop - 0.5).toFixed(1)}" fill="none" stroke="#d4e4e9" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        out += `<circle cx="${(towerX + towerW / 2).toFixed(1)}" cy="${(towerTop + Math.min(11, wallH * 0.36)).toFixed(1)}" r="${Math.max(2.2, towerW * 0.16).toFixed(1)}" fill="#ffd48a" opacity=".92"/>`;
      }

      // walls
      out += `<rect x="${x}" y="${bodyTop}" width="${w}" height="${wallH + 1}" rx="1" fill="${wallFill}"/>`;
      out += `<rect x="${(x + w * 0.78).toFixed(1)}" y="${bodyTop}" width="${(w * 0.22).toFixed(1)}" height="${wallH + 1}" fill="#06151e" opacity=".45"/>`;
      out += `<rect x="${(x + w * 0.44).toFixed(1)}" y="${(y - wallH * 0.42).toFixed(1)}" width="${(w * 0.14).toFixed(1)}" height="${(wallH * 0.43).toFixed(1)}" rx="1" fill="#061923"/>`;

      // roof + soft snow cap
      out += `<path d="M${(x - overhang).toFixed(1)} ${(bodyTop + 3).toFixed(1)} L${peakX} ${peak} L${(x + w + overhang).toFixed(1)} ${(bodyTop + 3).toFixed(1)} Z" fill="${roofFill}"/>`;
      out += `<path d="M${(x - overhang).toFixed(1)} ${(bodyTop + 2.2).toFixed(1)} L${peakX} ${peak} L${(x + w + overhang).toFixed(1)} ${(bodyTop + 2.2).toFixed(1)} L${(x + w + overhang - 3.2).toFixed(1)} ${(bodyTop + 6.2).toFixed(1)} L${peakX} ${(peak + 4.4).toFixed(1)} L${(x - overhang + 3.2).toFixed(1)} ${(bodyTop + 6.2).toFixed(1)} Z" fill="#d5e5e9" opacity=".42"/>`;

      // glowing windows
      windows.forEach((win) => {
        if (win.lit) {
          out += `<rect x="${win.x.toFixed(1)}" y="${win.y.toFixed(1)}" width="${winW.toFixed(1)}" height="${winH.toFixed(1)}" rx="0.8" fill="#ffd48a" opacity=".94"/>`;
          out += `<path d="M${(win.x + winW / 2).toFixed(1)} ${win.y.toFixed(1)} V${(win.y + winH).toFixed(1)} M${win.x.toFixed(1)} ${(win.y + winH / 2).toFixed(1)} H${(win.x + winW).toFixed(1)}" stroke="#3a2d20" stroke-width=".8" opacity=".65"/>`;
        } else {
          out += `<rect x="${win.x.toFixed(1)}" y="${win.y.toFixed(1)}" width="${winW.toFixed(1)}" height="${winH.toFixed(1)}" rx="0.8" fill="#1c3f50"/>`;
        }
      });

      out += `</g>`;
      return out;
    };

    const villagePines = [
      [86, 334, 42],
      [134, 316, 36],
      [196, 314, 30],
      [286, 304, 34],
      [378, 313, 30],
      [420, 318, 26],
      [1040, 314, 32],
      [1110, 336, 30],
      [1190, 346, 26],
      [1278, 338, 34],
      [1318, 328, 28],
      [1376, 330, 32],
      [1420, 334, 40],
    ];

    const villageParts = [];
    villagePines.forEach(([x, y, h], i) => {
      villageParts.push(pineMarkup(x, y, h, i % 2 === 0 ? "#0b2732" : "#0e2d39", 0.9));
    });
    houses.forEach((house, i) => villageParts.push(houseMarkup(house, i)));
    // a few small trees tucked between the houses
    [
      [102, 344, 30],
      [148, 350, 26],
      [238, 338, 24],
      [336, 334, 20],
      [1098, 352, 30],
      [1162, 350, 26],
      [1270, 356, 24],
      [1392, 350, 28],
    ].forEach(([x, y, h], i) => {
      villageParts.push(pineMarkup(x, y, h, i % 2 === 0 ? "#0c2a35" : "#0a2530", 0.96));
    });
    villageLayer.innerHTML = villageParts.join("");

    // larger, darker pines framing the foreground snow
    pineLayer.innerHTML = [
      pineMarkup(18, 438, 180, "#071d28"),
      pineMarkup(70, 438, 112, "#0a2531"),
      pineMarkup(101, 438, 74, "#0a2531"),
      pineMarkup(1418, 438, 172, "#071d28"),
      pineMarkup(1362, 438, 108, "#0a2531"),
      pineMarkup(1330, 438, 72, "#0a2531"),
    ].join("");
  }

  /* ------------------------------------------------------------------------
     2. The Christmas tree (SVG, generated with love and a seeded RNG)
     ------------------------------------------------------------------------ */

  function buildTree() {
    const svg = $("#treeSvg");
    if (!svg) return;

    const CX = 300;
    const TIERS = [
      { top: 94, bottom: 208, half: 98 },
      { top: 146, bottom: 306, half: 144 },
      { top: 212, bottom: 404, half: 194 },
      { top: 292, bottom: 498, half: 232 },
      { top: 378, bottom: 588, half: 260 },
      { top: 468, bottom: 672, half: 284 },
    ];
    const BULB_ORDER = ["warm", "red", "warm", "mint", "amber", "warm", "blue", "red", "warm", "pink", "mint", "warm"];
    const BULB_STYLES = {
      warm: { core: "#ffd684", glow: "treeGlowWarm" },
      red: { core: "#ff7569", glow: "treeGlowRed" },
      mint: { core: "#8df0c8", glow: "treeGlowMint" },
      blue: { core: "#8acaff", glow: "treeGlowBlue" },
      pink: { core: "#ffa6c8", glow: "treeGlowPink" },
      amber: { core: "#ffb45e", glow: "treeGlowAmber" },
    };
    const BULB_COUNTS = [5, 6, 7, 8, 9, 10];
    const BAUBLE_IDS = {
      red: "treeBaubleRed",
      gold: "treeBaubleGold",
      pearl: "treeBaublePearl",
      green: "treeBaubleGreen",
      blue: "treeBaubleBlue",
    };
    const ORNAMENTS = [
      { tier: 0, x: -27, y: 174, r: 8, color: "gold" },
      { tier: 1, x: -52, y: 264, r: 11, color: "red" },
      { tier: 1, x: 58, y: 244, r: 9, color: "pearl" },
      { tier: 2, x: -112, y: 362, r: 14, color: "gold" },
      { tier: 2, x: 16, y: 352, r: 11, color: "red" },
      { tier: 2, x: 122, y: 380, r: 12, color: "pearl" },
      { tier: 3, x: -174, y: 456, r: 16, color: "red" },
      { tier: 3, x: -68, y: 432, r: 11, color: "pearl" },
      { tier: 3, x: 62, y: 466, r: 14, color: "gold" },
      { tier: 3, x: 168, y: 438, r: 13, color: "green" },
      { tier: 4, x: -206, y: 546, r: 16, color: "gold" },
      { tier: 4, x: -92, y: 552, r: 13, color: "red" },
      { tier: 4, x: 128, y: 540, r: 14, color: "pearl" },
      { tier: 4, x: 214, y: 556, r: 13, color: "blue" },
      { tier: 5, x: -232, y: 634, r: 17, color: "red" },
      { tier: 5, x: 230, y: 630, r: 16, color: "gold" },
      { tier: 5, x: 96, y: 626, r: 12, color: "blue" },
    ];

    function tierPath({ top, bottom, half: W }) {
      const T = top;
      const H = bottom;
      const h = H - T;
      return [
        `M ${CX} ${T}`,
        `C ${CX - W * 0.16} ${T + h * 0.22}, ${CX - W * 0.62} ${H - h * 0.42}, ${CX - W} ${H - 22}`,
        `Q ${CX - W * 0.94} ${H + 6}, ${CX - W * 0.81} ${H + 5}`,
        `Q ${CX - W * 0.71} ${H + 4}, ${CX - W * 0.67} ${H - 10}`,
        `Q ${CX - W * 0.55} ${H + 12}, ${CX - W * 0.41} ${H + 10}`,
        `Q ${CX - W * 0.33} ${H + 8}, ${CX - W * 0.31} ${H - 9}`,
        `Q ${CX - W * 0.15} ${H + 11}, ${CX} ${H + 5}`,
        `Q ${CX + W * 0.15} ${H + 11}, ${CX + W * 0.31} ${H - 9}`,
        `Q ${CX + W * 0.33} ${H + 8}, ${CX + W * 0.41} ${H + 10}`,
        `Q ${CX + W * 0.55} ${H + 12}, ${CX + W * 0.67} ${H - 10}`,
        `Q ${CX + W * 0.71} ${H + 4}, ${CX + W * 0.81} ${H + 5}`,
        `Q ${CX + W * 0.94} ${H + 6}, ${CX + W} ${H - 22}`,
        `C ${CX + W * 0.62} ${H - h * 0.42}, ${CX + W * 0.16} ${T + h * 0.22}, ${CX} ${T}`,
        "Z",
      ].join(" ");
    }

    const paths = TIERS.map(tierPath);

    /* ---- gradient + filter definitions ---- */
    const defs = [];
    defs.push(`
      <linearGradient id="treeFirGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#061b1a"/>
        <stop offset=".18" stop-color="#0c372d"/>
        <stop offset=".48" stop-color="#1c5a44"/>
        <stop offset=".72" stop-color="#114132"/>
        <stop offset="1" stop-color="#051918"/>
      </linearGradient>
      <radialGradient id="treeFirSheen" cx=".57" cy=".56" r=".64">
        <stop offset="0" stop-color="#7cc397" stop-opacity=".34"/>
        <stop offset=".52" stop-color="#3f8a67" stop-opacity=".12"/>
        <stop offset="1" stop-color="#0a2a24" stop-opacity="0"/>
      </radialGradient>
      <filter id="tierShadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#010b0c" flood-opacity=".4"/>
      </filter>
      <filter id="treeSoftBlur" x="-40%" y="-120%" width="180%" height="340%">
        <feGaussianBlur stdDeviation="2.2"/>
      </filter>
      <linearGradient id="treeTrunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2a1a13"/>
        <stop offset=".45" stop-color="#593725"/>
        <stop offset="1" stop-color="#1d110c"/>
      </linearGradient>
      <radialGradient id="treeStarAura" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe2a0" stop-opacity=".62"/>
        <stop offset=".38" stop-color="#ffc66c" stop-opacity=".24"/>
        <stop offset="1" stop-color="#ffb347" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="treeStarGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff9df"/>
        <stop offset=".42" stop-color="#ffdc86"/>
        <stop offset="1" stop-color="#e39a3d"/>
      </linearGradient>
      <radialGradient id="treeBaubleRed" cx=".35" cy=".28" r=".82">
        <stop offset="0" stop-color="#ffe0ce"/>
        <stop offset=".16" stop-color="#ff8f77"/>
        <stop offset=".44" stop-color="#d94b47"/>
        <stop offset=".8" stop-color="#8c2030"/>
        <stop offset="1" stop-color="#5c1121"/>
      </radialGradient>
      <radialGradient id="treeBaubleGold" cx=".35" cy=".28" r=".82">
        <stop offset="0" stop-color="#fff9dc"/>
        <stop offset=".18" stop-color="#f9d78a"/>
        <stop offset=".48" stop-color="#d9a04c"/>
        <stop offset=".82" stop-color="#8d5c24"/>
        <stop offset="1" stop-color="#654018"/>
      </radialGradient>
      <radialGradient id="treeBaublePearl" cx=".35" cy=".28" r=".82">
        <stop offset="0" stop-color="#ffffff"/>
        <stop offset=".22" stop-color="#f7ecdb"/>
        <stop offset=".55" stop-color="#d2c7b7"/>
        <stop offset=".86" stop-color="#8f887f"/>
        <stop offset="1" stop-color="#69635d"/>
      </radialGradient>
      <radialGradient id="treeBaubleGreen" cx=".35" cy=".28" r=".82">
        <stop offset="0" stop-color="#dcffe9"/>
        <stop offset=".18" stop-color="#72d5a4"/>
        <stop offset=".48" stop-color="#218262"/>
        <stop offset=".84" stop-color="#0c4638"/>
        <stop offset="1" stop-color="#062b25"/>
      </radialGradient>
      <radialGradient id="treeBaubleBlue" cx=".35" cy=".28" r=".82">
        <stop offset="0" stop-color="#e5f3ff"/>
        <stop offset=".18" stop-color="#90c7ff"/>
        <stop offset=".48" stop-color="#407fc7"/>
        <stop offset=".84" stop-color="#1d3f78"/>
        <stop offset="1" stop-color="#10264b"/>
      </radialGradient>
    `);

    Object.values(BULB_STYLES).forEach(({ core, glow }) => {
      defs.push(`<radialGradient id="${glow}"><stop offset="0" stop-color="${core}" stop-opacity=".96"/><stop offset=".34" stop-color="${core}" stop-opacity=".5"/><stop offset="1" stop-color="${core}" stop-opacity="0"/></radialGradient>`);
    });

    paths.forEach((d, i) => {
      defs.push(`<clipPath id="treeTierClip${i}"><path d="${d}"/></clipPath>`);
    });

    /* ---- tiers, drawn bottom to top so each layer of boughs overlaps the next ---- */
    const tierGroups = [];
    let bulbCounter = 0;

    for (let idx = TIERS.length - 1; idx >= 0; idx -= 1) {
      const tier = TIERS[idx];
      const { top: T, bottom: H, half: W } = tier;
      const h = H - T;
      const rng = seededRandom(4200 + idx * 131);

      // branch texture — tiny curved needle strokes, clipped to the tier
      let texture = "";
      const needleCount = 24 + idx * 5;
      for (let n = 0; n < needleCount; n += 1) {
        const u = 0.13 + rng() * 0.85;
        const y = T + h * u;
        const spread = W * (0.06 + 0.9 * u);
        const side = rng() < 0.5 ? -1 : 1;
        const x = CX + side * spread * (0.2 + rng() * 0.76);
        const dx = side * (3.2 + rng() * 5.2);
        const dy = 5.2 + rng() * 7.2;
        const light = rng() < 0.42;
        const color = light ? "#7fc39a" : "#031815";
        const opacity = light ? 0.16 + rng() * 0.14 : 0.26 + rng() * 0.14;
        const bend = (rng() - 0.5) * 4;
        texture += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(dx * 0.45 + bend).toFixed(1)} ${(dy * 0.55).toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)} M${x.toFixed(1)} ${y.toFixed(1)} q${(dx * 0.1).toFixed(1)} ${(dy * 0.65).toFixed(1)} ${(dx * 0.3 + side * 6.2).toFixed(1)} ${(dy * 0.9).toFixed(1)}" fill="none" stroke="${color}" stroke-width="${light ? 1.05 : 1.35}" stroke-linecap="round" opacity="${opacity.toFixed(2)}"/>`;
      }

      // soft snow resting on the lowest boughs
      const snowBlobs = [
        [CX - W * 0.81, H + 1, W * 0.17, 4.4],
        [CX + W * 0.81, H + 1, W * 0.17, 4.4],
        [CX - W * 0.41, H + 6, W * 0.15, 3.8],
        [CX + W * 0.41, H + 6, W * 0.15, 3.8],
        [CX, H + 2, W * 0.1, 3.2],
      ];
      const snow = snowBlobs
        .map(([sx, sy, rx, ry]) => `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#e4f2f5" opacity=".3"/>`)
        .join("");

      // a little swag of fairy lights draped across every tier
      const edgeY = T + h * 0.58;
      const sag = h * 0.16;
      const span = W * 0.72;
      const wirePoints = [];
      for (let p = 0; p <= 24; p += 1) {
        const u = -1 + (2 * p) / 24;
        wirePoints.push([CX + u * span, edgeY + sag * (1 - u * u)]);
      }
      const wirePath = `M${wirePoints.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")}`;

      const bulbs = [];
      const count = BULB_COUNTS[idx];
      for (let b = 0; b < count; b += 1) {
        const u = -0.9 + (1.8 * b) / (count - 1);
        const x = CX + u * span + (rng() - 0.5) * 7;
        const y = edgeY + sag * (1 - u * u) + (rng() - 0.5) * 3.5;
        const colorKey = BULB_ORDER[(bulbCounter * 5 + idx + 3) % BULB_ORDER.length];
        const style = BULB_STYLES[colorKey];
        const dur = (1.45 + rng() * 1.9).toFixed(2);
        const delay = (rng() * 4).toFixed(2);
        const minOpacity = (0.28 + rng() * 0.16).toFixed(2);
        const halo = 14.5 + (rng() < 0.3 ? 1.6 : 0);
        const core = 3.35 + rng() * 0.5;
        bulbs.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="bulb" style="--dur:${dur}s;--delay:-${delay}s;--min:${minOpacity}"><circle r="${halo.toFixed(1)}" fill="url(#${style.glow})"/><circle r="${core.toFixed(2)}" fill="${style.core}"/><circle cx="-0.8" cy="-0.9" r="1.05" fill="#fffdf5" opacity=".92"/></g></g>`);
        bulbCounter += 1;
      }

      // glossy baubles hanging from the boughs
      const ornaments = ORNAMENTS.filter((ornament) => ornament.tier === idx)
        .map((ornament) => {
          const x = CX + ornament.x;
          const y = ornament.y;
          const r = ornament.r;
          return `<g class="ornament" transform="translate(${x} ${y})">
            <line x1="0" y1="${-r - 17}" x2="0" y2="${-r - 1}" stroke="#d9b06a" stroke-width="1.15" opacity=".6"/>
            <circle cx="0" cy="${-r - 6.2}" r="2.1" fill="none" stroke="#e7bf7a" stroke-width="1.1" opacity=".85"/>
            <rect x="-3.4" y="${-r - 5}" width="6.8" height="5" rx="1.6" fill="#e7bf7a"/>
            <circle r="${r}" fill="url(#${BAUBLE_IDS[ornament.color]})"/>
            <circle cx="${(-r * 0.33).toFixed(1)}" cy="${(-r * 0.36).toFixed(1)}" r="${(r * 0.2).toFixed(1)}" fill="#ffffff" opacity=".62"/>
            <ellipse cx="${(r * 0.3).toFixed(1)}" cy="${(r * 0.42).toFixed(1)}" rx="${(r * 0.26).toFixed(1)}" ry="${(r * 0.12).toFixed(1)}" fill="#ffffff" opacity=".16" transform="rotate(-35 ${(r * 0.3).toFixed(1)} ${(r * 0.42).toFixed(1)})"/>
          </g>`;
        })
        .join("");

      tierGroups.push(`<g class="tree__tier" data-tier="${idx}">
        <path d="${paths[idx]}" fill="url(#treeFirGrad)"/>
        <path d="${paths[idx]}" fill="url(#treeFirSheen)"/>
        <path d="${paths[idx]}" fill="none" stroke="#9bd4af" stroke-opacity=".15" stroke-width="1.2"/>
        <g clip-path="url(#treeTierClip${idx})">
          ${texture}
          <g filter="url(#treeSoftBlur)">${snow}</g>
        </g>
        <path class="wire" d="${wirePath}"/>
        ${bulbs.join("")}
        ${ornaments}
      </g>`);
    }

    /* ---- tree topper ---- */
    const topper = `<g class="topper">
      <circle class="topper__aura" cx="${CX}" cy="68" r="80" fill="url(#treeStarAura)"/>
      <g transform="translate(${CX} 68)">
        <g class="topper__star">
          <path d="${starPoints(0, 0, 33, 14.5)}" fill="url(#treeStarGold)" stroke="#fff5d4" stroke-width="1.2" stroke-linejoin="round"/>
          <path d="${starPoints(0, 0, 15.5, 6.6)}" fill="#fff8e2" opacity=".7"/>
          <circle r="3.1" fill="#fffdf4"/>
        </g>
      </g>
      <g transform="translate(222 52)"><g class="sparkle" style="--delay:-0.6s"><path d="${starPoints(0, 0, 7.2, 1.8, 4)}" fill="#ffe6b2"/></g></g>
      <g transform="translate(378 44)"><g class="sparkle" style="--delay:-1.5s"><path d="${starPoints(0, 0, 5.6, 1.4, 4)}" fill="#ffe6b2"/></g></g>
      <g transform="translate(370 104)"><g class="sparkle" style="--delay:-2.2s"><path d="${starPoints(0, 0, 5, 1.3, 4)}" fill="#ffe6b2"/></g></g>
      <g transform="translate(244 116)"><g class="sparkle" style="--delay:-0.2s"><path d="${starPoints(0, 0, 4.2, 1.1, 4)}" fill="#ffe6b2" opacity=".8"/></g></g>
    </g>`;

    const trunk = `<rect x="284" y="630" width="32" height="74" rx="5" fill="url(#treeTrunk)"/>
      <path d="M276 704 Q300 688 324 704 Z" fill="#1f130e" opacity=".9"/>`;

    svg.innerHTML = `<defs>${defs.join("")}</defs>${trunk}${tierGroups.join("")}${topper}`;
  }

  /* ------------------------------------------------------------------------
     3. Presents
     ------------------------------------------------------------------------ */

  const GIFTS = [
    {
      id: "crimson",
      label: "A crimson present with a golden bow",
      wish: "May your days be merry & bright.",
      palette: ["#ff6f62", "#ffd58a", "#fff3dc", "#f2b45a", "#e2484c"],
      style: { x: "4%", y: "8.5%", w: "9.8em", h: "7.5em", rot: "-4.5deg", z: 2 },
    },
    {
      id: "cream",
      label: "A cream present with a forest-green ribbon",
      wish: "May your home be warm with laughter.",
      palette: ["#9de3c2", "#f6d58e", "#fff7e6", "#4fae86", "#f0b35d"],
      style: { x: "24.5%", y: "1%", w: "8.2em", h: "6.2em", rot: "2.5deg", z: 4 },
    },
    {
      id: "forest",
      label: "A tall forest-green present with a golden bow",
      wish: "May every quiet wish find its way to you.",
      palette: ["#f5c76f", "#ff8a6e", "#fff3d6", "#7ed6b1", "#e5534b"],
      style: { x: "46.5%", y: "10%", w: "8.4em", h: "9.3em", rot: "-2.5deg", z: 3 },
    },
    {
      id: "blush",
      label: "A little blush-pink present with an ivory bow",
      wish: "May your heart feel light all season long.",
      palette: ["#ffb2bd", "#ffe3b0", "#fff6ec", "#f4b36a", "#e86f86"],
      style: { x: "64%", y: "2%", w: "7.4em", h: "5.9em", rot: "4.5deg", z: 5 },
    },
    {
      id: "midnight",
      label: "A midnight-blue present with a golden bow",
      wish: "May the new year bring you closer to your dreams.",
      palette: ["#8ec5ff", "#f6cd7f", "#fff3da", "#ff7b6f", "#6ea9e8"],
      style: { x: "78%", y: "9%", w: "8.8em", h: "7em", rot: "3deg", z: 4 },
    },
  ];

  const BOW_SVG = `<svg class="gift__bow" viewBox="0 0 100 56" aria-hidden="true" focusable="false">
    <path d="M48 30 C38 6 6 2 7 24 C8 42 34 42 48 31 Z" fill="var(--ribbon)" stroke="var(--ribbon-light)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M52 30 C62 6 94 2 93 24 C92 42 66 42 52 31 Z" fill="var(--ribbon)" stroke="var(--ribbon-light)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M47 34 C40 39 30 46 27 54 L38 51 L43 55 C43 47 48 41 52 36 Z" fill="var(--ribbon-dark)"/>
    <path d="M53 34 C60 39 70 46 73 54 L62 51 L57 55 C57 47 52 41 48 36 Z" fill="var(--ribbon-dark)"/>
    <path d="M46 22 C38 12 22 10 15 16 C23 14 34 18 43 26 Z" fill="var(--ribbon-light)" opacity=".58"/>
    <path d="M54 22 C62 12 78 10 85 16 C77 14 66 18 57 26 Z" fill="var(--ribbon-light)" opacity=".58"/>
    <path d="M14 23 C20 29 32 30 42 29" fill="none" stroke="var(--ribbon-dark)" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>
    <path d="M86 23 C80 29 68 30 58 29" fill="none" stroke="var(--ribbon-dark)" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>
    <rect x="42" y="22" width="16" height="16" rx="5.2" fill="var(--ribbon)" stroke="var(--ribbon-light)" stroke-width="2.2"/>
  </svg>`;

  function buildGifts() {
    const giftsLayer = $("#gifts");
    if (!giftsLayer) return;
    giftsLayer.innerHTML = GIFTS.map((gift, index) => {
      const s = gift.style;
      return `<button class="gift gift--${gift.id}" type="button" data-gift="${index}" aria-label="${gift.label}. Unwrap a wish." aria-expanded="false" style="--x:${s.x};--y:${s.y};--w:${s.w};--h:${s.h};--rot:${s.rot};--z:${s.z};">
        <span class="gift__glow" aria-hidden="true"></span>
        <span class="gift__shadow" aria-hidden="true"></span>
        <span class="gift__idle" aria-hidden="true">
          <span class="gift__body">
            <span class="gift__box">
              <span class="gift__pattern"></span>
              <span class="gift__ribbon-v"></span>
            </span>
            <span class="gift__lid">
              <span class="gift__lid-face">
                <span class="gift__ribbon-h"></span>
                <span class="gift__ribbon-v"></span>
              </span>
              ${BOW_SVG}
            </span>
          </span>
        </span>
      </button>`;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     4. The wish burst
     ------------------------------------------------------------------------ */

  const BURST_WORD = "Christmas!";
  const BURST_MS = 2900;
  const burstEl = $("#wishBurst");
  const burstTitle = $("#burstTitle");
  const burstWish = $("#burstWish");
  const wishScrim = $("#wishScrim");
  const liveRegion = $("#live");

  let burstAnimation = null;
  let scrimAnimation = null;
  let activeGift = null;
  let closeTimer = 0;
  let reduceBurst = reduceMotion;

  function prepareBurst() {
    if (!burstTitle) return;
    burstTitle.innerHTML = Array.from(BURST_WORD)
      .map((char, index) => `<span class="ch${char === "!" ? " ch--accent" : ""}" style="--i:${index}">${char}</span>`)
      .join("");
  }

  function burstLength() {
    return reduceBurst ? 1700 : BURST_MS;
  }

  function showWishBurst(giftRect, wish) {
    if (!burstEl) return;

    [burstAnimation, scrimAnimation].forEach((animation) => {
      if (!animation) return;
      try {
        animation.cancel();
      } catch (error) {
        /* already finished */
      }
    });
    burstAnimation = null;
    scrimAnimation = null;

    burstWish.textContent = wish;
    burstEl.classList.remove("is-active");
    // force a reflow so the child CSS animations restart on every click
    void burstEl.offsetWidth;
    burstEl.classList.add("is-active");

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = vw / 2;
    const cy = vh * (vw <= 620 ? 0.41 : 0.43);
    const gx = giftRect.left + giftRect.width / 2;
    const gy = giftRect.top + giftRect.height * 0.34;
    const dx = gx - cx;
    const dy = gy - cy;

    const frames = reduceBurst
      ? [
          { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.92)`, filter: "blur(0px)", offset: 0 },
          { opacity: 1, transform: "translate(-50%, -50%) scale(1)", filter: "blur(0px)", offset: 0.18 },
          { opacity: 1, transform: "translate(-50%, -50%) scale(1)", filter: "blur(0px)", offset: 0.78 },
          { opacity: 0, transform: "translate(-50%, -50%) scale(1)", filter: "blur(0px)", offset: 1 },
        ]
      : [
          { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.06) rotate(-8deg)`, filter: "blur(10px)", offset: 0 },
          { opacity: 1, transform: "translate(-50%, -50%) scale(1.07) rotate(1.4deg)", filter: "blur(0px)", offset: 0.15, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
          { opacity: 1, transform: "translate(-50%, -50%) scale(1) rotate(-0.8deg)", filter: "blur(0px)", offset: 0.24 },
          { opacity: 1, transform: "translate(-50%, -50%) scale(1.025) rotate(-0.8deg)", filter: "blur(0px)", offset: 0.82 },
          { opacity: 0, transform: "translate(-50%, -50%) scale(1.15) rotate(0.5deg)", filter: "blur(9px)", offset: 1 },
        ];

    if (typeof burstEl.animate !== "function") {
      // very old browser: fall back to a simple show/hide
      window.setTimeout(() => burstEl.classList.remove("is-active"), burstLength());
      return;
    }

    const animation = burstEl.animate(frames, {
      duration: burstLength(),
      easing: "cubic-bezier(0.22, 0.8, 0.24, 1)",
      fill: "both",
    });
    burstAnimation = animation;

    if (wishScrim) {
      const inAt = reduceBurst ? 0.12 : 0.16;
      const outAt = reduceBurst ? 0.82 : 0.84;
      scrimAnimation = wishScrim.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 1, offset: inAt },
          { opacity: 1, offset: outAt },
          { opacity: 0.9, offset: 0.93 },
          { opacity: 0, offset: 1 },
        ],
        { duration: burstLength(), easing: "ease-in-out", fill: "both" }
      );
    }
    animation.finished
      .then(() => {
        if (burstAnimation === animation) {
          burstEl.classList.remove("is-active");
          burstAnimation = null;
        }
      })
      .catch(() => {});
  }

  function settleGift(gift) {
    if (!gift) return;
    gift.classList.remove("is-opening");
    gift.setAttribute("aria-expanded", "false");
    if (activeGift === gift) activeGift = null;
  }

  function unwrapGift(gift, index) {
    const giftData = GIFTS[index];
    if (!giftData) return;

    // close any previous present first
    if (activeGift && activeGift !== gift) settleGift(activeGift);

    // restart cleanly if this same present is clicked again mid-burst
    if (gift.classList.contains("is-opening")) {
      gift.classList.remove("is-opening");
      void gift.offsetWidth;
    }

    activeGift = gift;
    gift.classList.add("is-opening");
    gift.setAttribute("aria-expanded", "true");

    const rect = gift.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.36, giftData.palette);
    showWishBurst(rect, giftData.wish);

    if (liveRegion) {
      liveRegion.textContent = "";
      window.setTimeout(() => {
        liveRegion.textContent = `Merry Christmas! ${giftData.wish}`;
      }, 60);
    }

    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => settleGift(gift), burstLength());

    // The first present also wakes the music up (the tap is a user gesture, so
    // browsers allow the AudioContext to start). If someone has deliberately
    // switched sound off, we respect that instead.
    if (!soundTouched && !soundOn) setSound(true);
    if (soundOn && window.ChristmasAudio) window.ChristmasAudio.chime(index);
  }

  /* ------------------------------------------------------------------------
     5. Sound toggle + audio hooks
     ------------------------------------------------------------------------ */

  const player = $("#player");
  const soundToggle = $("#soundToggle");
  const nextTrackButton = $("#nextTrack");
  const soundTitle = $("#soundTitle");
  const soundSub = $("#soundSub");
  const compactPlayerQuery = window.matchMedia("(max-width: 700px)");

  let soundOn = false;
  let soundTouched = false;

  const getAudio = () => window.ChristmasAudio || null;

  function updateSoundUI() {
    if (!soundToggle) return;
    const audio = getAudio();
    soundToggle.classList.toggle("is-playing", soundOn);
    soundToggle.setAttribute("aria-pressed", String(soundOn));
    if (!audio) return;

    const track = audio.currentTrack;
    const compact = compactPlayerQuery.matches;

    // On small screens the subtitle is hidden, so the title itself shows the
    // carol that is playing. On wider screens it stays as a clear state label.
    if (soundTitle) {
      soundTitle.textContent = compact ? (soundOn ? track.shortTitle : "Play music") : (soundOn ? "Now playing" : "Play the music");
    }
    if (soundSub) {
      soundSub.textContent = `${track.title} · ${track.index + 1} of ${track.count}`;
    }
    soundToggle.setAttribute("aria-label", soundOn ? `Turn off music: ${track.title}` : `Play music: ${track.title}`);
  }

  function setSound(on) {
    soundOn = Boolean(on);
    updateSoundUI();
    const audio = getAudio();
    if (!audio) return;
    if (soundOn) {
      Promise.resolve(audio.start()).catch(() => {
        soundOn = false;
        updateSoundUI();
      });
    } else {
      audio.stop();
    }
  }

  function pulseNextButton() {
    if (!nextTrackButton) return;
    nextTrackButton.classList.remove("is-pulsing");
    void nextTrackButton.offsetWidth;
    nextTrackButton.classList.add("is-pulsing");
  }

  function initSound() {
    const audio = getAudio();
    if (!player) return;
    if (!audio) {
      player.style.display = "none";
      return;
    }

    updateSoundUI();
    window.addEventListener("christmas:trackchange", updateSoundUI);

    if (soundToggle) {
      soundToggle.addEventListener("click", () => {
        soundTouched = true;
        setSound(!soundOn);
      });
    }

    if (nextTrackButton) {
      nextTrackButton.addEventListener("click", () => {
        soundTouched = true;
        pulseNextButton();
        audio.nextTrack();
        if (soundOn) {
          updateSoundUI();
        } else {
          // Skipping while quiet picks a fresh random carol and starts it.
          setSound(true);
        }
      });
    }

    const handleCompactChange = () => updateSoundUI();
    if (typeof compactPlayerQuery.addEventListener === "function") {
      compactPlayerQuery.addEventListener("change", handleCompactChange);
    } else if (typeof compactPlayerQuery.addListener === "function") {
      compactPlayerQuery.addListener(handleCompactChange);
    }
  }

  /* ------------------------------------------------------------------------
     6. Canvas skies: stars, snow, shooting star, golden dust, confetti
     ------------------------------------------------------------------------ */

  const skyCanvas = $("#sky");
  const fxCanvas = $("#fx");
  const sceneEl = $("#scene");
  const skyCtx = skyCanvas ? skyCanvas.getContext("2d") : null;
  const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;

  let W = 0;
  let H = 0;
  let DPR = 1;

  let stars = [];
  let flakes = [];
  let motes = [];
  let particles = [];
  let rings = [];
  let shootingStar = null;
  let nextShootingAt = 7;
  let ambientTime = 0;
  let fxNeedsStaticFrame = true;
  let lastFrame = performance.now();

  function initStarsAndFlakes() {
    const density = clamp((W * H) / 10000, 60, 190);
    const starCount = Math.round(density);
    stars = Array.from({ length: starCount }, () => {
      const brightness = Math.pow(Math.random(), 2.1);
      return {
        x: Math.random() * W,
        y: Math.pow(Math.random(), 1.4) * H * 0.74,
        r: 0.45 + brightness * 1.25,
        base: 0.28 + brightness * 0.62,
        speed: 0.45 + Math.random() * 1.5,
        phase: Math.random() * TAU,
        warm: Math.random() < 0.28,
        cross: brightness > 0.7,
      };
    });

    const flakeCount = reduceMotion ? 54 : Math.round(clamp((W * H) / 8800, 64, 170));
    flakes = Array.from({ length: flakeCount }, () => {
      const depth = Math.random();
      const near = depth > 0.72;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        depth,
        r: near ? 1.7 + Math.random() * 1.8 : 0.7 + Math.random() * 1.25,
        speed: near ? 38 + Math.random() * 46 : 12 + Math.random() * 24,
        swayAmp: 8 + Math.random() * 22,
        swayFreq: 0.35 + Math.random() * 0.7,
        phase: Math.random() * TAU,
        alpha: near ? 0.5 + Math.random() * 0.35 : 0.22 + Math.random() * 0.32,
      };
    });

    motes = Array.from({ length: 18 }, () => ({
      fx: rand(0.1, 0.9),
      fy: rand(0.15, 0.94),
      ampX: rand(7, 22),
      ampY: rand(10, 26),
      speed: rand(0.22, 0.5),
      phase: rand(0, TAU),
      size: rand(1.1, 2.5),
      tint: Math.random() < 0.28 ? "cool" : "warm",
    }));
  }

  function resizeCanvases() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);

    if (skyCanvas && skyCtx) {
      skyCanvas.width = Math.round(W * DPR);
      skyCanvas.height = Math.round(H * DPR);
      skyCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    if (fxCanvas && fxCtx) {
      fxCanvas.width = Math.round(W * DPR);
      fxCanvas.height = Math.round(H * DPR);
      fxCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    initStarsAndFlakes();
    nextShootingAt = ambientTime + 6;
    fxNeedsStaticFrame = true;

    if (reduceMotion) drawSky(0, 0);
  }

  function drawFourPointStar(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
    ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
    ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
    ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
    ctx.closePath();
    ctx.fill();
  }

  function drawSky(time, dt) {
    if (!skyCtx) return;
    skyCtx.clearRect(0, 0, W, H);

    // ---- stars ----
    for (const star of stars) {
      const pulse = 0.62 + 0.38 * Math.sin(time * star.speed + star.phase);
      const alpha = Math.max(0, star.base * pulse);
      skyCtx.globalAlpha = alpha;
      skyCtx.fillStyle = star.warm ? "#ffe9c4" : "#e8f3ff";
      skyCtx.beginPath();
      skyCtx.arc(star.x, star.y, star.r, 0, TAU);
      skyCtx.fill();
      if (star.cross) {
        skyCtx.globalAlpha = alpha * 0.42;
        skyCtx.strokeStyle = star.warm ? "#ffe9c4" : "#e8f3ff";
        skyCtx.lineWidth = 0.8;
        const len = star.r * 4.2;
        skyCtx.beginPath();
        skyCtx.moveTo(star.x - len, star.y);
        skyCtx.lineTo(star.x + len, star.y);
        skyCtx.moveTo(star.x, star.y - len);
        skyCtx.lineTo(star.x, star.y + len);
        skyCtx.stroke();
      }
    }
    skyCtx.globalAlpha = 1;

    // ---- an occasional shooting star ----
    if (!reduceMotion) {
      if (!shootingStar && W > 620 && time > nextShootingAt) {
        shootingStar = {
          x: W * rand(0.55, 0.9),
          y: H * rand(0.05, 0.2),
          vx: -(W * 0.3 + 240),
          vy: rand(140, 210),
          age: 0,
          life: rand(0.75, 1.05),
          length: rand(140, 230),
        };
      }
      if (shootingStar) {
        const s = shootingStar;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.age += dt;
        const remaining = 1 - s.age / s.life;
        if (remaining <= 0) {
          shootingStar = null;
          nextShootingAt = time + rand(11, 21);
        } else {
          const speed = Math.hypot(s.vx, s.vy) || 1;
          const ux = s.vx / speed;
          const uy = s.vy / speed;
          const len = s.length * (0.45 + 0.55 * remaining);
          const tailX = s.x - ux * len;
          const tailY = s.y - uy * len;
          const gradient = skyCtx.createLinearGradient(tailX, tailY, s.x, s.y);
          gradient.addColorStop(0, "rgba(255,246,224,0)");
          gradient.addColorStop(0.65, "rgba(255,240,208,0.45)");
          gradient.addColorStop(1, "rgba(255,252,242,0.95)");
          skyCtx.globalAlpha = Math.min(1, remaining * 1.4);
          skyCtx.strokeStyle = gradient;
          skyCtx.lineWidth = 1.8;
          skyCtx.lineCap = "round";
          skyCtx.beginPath();
          skyCtx.moveTo(tailX, tailY);
          skyCtx.lineTo(s.x, s.y);
          skyCtx.stroke();
          skyCtx.fillStyle = "#fffdf7";
          skyCtx.beginPath();
          skyCtx.arc(s.x, s.y, 2.1, 0, TAU);
          skyCtx.fill();
          skyCtx.globalAlpha = 1;
        }
      }
    }

    // ---- snow ----
    const wind = 6 * Math.sin(time * 0.16) + 3;
    for (const flake of flakes) {
      if (dt > 0) {
        flake.x += (wind + Math.sin(time * flake.swayFreq + flake.phase) * flake.swayAmp) * dt * (0.45 + flake.depth);
        flake.y += flake.speed * dt;
        if (flake.y > H + 12) {
          flake.y = -12;
          flake.x = Math.random() * W;
        }
        if (flake.x < -24) flake.x = W + 20;
        if (flake.x > W + 24) flake.x = -20;
      }

      skyCtx.fillStyle = "#eef7ff";
      if (flake.depth > 0.72) {
        skyCtx.globalAlpha = flake.alpha * 0.18;
        skyCtx.beginPath();
        skyCtx.arc(flake.x, flake.y, flake.r * 2.6, 0, TAU);
        skyCtx.fill();
      }
      skyCtx.globalAlpha = flake.alpha;
      skyCtx.beginPath();
      skyCtx.arc(flake.x, flake.y, flake.r, 0, TAU);
      skyCtx.fill();
    }
    skyCtx.globalAlpha = 1;
  }

  /* ---- sparkles / confetti ---- */

  function spawnBurst(x, y, palette) {
    const count = reduceMotion ? 18 : W < 620 ? 46 : 76;

    rings.push({ x, y: y + 4, r0: 12, r1: rand(118, 170), age: 0, delay: 0, dur: 0.66, color: "rgba(255,224,166,0.85)", width: 2.6 });
    rings.push({ x, y: y + 4, r0: 6, r1: rand(76, 118), age: 0, delay: 0.08, dur: 0.58, color: "rgba(255,255,255,0.6)", width: 1.6 });

    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.45;
      const speed = rand(210, 730);
      const roll = Math.random();
      const type = roll < 0.43 ? "rect" : roll < 0.72 ? "circle" : roll < 0.9 ? "star" : "strip";
      const size = type === "rect" ? rand(4.2, 8.6) : type === "circle" ? rand(2.1, 4.8) : type === "star" ? rand(5, 11) : rand(3, 4.8);

      particles.push({
        type,
        x: x + rand(-11, 11),
        y: y + rand(-12, 10),
        vx: Math.cos(angle) * speed + rand(-70, 70),
        vy: Math.sin(angle) * speed - rand(0, 80),
        gravity: rand(620, 880),
        drag: rand(0.982, 0.994),
        size,
        aspect: rand(1.45, 2.4),
        color: pick(palette),
        rot: rand(0, TAU),
        vr: rand(-9, 9),
        age: 0,
        life: rand(1.25, 2.65),
        wobble: rand(0, TAU),
        wobbleSpeed: rand(5, 11),
        glow: type === "circle" || type === "star" ? Math.random() < 0.65 : false,
      });
    }

    if (particles.length > 520) particles.splice(0, particles.length - 520);
    fxNeedsStaticFrame = true;
  }

  function drawMotes(time) {
    if (!fxCtx || !sceneEl || motes.length === 0) return;
    const rect = sceneEl.getBoundingClientRect();
    if (rect.bottom < -60 || rect.top > H + 60) return;

    fxCtx.save();
    fxCtx.globalCompositeOperation = "lighter";
    for (const mote of motes) {
      const x = rect.left + rect.width * mote.fx + Math.sin(time * mote.speed + mote.phase) * mote.ampX;
      const y = rect.top + rect.height * mote.fy + Math.cos(time * mote.speed * 0.8 + mote.phase * 1.7) * mote.ampY;
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;

      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * mote.speed * 2.1 + mote.phase * 2.3));
      const color = mote.tint === "cool" ? "#bfe4ff" : "#ffd791";
      fxCtx.fillStyle = color;
      fxCtx.globalAlpha = pulse * 0.16;
      fxCtx.beginPath();
      fxCtx.arc(x, y, mote.size * 3.4, 0, TAU);
      fxCtx.fill();
      fxCtx.globalAlpha = pulse * 0.8;
      fxCtx.beginPath();
      fxCtx.arc(x, y, mote.size, 0, TAU);
      fxCtx.fill();
    }
    fxCtx.restore();
  }

  function drawFx(time, dt) {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, W, H);
    drawMotes(time);

    // expanding rings (first 2.4px feels like a soft pop)
    for (const ring of rings) {
      if (ring.delay > 0) {
        ring.delay -= dt;
        if (ring.delay > 0) continue;
      }
      ring.age += dt;
      const k = ring.age / ring.dur;
      if (k >= 1) continue;
      const eased = 1 - Math.pow(1 - k, 3);
      const radius = ring.r0 + (ring.r1 - ring.r0) * eased;
      fxCtx.save();
      fxCtx.globalCompositeOperation = "lighter";
      fxCtx.globalAlpha = (1 - k) * 0.8;
      fxCtx.strokeStyle = ring.color;
      fxCtx.lineWidth = ring.width * (1 - k * 0.55);
      fxCtx.beginPath();
      fxCtx.arc(ring.x, ring.y, radius, 0, TAU);
      fxCtx.stroke();
      fxCtx.restore();
    }
    rings = rings.filter((ring) => ring.age < ring.dur);

    // confetti + sparks
    for (const p of particles) {
      const dragFactor = Math.pow(p.drag, dt * 60);
      p.vx *= dragFactor;
      p.vy = p.vy * dragFactor + p.gravity * dt;
      p.x += (p.vx + Math.sin(p.age * p.wobbleSpeed + p.wobble) * 20) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.age += dt;
      if (p.age >= p.life) continue;

      const remaining = p.age / p.life;
      const alpha = remaining > 0.7 ? Math.max(0, (1 - remaining) / 0.3) : 1;
      if (alpha <= 0) continue;

      fxCtx.save();
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.globalAlpha = alpha * 0.95;
      fxCtx.fillStyle = p.color;

      if (p.type === "circle") {
        if (p.glow) {
          fxCtx.globalCompositeOperation = "lighter";
          fxCtx.globalAlpha = alpha * 0.2;
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size * 2.8, 0, TAU);
          fxCtx.fill();
          fxCtx.globalAlpha = alpha * 0.95;
        }
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size, 0, TAU);
        fxCtx.fill();
      } else if (p.type === "star") {
        fxCtx.globalCompositeOperation = "lighter";
        const size = p.size * (0.82 + 0.18 * Math.sin(p.age * 9 + p.wobble));
        drawFourPointStar(fxCtx, size);
      } else if (p.type === "strip") {
        fxCtx.beginPath();
        if (typeof fxCtx.roundRect === "function") {
          fxCtx.roundRect(-p.size / 2, (-p.size * p.aspect * 1.5) / 2, p.size, p.size * p.aspect * 1.5, p.size / 2);
        } else {
          fxCtx.rect(-p.size / 2, (-p.size * p.aspect * 1.5) / 2, p.size, p.size * p.aspect * 1.5);
        }
        fxCtx.fill();
      } else {
        // fluttering paper rectangle
        fxCtx.scale(Math.cos(p.age * p.wobbleSpeed * 1.25 + p.wobble) * 0.75 + 0.25, 1);
        fxCtx.fillRect(-p.size / 2, -(p.size * p.aspect) / 2, p.size, p.size * p.aspect);
      }

      fxCtx.restore();
    }
    particles = particles.filter((p) => p.age < p.life);

    if (reduceMotion && particles.length === 0 && rings.length === 0) {
      fxNeedsStaticFrame = false;
    }
  }

  /* ---- animation heartbeat ---- */

  function frame(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.034);
    lastFrame = now;

    if (!reduceMotion) {
      ambientTime += dt;
      drawSky(ambientTime, dt);
      drawFx(ambientTime, dt);
    } else if (fxNeedsStaticFrame) {
      drawFx(0, dt);
    }

    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     7. Boot
     ------------------------------------------------------------------------ */

  function init() {
    buildLandscape();
    buildTree();
    buildGifts();
    prepareBurst();
    initSound();

    const giftsLayer = $("#gifts");
    if (giftsLayer) {
      giftsLayer.addEventListener("click", (event) => {
        const gift = event.target.closest(".gift");
        if (!gift) return;
        const index = Number(gift.dataset.gift);
        if (Number.isNaN(index)) return;
        unwrapGift(gift, Number(index));
      });
    }

    resizeCanvases();
    window.addEventListener("resize", resizeCanvases);
    window.addEventListener("orientationchange", () => window.setTimeout(resizeCanvases, 150));

    const handleMotionChange = (event) => {
      reduceMotion = event.matches;
      reduceBurst = event.matches;
      nextShootingAt = ambientTime + 6;
      fxNeedsStaticFrame = true;
      if (reduceMotion) drawSky(0, 0);
    };
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleMotionChange);
    } else if (typeof motionQuery.addListener === "function") {
      motionQuery.addListener(handleMotionChange);
    }

    lastFrame = performance.now();
    window.requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
