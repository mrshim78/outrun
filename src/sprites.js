/**
 * OUTRUN '86 — Pre-rendered Offscreen Sprite Library
 *
 * Pre-renders crisp roadside scenery, retro 80s billboards, road arches,
 * curve warning chevrons, and period-correct 80s traffic vehicles to offscreen
 * canvases so the 60fps pseudo-3D renderer blits them smoothly on mobile & desktop.
 */

function makeCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  return { canvas: c, w, h };
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawPalm(ctx, w, h, lean = 1, neon = false) {
  const cx = w * 0.5;
  const topX = cx + lean * 24;
  const topY = 58;

  // Trunk
  ctx.lineCap = 'round';
  ctx.strokeStyle = neon ? '#1f0b3d' : '#7b4f2b';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(cx, h - 4);
  ctx.quadraticCurveTo(cx + lean * 6, h * 0.55, topX, topY);
  ctx.stroke();

  // Trunk rings / highlights
  ctx.strokeStyle = neon ? '#ff3b9a' : '#a87143';
  ctx.lineWidth = 4;
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const rx = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * (cx + lean * 6) + t * t * topX;
    const ry = (1 - t) * (1 - t) * (h - 4) + 2 * (1 - t) * t * (h * 0.55) + t * t * topY;
    ctx.beginPath();
    ctx.moveTo(rx - 7, ry);
    ctx.lineTo(rx + 7, ry - 2);
    ctx.stroke();
  }

  // Fronds
  const frondAngles = [-2.6, -2.05, -1.45, -0.75, -0.25, 0.3, 0.85];
  for (let i = 0; i < frondAngles.length; i++) {
    const a = frondAngles[i];
    const len = 66 + (i % 2) * 12;
    const ex = topX + Math.cos(a) * len;
    const ey = topY + Math.sin(a) * len + 26;
    const mx = topX + Math.cos(a) * (len * 0.55);
    const my = topY + Math.sin(a) * (len * 0.55) - 10;

    ctx.fillStyle = neon
      ? (i % 2 === 0 ? '#180638' : '#2e0b5c')
      : (i % 2 === 0 ? '#1e8c45' : '#2eb854');
    ctx.strokeStyle = neon ? '#3bf0ff' : '#146130';
    ctx.lineWidth = neon ? 2.2 : 1.5;

    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(mx, my - 10, ex, ey);
    ctx.quadraticCurveTo(mx, my + 8, topX, topY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Coconuts
  if (!neon) {
    ctx.fillStyle = '#5c3317';
    ctx.beginPath();
    ctx.arc(topX - 6, topY + 7, 6, 0, Math.PI * 2);
    ctx.arc(topX + 6, topY + 8, 6, 0, Math.PI * 2);
    ctx.arc(topX, topY + 12, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBillboard(ctx, w, h, title, sub, bg1, bg2, accent) {
  // Twin steel posts
  ctx.fillStyle = '#4f5666';
  ctx.fillRect(36, h * 0.54, 12, h * 0.46);
  ctx.fillRect(w - 48, h * 0.54, 12, h * 0.46);

  // Frame
  ctx.fillStyle = '#e8edf7';
  roundRect(ctx, 10, 10, w - 20, h * 0.52, 8);
  ctx.fill();

  const grad = ctx.createLinearGradient(16, 16, w - 16, h * 0.56);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  roundRect(ctx, 16, 16, w - 32, h * 0.52 - 12, 5);
  ctx.fill();

  // Accent stripe
  ctx.fillStyle = accent;
  ctx.fillRect(16, h * 0.43, w - 32, 7);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 32px Impact, Arial Black, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w * 0.5, h * 0.30);

  ctx.fillStyle = accent;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(sub, w * 0.5, h * 0.40);
}

function drawArch(ctx, w, h, topText, subText, accent1, accent2, checkered = false) {
  // Left & right gantry pillars
  ctx.fillStyle = '#d4dce8';
  ctx.fillRect(12, 24, 24, h - 24);
  ctx.fillRect(w - 36, 24, 24, h - 24);
  ctx.fillStyle = '#778399';
  ctx.fillRect(28, 24, 8, h - 24);
  ctx.fillRect(w - 20, 24, 8, h - 24);

  // Overhead banner beam
  const grad = ctx.createLinearGradient(0, 12, w, 82);
  grad.addColorStop(0, accent1);
  grad.addColorStop(1, accent2);
  ctx.fillStyle = grad;
  roundRect(ctx, 6, 10, w - 12, 70, 8);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  roundRect(ctx, 10, 14, w - 20, 62, 6);
  ctx.stroke();

  if (checkered) {
    const sq = 14;
    for (let x = 16; x < w - 24; x += sq) {
      ctx.fillStyle = ((x / sq) % 2 === 0) ? '#111' : '#fff';
      ctx.fillRect(x, 16, sq, 10);
      ctx.fillStyle = ((x / sq) % 2 === 1) ? '#111' : '#fff';
      ctx.fillRect(x, 64, sq, 10);
    }
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 32px Impact, Arial Black, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(topText, w * 0.5, 48);

  if (subText) {
    ctx.fillStyle = '#fff4b0';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(subText, w * 0.5, 68);
  }
}

function drawTrafficVehicle(ctx, w, h, kind, primary, shade) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h - 8, w * 0.42, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tires
  ctx.fillStyle = '#14151c';
  roundRect(ctx, w * 0.14, h - 34, 22, 26, 4);
  ctx.fill();
  roundRect(ctx, w * 0.86 - 22, h - 34, 22, 26, 4);
  ctx.fill();

  if (kind === 'truck') {
    // Box truck body
    ctx.fillStyle = primary;
    roundRect(ctx, w * 0.15, 16, w * 0.70, h - 42, 6);
    ctx.fill();
    ctx.fillStyle = shade;
    ctx.fillRect(w * 0.15, h - 44, w * 0.70, 18);
    // Retro stripe
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(w * 0.15, 44, w * 0.70, 14);
    ctx.fillStyle = '#ffd447';
    ctx.fillRect(w * 0.15, 58, w * 0.70, 7);
    // Roll-up rear door lines
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let y = 26; y < h - 46; y += 11) {
      ctx.beginPath();
      ctx.moveTo(w * 0.20, y);
      ctx.lineTo(w * 0.80, y);
      ctx.stroke();
    }
    // Taillights
    ctx.fillStyle = '#ff2e3b';
    ctx.fillRect(w * 0.18, h - 39, 18, 9);
    ctx.fillRect(w * 0.82 - 18, h - 39, 18, 9);
  } else if (kind === 'van') {
    // Classic 80s surfer camper van
    ctx.fillStyle = '#f4f0e6';
    roundRect(ctx, w * 0.18, 22, w * 0.64, h - 48, 12);
    ctx.fill();
    ctx.fillStyle = primary;
    roundRect(ctx, w * 0.17, h * 0.50, w * 0.66, h * 0.28, 6);
    ctx.fill();
    // Rear window
    ctx.fillStyle = '#243a54';
    roundRect(ctx, w * 0.26, 32, w * 0.48, 24, 5);
    ctx.fill();
    // Bumper + lights
    ctx.fillStyle = '#d8dee8';
    roundRect(ctx, w * 0.16, h - 30, w * 0.68, 8, 3);
    ctx.fill();
    ctx.fillStyle = '#ff3040';
    ctx.fillRect(w * 0.20, h - 46, 12, 14);
    ctx.fillRect(w * 0.80 - 12, h - 46, 12, 14);
  } else if (kind === 'beetle') {
    // Classic curvy VW Bug
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(w * 0.5, h - 44, 44, Math.PI, 0);
    ctx.lineTo(w * 0.85, h - 22);
    ctx.lineTo(w * 0.15, h - 22);
    ctx.closePath();
    ctx.fill();
    // Rear window
    ctx.fillStyle = '#23364f';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h - 62, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Chrome bumper & round lights
    ctx.fillStyle = '#d4dce6';
    roundRect(ctx, w * 0.16, h - 27, w * 0.68, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#ff2d3c';
    ctx.beginPath();
    ctx.arc(w * 0.24, h - 35, 6.5, 0, Math.PI * 2);
    ctx.arc(w * 0.76, h - 35, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic boxy 80s sedan / coupe
    ctx.fillStyle = primary;
    roundRect(ctx, w * 0.13, h - 56, w * 0.74, 34, 6);
    ctx.fill();
    // Cabin
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h - 55);
    ctx.lineTo(w * 0.28, h - 82);
    ctx.lineTo(w * 0.72, h - 82);
    ctx.lineTo(w * 0.78, h - 55);
    ctx.closePath();
    ctx.fill();
    // Rear glass
    ctx.fillStyle = '#263a59';
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h - 57);
    ctx.lineTo(w * 0.31, h - 77);
    ctx.lineTo(w * 0.69, h - 77);
    ctx.lineTo(w * 0.74, h - 57);
    ctx.closePath();
    ctx.fill();
    // Bumper + taillights
    ctx.fillStyle = '#1f232e';
    ctx.fillRect(w * 0.13, h - 30, w * 0.74, 8);
    ctx.fillStyle = '#ff2a3c';
    ctx.fillRect(w * 0.17, h - 49, 22, 11);
    ctx.fillRect(w * 0.83 - 22, h - 49, 22, 11);
    ctx.fillStyle = '#ffae2b';
    ctx.fillRect(w * 0.17, h - 49, 7, 11);
    ctx.fillRect(w * 0.83 - 7, h - 49, 7, 11);
  }
}

export function createSpriteLibrary() {
  const lib = {};

  // Trees & Flora
  lib.palm = makeCanvas(190, 250, (ctx, w, h) => drawPalm(ctx, w, h, 1, false));
  lib.palm2 = makeCanvas(190, 250, (ctx, w, h) => drawPalm(ctx, w, h, -1, false));
  lib.neon_palm = makeCanvas(190, 250, (ctx, w, h) => drawPalm(ctx, w, h, 0.8, true));

  lib.cypress = makeCanvas(96, 220, (ctx, w, h) => {
    ctx.fillStyle = '#5c3c22';
    ctx.fillRect(w * 0.44, h - 34, 12, 34);
    const grad = ctx.createLinearGradient(0, 12, w, h - 30);
    grad.addColorStop(0, '#3c8f43');
    grad.addColorStop(1, '#1b4f26');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 10);
    ctx.quadraticCurveTo(w * 0.88, h * 0.58, w * 0.72, h - 28);
    ctx.lineTo(w * 0.28, h - 28);
    ctx.quadraticCurveTo(w * 0.12, h * 0.58, w * 0.5, 10);
    ctx.closePath();
    ctx.fill();
  });

  lib.pine = makeCanvas(130, 220, (ctx, w, h) => {
    ctx.fillStyle = '#4a2e1a';
    ctx.fillRect(w * 0.43, h - 32, 18, 32);
    const tiers = [
      { y: 12, bw: 58, bh: 68 },
      { y: 54, bw: 84, bh: 74 },
      { y: 102, bw: 112, bh: 88 },
    ];
    for (const t of tiers) {
      ctx.fillStyle = '#14423b';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, t.y);
      ctx.lineTo(w * 0.5 + t.bw * 0.5, t.y + t.bh);
      ctx.lineTo(w * 0.5 - t.bw * 0.5, t.y + t.bh);
      ctx.closePath();
      ctx.fill();
      // Moonlight snow tips
      ctx.fillStyle = 'rgba(210, 238, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, t.y);
      ctx.lineTo(w * 0.5 + t.bw * 0.18, t.y + t.bh * 0.34);
      ctx.lineTo(w * 0.5 - t.bw * 0.18, t.y + t.bh * 0.34);
      ctx.closePath();
      ctx.fill();
    }
  });

  lib.cactus = makeCanvas(110, 180, (ctx, w, h) => {
    ctx.fillStyle = '#2e7a42';
    ctx.strokeStyle = '#1b4f2a';
    ctx.lineWidth = 3;
    roundRect(ctx, w * 0.4, 24, 24, h - 24, 12);
    ctx.fill();
    ctx.stroke();
    // Left arm
    roundRect(ctx, w * 0.16, 62, 18, 52, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(w * 0.24, 96, 22, 16);
    // Right arm
    roundRect(ctx, w * 0.66, 48, 18, 48, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(w * 0.58, 80, 20, 16);
  });

  lib.boulder = makeCanvas(140, 96, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 10, 0, h);
    grad.addColorStop(0, '#c26f48');
    grad.addColorStop(1, '#6e3422');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(12, h - 2);
    ctx.lineTo(24, 34);
    ctx.lineTo(64, 10);
    ctx.lineTo(114, 28);
    ctx.lineTo(132, h - 2);
    ctx.closePath();
    ctx.fill();
  });

  lib.mesa_pillar = makeCanvas(160, 210, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#d96e43');
    grad.addColorStop(0.55, '#a84531');
    grad.addColorStop(1, '#632222');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(8, h);
    ctx.lineTo(28, 36);
    ctx.lineTo(44, 16);
    ctx.lineTo(118, 16);
    ctx.lineTo(134, 42);
    ctx.lineTo(152, h);
    ctx.closePath();
    ctx.fill();
    // Horizontal strata bands
    ctx.fillStyle = 'rgba(255, 200, 130, 0.22)';
    ctx.fillRect(28, 58, 104, 10);
    ctx.fillRect(20, 118, 120, 12);
  });

  // Beach & Mediterranean Props
  lib.umbrella = makeCanvas(130, 120, (ctx, w, h) => {
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.5, 42);
    ctx.stroke();
    const colors = ['#ff3b6b', '#fff', '#22b8cf', '#fff', '#ff3b6b'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 18);
      ctx.lineTo(12 + i * 21.2, 58);
      ctx.lineTo(12 + (i + 1) * 21.2, 58);
      ctx.closePath();
      ctx.fill();
    }
  });

  lib.surfboard = makeCanvas(70, 140, (ctx, w, h) => {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.55);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#3bf0ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff3b9a';
    ctx.fillRect(-5, -52, 10, 104);
    ctx.fillStyle = '#ffd447';
    ctx.fillRect(-16, -6, 32, 10);
    ctx.restore();
  });

  // Miami Art Deco Beach Cabana
  lib.cabana = makeCanvas(165, 145, (ctx, w, h) => {
    ctx.fillStyle = '#fff5f8';
    roundRect(ctx, 18, 48, 129, 97, 8);
    ctx.fill();
    // Pastel coral & mint Art Deco trim bands
    ctx.fillStyle = '#ff6b9d';
    ctx.fillRect(14, 42, 137, 12);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(18, 56, 129, 6);
    // Stepped Art Deco crown
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(42, 26, 81, 16);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(62, 16, 41, 10);
    // Striped awning & doorway
    ctx.fillStyle = '#1d4f73';
    roundRect(ctx, 56, 88, 53, 57, 6);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ff6b9d' : '#ffffff';
      ctx.fillRect(48 + i * 14, 72, 14, 18);
    }
  });

  // Classic Miami / Santa Monica Lifeguard Tower
  lib.lifeguard = makeCanvas(125, 165, (ctx, w, h) => {
    // Stilts
    ctx.strokeStyle = '#c9a679';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(28, h);
    ctx.lineTo(36, 98);
    ctx.moveTo(97, h);
    ctx.lineTo(89, 98);
    ctx.stroke();
    // Deck
    ctx.fillStyle = '#d9b88c';
    ctx.fillRect(20, 94, 85, 9);
    // Cabin in Miami turquoise & white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, 48, 65, 46);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(30, 74, 65, 20);
    // Slanted roof
    ctx.fillStyle = '#ff5c8a';
    ctx.beginPath();
    ctx.moveTo(18, 52);
    ctx.lineTo(62, 26);
    ctx.lineTo(107, 52);
    ctx.closePath();
    ctx.fill();
    // Window
    ctx.fillStyle = '#1b3d5c';
    ctx.fillRect(42, 56, 41, 15);
  });

  lib.villa = makeCanvas(160, 150, (ctx, w, h) => {
    // Terracotta Mediterranean villa
    ctx.fillStyle = '#f5e4c8';
    ctx.fillRect(20, 56, 120, 94);
    ctx.fillStyle = '#d15c36';
    ctx.beginPath();
    ctx.moveTo(10, 58);
    ctx.lineTo(80, 16);
    ctx.lineTo(150, 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#405678';
    roundRect(ctx, 40, 82, 22, 34, 10);
    ctx.fill();
    roundRect(ctx, 98, 82, 22, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#704224';
    roundRect(ctx, 69, 102, 22, 48, 10);
    ctx.fill();
  });

  lib.arch = makeCanvas(120, 170, (ctx, w, h) => {
    ctx.fillStyle = '#e8d8be';
    ctx.fillRect(14, 24, 24, h - 24);
    ctx.fillRect(w - 38, 24, 24, h - 24);
    ctx.fillRect(10, 14, w - 20, 22);
    ctx.fillStyle = '#c4a984';
    ctx.fillRect(14, 36, w - 28, 8);
  });

  lib.neon_arch = makeCanvas(130, 185, (ctx, w, h) => {
    ctx.strokeStyle = '#ff3b9a';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#ff3b9a';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(18, h);
    ctx.lineTo(18, 28);
    ctx.lineTo(w - 18, 28);
    ctx.lineTo(w - 18, h);
    ctx.stroke();
    ctx.strokeStyle = '#3bf0ff';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#3bf0ff';
    ctx.beginPath();
    ctx.moveTo(28, h);
    ctx.lineTo(28, 38);
    ctx.lineTo(w - 28, 38);
    ctx.lineTo(w - 28, h);
    ctx.stroke();
  });

  // Street Lamps
  lib.lamp = makeCanvas(80, 210, (ctx, w, h) => {
    ctx.fillStyle = '#9aa5b8';
    ctx.fillRect(w * 0.45, 28, 8, h - 28);
    ctx.fillRect(w * 0.45, 28, 30, 7);
    const glow = ctx.createRadialGradient(w * 0.8, 38, 2, w * 0.8, 38, 26);
    glow.addColorStop(0, '#fff7cc');
    glow.addColorStop(0.5, 'rgba(255, 220, 120, 0.45)');
    glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(w * 0.8, 38, 26, 0, Math.PI * 2);
    ctx.fill();
  });

  lib.lamp_neon = makeCanvas(80, 210, (ctx, w, h) => {
    ctx.fillStyle = '#2b1b4d';
    ctx.fillRect(w * 0.45, 28, 8, h - 28);
    ctx.fillStyle = '#3bf0ff';
    ctx.fillRect(w * 0.47, 36, 4, h - 42);
    const glow = ctx.createRadialGradient(w * 0.5, 24, 3, w * 0.5, 24, 28);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.4, 'rgba(255, 59, 154, 0.7)');
    glow.addColorStop(1, 'rgba(255, 59, 154, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(w * 0.5, 24, 28, 0, Math.PI * 2);
    ctx.fill();
  });

  // Retro 80s Billboards
  lib.billboard_outrun = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, "OUTRUN '86", 'COASTAL GRAND PRIX', '#191240', '#701a66', '#ffd447')
  );
  lib.billboard_synth = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, 'SYNTH FM', '88.6 • 94.2 • 101.8', '#0a1f44', '#087f8c', '#3bf0ff')
  );
  lib.billboard_testa = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, 'ROSSO OIL', 'HIGH OCTANE V12', '#7a0c16', '#cf2027', '#ffe047')
  );
  lib.billboard_turbo = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, 'TURBO 959', 'TWIN BOOST POWER', '#1b2845', '#274060', '#4dffb8')
  );
  lib.billboard_miami = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, 'MIAMI BEACH', 'SUN • PALMS • OCEAN', '#0088b8', '#ff5c93', '#fff07c')
  );
  lib.billboard_vegas = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, 'LAS VEGAS', 'FABULOUS STRIP 1986', '#4a124d', '#d9483b', '#ffd447')
  );
  lib.billboard_tokyo = makeCanvas(210, 165, (ctx, w, h) =>
    drawBillboard(ctx, w, h, 'TOKYO BAY', 'SHUTO EXPRESSWAY', '#0c1a4b', '#661a66', '#3bf0ff')
  );

  // Curve Warning Chevrons
  lib.chevron_right = makeCanvas(86, 110, (ctx, w, h) => {
    ctx.fillStyle = '#5c6473';
    ctx.fillRect(w * 0.45, 54, 8, h - 54);
    ctx.fillStyle = '#ffd447';
    roundRect(ctx, 10, 8, w - 20, 50, 6);
    ctx.fill();
    ctx.fillStyle = '#181a24';
    ctx.beginPath();
    ctx.moveTo(26, 16);
    ctx.lineTo(44, 16);
    ctx.lineTo(62, 33);
    ctx.lineTo(44, 50);
    ctx.lineTo(26, 50);
    ctx.lineTo(44, 33);
    ctx.closePath();
    ctx.fill();
  });

  lib.chevron_left = makeCanvas(86, 110, (ctx, w, h) => {
    ctx.fillStyle = '#5c6473';
    ctx.fillRect(w * 0.45, 54, 8, h - 54);
    ctx.fillStyle = '#ffd447';
    roundRect(ctx, 10, 8, w - 20, 50, 6);
    ctx.fill();
    ctx.fillStyle = '#181a24';
    ctx.beginPath();
    ctx.moveTo(60, 16);
    ctx.lineTo(42, 16);
    ctx.lineTo(24, 33);
    ctx.lineTo(42, 50);
    ctx.lineTo(60, 50);
    ctx.lineTo(42, 33);
    ctx.closePath();
    ctx.fill();
  });

  // Fork Center Island Post
  lib.fork_post = makeCanvas(64, 110, (ctx, w, h) => {
    ctx.fillStyle = '#ff8c37';
    roundRect(ctx, 20, 16, 24, h - 16, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, 34, 24, 14);
    ctx.fillRect(20, 64, 24, 14);
  });

  // Overhead Arches
  lib.start_arch = makeCanvas(380, 190, (ctx, w, h) =>
    drawArch(ctx, w, h, 'START', "OUTRUN '86 GRAND PRIX", '#e62e62', '#ff8c37', true)
  );
  lib.checkpoint_arch = makeCanvas(380, 190, (ctx, w, h) =>
    drawArch(ctx, w, h, 'CHECKPOINT', 'EXTENDED PLAY', '#0088cc', '#00c9a7', false)
  );
  lib.finish_arch = makeCanvas(400, 200, (ctx, w, h) =>
    drawArch(ctx, w, h, 'FINISH!!', 'GRAND PRIX CHECKERED FLAG', '#d91c4e', '#ffb020', true)
  );
  lib.fork_arch = makeCanvas(400, 195, (ctx, w, h) =>
    drawArch(ctx, w, h, '◀ EASY   |   HARD ▶', 'CHOOSE YOUR ROUTE', '#1e2b6b', '#7a1b68', false)
  );

  // F1-Style Grandstand with Cheering / Clapping Crowd (2 animation frames!)
  const makeGrandstand = (wavePhase) =>
    makeCanvas(260, 175, (ctx, w, h) => {
      // Concrete base & red/white F1 pit barrier wall
      ctx.fillStyle = '#d9dfe8';
      ctx.fillRect(6, h - 34, w - 12, 34);
      for (let x = 8; x < w - 16; x += 26) {
        ctx.fillStyle = ((x / 26) % 2 === 0) ? '#e62639' : '#ffffff';
        ctx.fillRect(x, h - 34, 24, 10);
      }
      // Sponsor ribbon along barrier
      ctx.fillStyle = '#151c38';
      ctx.fillRect(10, h - 22, w - 20, 16);
      ctx.fillStyle = '#ffd447';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText("OUTRUN '86  •  GRAND PRIX  •  FINISH", w * 0.5, h - 11);

      // Tiered stadium bleachers
      const rows = [
        { y: h - 54, bg: '#2c3554' },
        { y: h - 76, bg: '#374266' },
        { y: h - 98, bg: '#425078' },
      ];
      for (const r of rows) {
        ctx.fillStyle = r.bg;
        ctx.fillRect(10, r.y, w - 20, 22);
      }

      // Canopy roof & steel support posts
      ctx.fillStyle = '#8b96ab';
      ctx.fillRect(14, 26, 8, h - 58);
      ctx.fillRect(w - 22, 26, 8, h - 58);
      const roofGrad = ctx.createLinearGradient(0, 10, 0, 32);
      roofGrad.addColorStop(0, '#f5f7fc');
      roofGrad.addColorStop(1, '#c5cfdf');
      ctx.fillStyle = roofGrad;
      ctx.beginPath();
      ctx.moveTo(2, 26);
      ctx.lineTo(14, 10);
      ctx.lineTo(w - 14, 10);
      ctx.lineTo(w - 2, 26);
      ctx.closePath();
      ctx.fill();
      // Festive checkered canopy trim
      for (let x = 10; x < w - 18; x += 12) {
        ctx.fillStyle = ((x / 12) % 2 === 0) ? '#151824' : '#ffffff';
        ctx.fillRect(x, 24, 12, 6);
      }

      // Colorful cheering & clapping spectators across all 3 rows!
      const shirtColors = ['#ff3b6b', '#3bf0ff', '#ffd447', '#4dffb8', '#ff8c37', '#ffffff', '#a855f7'];
      const skinTones = ['#f5cba7', '#e0ac69', '#c68642', '#8d5524', '#fad7b8'];
      rows.forEach((r, rowIdx) => {
        for (let i = 0; i < 12; i++) {
          const px = 24 + i * 19 + (rowIdx % 2) * 5;
          const py = r.y + 18;
          const raised = ((i + rowIdx + wavePhase) % 2 === 0);
          const shirt = shirtColors[(i * 3 + rowIdx * 5) % shirtColors.length];
          const skin = skinTones[(i + rowIdx * 2) % skinTones.length];

          // Torso
          ctx.fillStyle = shirt;
          roundRect(ctx, px - 5, py - 12, 10, 11, 3);
          ctx.fill();

          // Clapping / cheering arms (alternating up/clapping between frames!)
          ctx.strokeStyle = skin;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          if (raised) {
            ctx.moveTo(px - 4, py - 10);
            ctx.lineTo(px - 8, py - 19);
            ctx.moveTo(px + 4, py - 10);
            ctx.lineTo(px + 8, py - 19);
          } else {
            ctx.moveTo(px - 4, py - 10);
            ctx.lineTo(px - 2, py - 16);
            ctx.moveTo(px + 4, py - 10);
            ctx.lineTo(px + 2, py - 16);
          }
          ctx.stroke();

          // Head
          ctx.fillStyle = skin;
          ctx.beginPath();
          ctx.arc(px, py - 16, 4.2, 0, Math.PI * 2);
          ctx.fill();

          // Occasional mini checkered flag in the crowd!
          if ((i + rowIdx) % 5 === 0) {
            const fx = px + (raised ? 8 : 4);
            const fy = py - (raised ? 24 : 20);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(fx, py - 14);
            ctx.lineTo(fx, fy - 6);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(fx, fy - 7, 10, 6);
            ctx.fillStyle = '#111';
            ctx.fillRect(fx, fy - 7, 5, 3);
            ctx.fillRect(fx + 5, fy - 4, 5, 3);
          }
        }
      });
    });

  lib.grandstand_a = makeGrandstand(0);
  lib.grandstand_b = makeGrandstand(1);

  // F1 Race Marshal waving a big Checkered Flag (2 animation frames!)
  const makeFlagMarshal = (tilt) =>
    makeCanvas(120, 145, (ctx, w, h) => {
      // Pit wall podium block
      ctx.fillStyle = '#e62639';
      roundRect(ctx, 24, h - 38, 72, 38, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(24, h - 24, 72, 10);

      // Marshal body (F1 white racing suit with red/gold stripes)
      const cx = 56;
      ctx.fillStyle = '#f4f7fc';
      roundRect(ctx, cx - 12, h - 82, 24, 44, 6);
      ctx.fill();
      ctx.fillStyle = '#e62639';
      ctx.fillRect(cx - 12, h - 68, 24, 7);

      // Helmet / Head with visor
      ctx.fillStyle = '#ffd447';
      ctx.beginPath();
      ctx.arc(cx, h - 92, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#182032';
      roundRect(ctx, cx - 8, h - 96, 16, 7, 3);
      ctx.fill();

      // Waving arm + Checkered Flag pole
      ctx.save();
      ctx.translate(cx + 10, h - 76);
      ctx.rotate(tilt);

      // Arm
      ctx.strokeStyle = '#f4f7fc';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, -18);
      ctx.stroke();

      // Flagpole
      ctx.strokeStyle = '#d4dce8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, -12);
      ctx.lineTo(18, -62);
      ctx.stroke();

      // Big Checkered Flag cloth
      const fx = 18;
      const fy = -62;
      const cols = 4;
      const rows = 3;
      const sq = 9;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#111218' : '#ffffff';
          ctx.fillRect(fx + c * sq, fy + r * sq + Math.sin(c * 0.9 + tilt * 3) * 2.5, sq, sq);
        }
      }
      ctx.restore();
    });

  lib.flag_marshal_a = makeFlagMarshal(-0.22);
  lib.flag_marshal_b = makeFlagMarshal(0.28);

  // Period-Correct 80s Traffic Cars
  lib.traffic_beetle_blue = makeCanvas(130, 110, (ctx, w, h) =>
    drawTrafficVehicle(ctx, w, h, 'beetle', '#32a8e8', '#1d76ab')
  );
  lib.traffic_beetle_mint = makeCanvas(130, 110, (ctx, w, h) =>
    drawTrafficVehicle(ctx, w, h, 'beetle', '#4ad4a0', '#2b9c72')
  );
  lib.traffic_sedan_white = makeCanvas(140, 110, (ctx, w, h) =>
    drawTrafficVehicle(ctx, w, h, 'sedan', '#e6ebf5', '#b5c0d4')
  );
  lib.traffic_sedan_orange = makeCanvas(140, 110, (ctx, w, h) =>
    drawTrafficVehicle(ctx, w, h, 'sedan', '#f07137', '#b54a1b')
  );
  lib.traffic_van = makeCanvas(145, 130, (ctx, w, h) =>
    drawTrafficVehicle(ctx, w, h, 'van', '#2eb5a7', '#1e8076')
  );
  lib.traffic_truck = makeCanvas(155, 155, (ctx, w, h) =>
    drawTrafficVehicle(ctx, w, h, 'truck', '#edf0f7', '#adb6c7')
  );

  return lib;
}

export const TRAFFIC_TYPES = [
  { sprite: 'traffic_beetle_blue', speed: 0.36, width: 0.34 },
  { sprite: 'traffic_beetle_mint', speed: 0.34, width: 0.34 },
  { sprite: 'traffic_sedan_white', speed: 0.44, width: 0.38 },
  { sprite: 'traffic_sedan_orange', speed: 0.47, width: 0.38 },
  { sprite: 'traffic_van', speed: 0.32, width: 0.40 },
  { sprite: 'traffic_truck', speed: 0.27, width: 0.44 },
];
