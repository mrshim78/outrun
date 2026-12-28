/**
 * OUTRUN '86 — Seamless Pre-rendered City & Coastal Parallax Panoramas
 *
 * Pre-renders authentic 1986 Sega OutRun-style panoramic horizons for each
 * destination so scrolling is 100% pixel-smooth (zero jitter/snapping) and
 * instantly recognizable:
 *   1. Miami Beach (Art Deco pastel skyline, billowing cumulus clouds, turquoise Atlantic & sailboats)
 *   2. Santa Monica / LA (Hollywood Hills + HOLLYWOOD sign, LA skyline, Santa Monica Pier & Ferris wheel)
 *   3. Las Vegas Strip (Mojave desert mesas, glowing 80s Vegas casino skyline & searchlights)
 *   4. San Francisco Bay (Golden Gate Bridge, Transamerica Pyramid & SF skyline over golden bay)
 *   5. Monaco Riviera (Mediterranean cliffs, Monte Carlo casino dome, terracotta villas & yachts)
 *   6. Tokyo Bay (Glowing Tokyo Tower, Shuto bay bridge & 80s neon skyscraper skyline)
 */

const PANO_W = 1600;
const PANO_H = 260;

function makeLayer(drawFn) {
  const c = document.createElement('canvas');
  c.width = PANO_W;
  c.height = PANO_H;
  const ctx = c.getContext('2d');
  drawFn(ctx, PANO_W, PANO_H);
  return c;
}

// Helper for seamless horizontal wrapping of a landmark/building
function drawWrapped(ctx, x, drawAt) {
  drawAt(x);
  if (x < 260) drawAt(x + PANO_W);
  if (x > PANO_W - 260) drawAt(x - PANO_W);
}

// Classic 1986 Sega OutRun puffy cumulus cloud bank along the horizon
function drawCloudBank(ctx, w, h, baseY, topColor, shadeColor, count = 16) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const cx = (i / count) * w;
    const r = 34 + Math.sin(i * 2.1) * 16 + Math.cos(i * 3.7) * 10;
    const cy = baseY - r * 0.42 - (i % 3) * 10;
    drawWrapped(ctx, cx, (x) => {
      // Soft cloud underside
      ctx.fillStyle = shadeColor;
      ctx.beginPath();
      ctx.arc(x, cy + 7, r * 1.05, 0, Math.PI * 2);
      ctx.arc(x + r * 0.72, cy + 12, r * 0.78, 0, Math.PI * 2);
      ctx.arc(x - r * 0.72, cy + 12, r * 0.76, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit bright cloud tops
      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.arc(x, cy, r, 0, Math.PI * 2);
      ctx.arc(x + r * 0.65, cy + 7, r * 0.72, 0, Math.PI * 2);
      ctx.arc(x - r * 0.65, cy + 8, r * 0.70, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

function drawSailboat(ctx, x, waterY, scale = 1) {
  ctx.save();
  ctx.translate(x, waterY);
  ctx.scale(scale, scale);
  // Hull
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(7, 4);
  ctx.lineTo(-7, 4);
  ctx.closePath();
  ctx.fill();
  // Main sail
  ctx.fillStyle = '#fff9f0';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(9, -2);
  ctx.lineTo(0, -2);
  ctx.closePath();
  ctx.fill();
  // Accent jib sail
  ctx.fillStyle = '#ff6b9d';
  ctx.beginPath();
  ctx.moveTo(-1, -17);
  ctx.lineTo(-8, -2);
  ctx.lineTo(-1, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBuilding(ctx, x, baseY, bw, bh, bodyColor, sideColor, winColor, opts = {}) {
  ctx.fillStyle = bodyColor;
  ctx.fillRect(x, baseY - bh, bw, bh);

  // Shaded side face for crisp 3D arcade depth
  ctx.fillStyle = sideColor;
  ctx.fillRect(x + bw * 0.72, baseY - bh, bw * 0.28, bh);

  // Optional Art Deco stepped crown or spire
  if (opts.crown) {
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + bw * 0.16, baseY - bh - 10, bw * 0.68, 10);
    ctx.fillRect(x + bw * 0.34, baseY - bh - 18, bw * 0.32, 8);
  }
  if (opts.accentStripe) {
    ctx.fillStyle = opts.accentStripe;
    ctx.fillRect(x, baseY - bh + 5, bw * 0.72, 4);
  }
  if (opts.spire) {
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + bw * 0.47, baseY - bh - 24, 3, 24);
  }

  // Crisp window grid
  if (winColor) {
    ctx.fillStyle = winColor;
    const cols = Math.max(2, Math.floor((bw * 0.64) / 8));
    const stepX = (bw * 0.62) / cols;
    for (let wy = baseY - bh + 12; wy < baseY - 8; wy += 9) {
      for (let c = 0; c < cols; c++) {
        if (opts.litNoise && ((Math.floor(x + wy * 7 + c * 13) % 5) === 0)) continue;
        ctx.fillRect(x + 4 + c * stepX, wy, Math.max(2, stepX - 3), 4);
      }
    }
  }
}

/* ==========================================================================
   1. MIAMI BEACH (Sunny South Beach / OutRun Coconut Beach Classic)
   ========================================================================== */
function buildMiamiBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    // Classic Sega OutRun towering sunlit cumulus cloud bank
    drawCloudBank(ctx, w, h, h - 38, '#ffffff', '#c5e8ff', 18);

    // Distant sunny Miami bayfront high-rise skyline cluster (wraps smoothly)
    const towers = [
      { x: 110, bw: 32, bh: 74, c: '#eef7ff', s: '#bdd8f2', a: '#ff70a6', crown: true },
      { x: 146, bw: 44, bh: 108, c: '#ffffff', s: '#c7dff5', a: '#3de0d0', crown: true },
      { x: 194, bw: 36, bh: 88, c: '#ffe8ef', s: '#e0b8c9', a: '#ff8e53' },
      { x: 234, bw: 50, bh: 122, c: '#f5fbff', s: '#b7d4ef', a: '#ff4d94', spire: true },
      { x: 288, bw: 34, bh: 78, c: '#dffaf6', s: '#a4d9d1', a: '#ff6b9d', crown: true },
      { x: 326, bw: 38, bh: 92, c: '#ffffff', s: '#c2daf2', a: '#ffd166' },
      { x: 368, bw: 28, bh: 62, c: '#fff1d9', s: '#dec7a2', a: '#3de0d0' },

      // Second oceanfront hotel cluster (Miami Beach Deco strip)
      { x: 860, bw: 46, bh: 96, c: '#fff5f8', s: '#e3c0cc', a: '#ff5c8a', crown: true },
      { x: 910, bw: 56, bh: 116, c: '#ffffff', s: '#bdd8f2', a: '#2dd4bf', crown: true },
      { x: 970, bw: 38, bh: 84, c: '#e3faf8', s: '#a6d6d0', a: '#ff9248' },
      { x: 1012, bw: 42, bh: 102, c: '#ffffff', s: '#bfd8f0', a: '#ff4d94', spire: true },
      { x: 1058, bw: 34, bh: 70, c: '#fff4d4', s: '#dfd0a2', a: '#38bdf8' },
    ];
    for (const t of towers) {
      drawWrapped(ctx, t.x, (x) =>
        drawBuilding(ctx, x, h - 22, t.bw, t.bh, t.c, t.s, 'rgba(56, 152, 224, 0.45)', {
          crown: t.crown,
          spire: t.spire,
          accentStripe: t.a,
        })
      );
    }

    // Distant tropical green barrier island / tree line at horizon
    ctx.fillStyle = '#259e6b';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 40) {
      const th = 22 + Math.sin(x * 0.012) * 8 + Math.cos(x * 0.031) * 5;
      ctx.lineTo(x, h - th);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  });

  const near = makeLayer((ctx, w, h) => {
    // Sparkling turquoise Atlantic ocean strip
    const seaGrad = ctx.createLinearGradient(0, h - 38, 0, h);
    seaGrad.addColorStop(0, '#00a8e8');
    seaGrad.addColorStop(0.55, '#00c4d4');
    seaGrad.addColorStop(1, '#5de8dc');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, h - 36, w, 36);

    // Sunlit shimmering wave glints
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 65; i++) {
      const wx = (i * 29 + (i % 4) * 11) % w;
      const wy = h - 32 + (i % 5) * 6;
      ctx.fillRect(wx, wy, 12 + (i % 3) * 8, 2);
    }

    // White sailboats cruising Miami coast
    drawSailboat(ctx, 510, h - 24, 0.9);
    drawSailboat(ctx, 640, h - 20, 1.15);
    drawSailboat(ctx, 1260, h - 25, 0.85);
    drawSailboat(ctx, 1410, h - 19, 1.1);

    // Feathered palm silhouettes along distant Miami shoreline
    for (const [bx, lean] of [[80, 1], [115, -1], [395, 1], [420, -1], [825, 1], [1110, -1], [1145, 1]]) {
      const topX = bx + lean * 5;
      const topY = h - 50;
      ctx.strokeStyle = '#3d2817';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, h - 28);
      ctx.quadraticCurveTo(bx + lean * 2, h - 40, topX, topY);
      ctx.stroke();
      ctx.strokeStyle = '#187d4e';
      ctx.lineWidth = 2;
      for (const a of [-2.7, -2.1, -1.4, -0.7, -0.1, 0.4]) {
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(topX + Math.cos(a) * 8, topY + Math.sin(a) * 8 - 3, topX + Math.cos(a) * 14, topY + Math.sin(a) * 12 + 5);
        ctx.stroke();
      }
    }
  });

  return { far, near };
}

/* ==========================================================================
   2. SANTA MONICA / LOS ANGELES (California Pacific Coast)
   ========================================================================== */
function buildSantaMonicaBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    drawCloudBank(ctx, w, h, h - 54, '#fffaf0', '#ffdcb8', 14);

    // Warm golden Santa Monica Mountains / Hollywood Hills
    const hillGrad = ctx.createLinearGradient(0, h - 135, 0, h);
    hillGrad.addColorStop(0, '#7c6fa8');
    hillGrad.addColorStop(0.65, '#9e7c8c');
    hillGrad.addColorStop(1, '#688c66');
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 25) {
      const y = h - 55 - Math.sin(x * Math.PI * 2 / w * 2) * 34 - Math.cos(x * Math.PI * 2 / w * 5) * 16;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Iconic HOLLYWOOD sign on the hills!
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 13px Arial Black, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('HOLLYWOOD', 360, h - 76);
    ctx.restore();

    // Downtown LA high-rise cluster in golden haze
    const laTowers = [
      { x: 760, bw: 32, bh: 82 },
      { x: 796, bw: 44, bh: 118, crown: true },
      { x: 844, bw: 38, bh: 94 },
      { x: 886, bw: 48, bh: 130, spire: true },
      { x: 938, bw: 36, bh: 90 },
      { x: 978, bw: 30, bh: 72 },
    ];
    for (const t of laTowers) {
      drawBuilding(ctx, t.x, h - 22, t.bw, t.bh, '#d7dceb', '#9ca9c4', 'rgba(255, 240, 190, 0.5)', {
        crown: t.crown,
        spire: t.spire,
      });
    }
  });

  const near = makeLayer((ctx, w, h) => {
    // Pacific Ocean
    const sea = ctx.createLinearGradient(0, h - 34, 0, h);
    sea.addColorStop(0, '#1e88c9');
    sea.addColorStop(1, '#3ec7d6');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h - 32, w, 32);

    // Santa Monica Pier + Ferris Wheel!
    const px = 1180;
    // Wooden pier deck & pilings
    ctx.fillStyle = '#755038';
    ctx.fillRect(px - 90, h - 34, 210, 7);
    for (let x = px - 82; x <= px + 112; x += 22) {
      ctx.fillRect(x, h - 28, 4, 24);
    }
    // Iconic Pacific Wheel Ferris Wheel
    const fx = px + 36;
    const fy = h - 78;
    const fr = 36;
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#ff4d88' : '#3bf0ff';
      ctx.fillRect(fx + Math.cos(a) * fr - 3, fy + Math.sin(a) * fr - 3, 6, 6);
    }
    // Support A-frame
    ctx.strokeStyle = '#e8edf7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx - 18, h - 34);
    ctx.lineTo(fx, fy);
    ctx.lineTo(fx + 18, h - 34);
    ctx.stroke();

    // Sunlit wave glints & sailboat
    ctx.fillStyle = 'rgba(255, 244, 196, 0.7)';
    for (let i = 0; i < 45; i++) {
      ctx.fillRect((i * 37) % w, h - 26 + (i % 4) * 5, 16, 2);
    }
    drawSailboat(ctx, 210, h - 22, 1.0);
    drawSailboat(ctx, 1460, h - 20, 0.9);
  });

  return { far, near };
}

/* ==========================================================================
   3. LAS VEGAS STRIP (Mojave Desert Sunset & Classic 80s Casinos)
   ========================================================================== */
function buildLasVegasBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    // Red-rock Mojave mountain silhouette
    const mGrad = ctx.createLinearGradient(0, h - 130, 0, h);
    mGrad.addColorStop(0, '#782c4f');
    mGrad.addColorStop(0.6, '#a6433e');
    mGrad.addColorStop(1, '#5c2329');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 40) {
      const mesa = Math.floor((Math.sin(x * Math.PI * 2 / w * 3) + 1) * 1.5);
      const mh = 42 + mesa * 22 + Math.cos(x * Math.PI * 2 / w * 7) * 10;
      ctx.lineTo(x, h - mh);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Sweeping Vegas spotlight beams into the dusk sky
    ctx.save();
    for (const sx of [420, 620, 1120]) {
      const beam = ctx.createLinearGradient(sx, h - 20, sx + 45, 20);
      beam.addColorStop(0, 'rgba(255, 224, 112, 0.24)');
      beam.addColorStop(1, 'rgba(255, 224, 112, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx - 6, h - 20);
      ctx.lineTo(sx + 6, h - 20);
      ctx.lineTo(sx + 65, 16);
      ctx.lineTo(sx + 20, 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });

  const near = makeLayer((ctx, w, h) => {
    // Classic glowing 1980s Vegas Strip skyline & casino towers!
    const hotels = [
      { x: 260, bw: 56, bh: 92, c: '#3a1b4a', s: '#240f33', w: '#ffd447', a: '#ff3b9a', crown: true },
      { x: 322, bw: 44, bh: 118, c: '#472154', s: '#291138', w: '#3bf0ff', a: '#ffd447', spire: true },
      { x: 372, bw: 68, bh: 82, c: '#542449', s: '#33122f', w: '#ffba42', a: '#ff5252' },
      { x: 446, bw: 50, bh: 132, c: '#361a4d', s: '#1e0c30', w: '#ffe066', a: '#3bf0ff', crown: true },
      { x: 502, bw: 42, bh: 96, c: '#4a1f4f', s: '#2b0f33', w: '#ff70a6', a: '#ffd447' },

      // Second Strip cluster
      { x: 960, bw: 60, bh: 102, c: '#3d1c4c', s: '#220d30', w: '#ffd447', a: '#3bf0ff', crown: true },
      { x: 1028, bw: 48, bh: 128, c: '#4d2252', s: '#2b1033', w: '#ff8c37', a: '#ff3b9a', spire: true },
      { x: 1084, bw: 64, bh: 86, c: '#3b1b47', s: '#220e2e', w: '#3bf0ff', a: '#ffd447' },
      { x: 1154, bw: 44, bh: 108, c: '#52224d', s: '#2f1130', w: '#ffe066', a: '#ff427b' },
    ];
    for (const b of hotels) {
      drawWrapped(ctx, b.x, (x) =>
        drawBuilding(ctx, x, h - 10, b.bw, b.bh, b.c, b.s, b.w, {
          crown: b.crown,
          spire: b.spire,
          accentStripe: b.a,
          litNoise: true,
        })
      );
    }

    // Glowing golden-pink desert horizon mist line
    const stripGlow = ctx.createLinearGradient(0, h - 28, 0, h);
    stripGlow.addColorStop(0, 'rgba(255, 168, 76, 0)');
    stripGlow.addColorStop(1, 'rgba(255, 140, 55, 0.35)');
    ctx.fillStyle = stripGlow;
    ctx.fillRect(0, h - 28, w, 28);
  });

  return { far, near };
}

/* ==========================================================================
   4. SAN FRANCISCO BAY (Golden Gate Bridge & Transamerica Pyramid)
   ========================================================================== */
function buildSanFranciscoBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    drawCloudBank(ctx, w, h, h - 60, '#ffd8b0', '#cc7a8c', 12);

    // Marin Headlands & SF Bay hills
    ctx.fillStyle = '#4e3c78';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 32) {
      const y = h - 46 - Math.sin(x * Math.PI * 2 / w * 2 + 1) * 28 - Math.cos(x * Math.PI * 2 / w * 4) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // San Francisco Downtown Skyline + unmistakable Transamerica Pyramid!
    const sx = 980;
    drawBuilding(ctx, sx - 88, h - 28, 32, 74, '#3a2d66', '#261d4a', '#ffe399', { litNoise: true });
    drawBuilding(ctx, sx - 52, h - 28, 40, 102, '#433473', '#2a2052', '#ffd166', { litNoise: true });
    // Iconic Transamerica Pyramid
    ctx.fillStyle = '#e8d8e6';
    ctx.beginPath();
    ctx.moveTo(sx + 18, h - 166);
    ctx.lineTo(sx + 42, h - 28);
    ctx.lineTo(sx - 6, h - 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9d8fb8';
    ctx.beginPath();
    ctx.moveTo(sx + 18, h - 166);
    ctx.lineTo(sx + 42, h - 28);
    ctx.lineTo(sx + 20, h - 28);
    ctx.closePath();
    ctx.fill();
    drawBuilding(ctx, sx + 48, h - 28, 36, 92, '#3d2f6b', '#261d4a', '#ffe399', { litNoise: true });
    drawBuilding(ctx, sx + 88, h - 28, 44, 112, '#473678', '#2d2154', '#ffd166', { litNoise: true });
    drawBuilding(ctx, sx + 136, h - 28, 30, 68, '#3a2d66', '#261d4a', '#ffe399', { litNoise: true });
  });

  const near = makeLayer((ctx, w, h) => {
    // Shimmering sunset SF Bay water
    const bay = ctx.createLinearGradient(0, h - 34, 0, h);
    bay.addColorStop(0, '#443270');
    bay.addColorStop(0.5, '#6b3e7c');
    bay.addColorStop(1, '#b85c7e');
    ctx.fillStyle = bay;
    ctx.fillRect(0, h - 34, w, 34);

    // ICONIC GOLDEN GATE BRIDGE (International Orange!)
    const t1 = 280;
    const t2 = 590;
    const deckY = h - 46;
    const topY = h - 154;

    // Suspension main cables
    ctx.strokeStyle = '#d94836';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(t1 - 160, deckY);
    ctx.quadraticCurveTo(t1 - 70, deckY - 12, t1, topY + 6);
    ctx.quadraticCurveTo((t1 + t2) * 0.5, deckY + 6, t2, topY + 6);
    ctx.quadraticCurveTo(t2 + 70, deckY - 12, t2 + 160, deckY);
    ctx.stroke();

    // Vertical suspender cables
    ctx.strokeStyle = 'rgba(235, 96, 70, 0.65)';
    ctx.lineWidth = 1.2;
    for (let x = t1 - 120; x <= t2 + 120; x += 14) {
      let cy = deckY;
      if (x >= t1 && x <= t2) {
        const u = (x - t1) / (t2 - t1);
        cy = topY + 6 + 4 * u * (1 - u) * (deckY - topY - 16);
      } else if (x < t1) {
        const u = (x - (t1 - 160)) / 160;
        cy = deckY - u * u * (deckY - topY - 6);
      } else {
        const u = ((t2 + 160) - x) / 160;
        cy = deckY - u * u * (deckY - topY - 6);
      }
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(x, deckY);
      ctx.stroke();
    }

    // Bridge road deck
    ctx.fillStyle = '#c43b2b';
    ctx.fillRect(t1 - 180, deckY, (t2 - t1) + 360, 6);

    // Twin Art Deco Bridge Towers
    for (const tx of [t1, t2]) {
      ctx.fillStyle = '#e04834';
      ctx.fillRect(tx - 10, topY, 6, h - 22 - topY);
      ctx.fillRect(tx + 4, topY, 6, h - 22 - topY);
      // Cross braces
      ctx.fillRect(tx - 10, topY + 8, 20, 6);
      ctx.fillRect(tx - 10, topY + 34, 20, 6);
      ctx.fillRect(tx - 10, topY + 62, 20, 6);
      ctx.fillRect(tx - 10, topY + 90, 20, 6);
    }

    // Golden sunset water reflections
    ctx.fillStyle = 'rgba(255, 204, 128, 0.55)';
    for (let i = 0; i < 50; i++) {
      ctx.fillRect((i * 33) % w, h - 28 + (i % 4) * 6, 18, 2);
    }
  });

  return { far, near };
}

/* ==========================================================================
   5. MONACO RIVIERA (Mediterranean Cliffs, Casino Dome & Luxury Harbor)
   ========================================================================== */
function buildMonacoBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    // Dramatic Riviera limestone cliffs rising above Monte Carlo
    const cliffGrad = ctx.createLinearGradient(0, h - 145, 0, h);
    cliffGrad.addColorStop(0, '#3e2d6e');
    cliffGrad.addColorStop(0.55, '#663f7d');
    cliffGrad.addColorStop(1, '#2a2252');
    ctx.fillStyle = cliffGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 28) {
      const y = h - 68 - Math.sin(x * Math.PI * 2 / w * 2) * 38 - Math.cos(x * Math.PI * 2 / w * 6) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Twinkling hillside Riviera villa lights
    ctx.fillStyle = '#ffe599';
    for (let i = 0; i < 90; i++) {
      const lx = (i * 47) % w;
      const ly = h - 32 - (i * 19) % 52;
      ctx.fillRect(lx, ly, 2.5, 2);
    }
  });

  const near = makeLayer((ctx, w, h) => {
    // Terraced Monte Carlo grand hotels & Belle Époque Casino Dome!
    const mx = 420;
    // Grand Casino building
    ctx.fillStyle = '#f2dec2';
    ctx.fillRect(mx - 65, h - 72, 130, 44);
    ctx.fillStyle = '#5eb09c'; // Verdigris copper dome
    ctx.beginPath();
    ctx.arc(mx, h - 72, 26, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx - 42, h - 72, 14, Math.PI, 0);
    ctx.arc(mx + 42, h - 72, 14, Math.PI, 0);
    ctx.fill();
    // Glowing arched windows
    ctx.fillStyle = '#ffd452';
    for (let wx = mx - 54; wx <= mx + 46; wx += 14) {
      ctx.fillRect(wx, h - 58, 7, 14);
    }

    // Luxury Riviera waterfront towers
    const hotels = [
      { x: 180, bw: 46, bh: 68, c: '#ebd6c3', s: '#b59d8d' },
      { x: 232, bw: 54, bh: 84, c: '#f5e4d2', s: '#bfaa98' },
      { x: 292, bw: 40, bh: 62, c: '#e8c4b8', s: '#b08b82' },
      { x: 1080, bw: 52, bh: 88, c: '#f2dec2', s: '#b8a28a' },
      { x: 1138, bw: 60, bh: 74, c: '#ebd0c4', s: '#b39589' },
      { x: 1204, bw: 44, bh: 94, c: '#f5e6d6', s: '#bfac9b' },
    ];
    for (const b of hotels) {
      drawBuilding(ctx, b.x, h - 26, b.bw, b.bh, b.c, b.s, '#ffe27a', { litNoise: true });
    }

    // Deep Mediterranean Harbor water
    const sea = ctx.createLinearGradient(0, h - 28, 0, h);
    sea.addColorStop(0, '#1e2c6b');
    sea.addColorStop(1, '#324ea3');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h - 28, w, 28);

    // White luxury yachts in Monte Carlo harbor
    for (const yx of [640, 720, 810, 1340, 1430]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(yx - 16, h - 18);
      ctx.lineTo(yx + 18, h - 18);
      ctx.lineTo(yx + 12, h - 12);
      ctx.lineTo(yx - 14, h - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(yx - 8, h - 23, 14, 5);
      ctx.fillStyle = '#ffd447';
      ctx.fillRect(yx - 6, h - 22, 10, 2);
    }
  });

  return { far, near };
}

/* ==========================================================================
   6. TOKYO BAY (Shuto Expressway Midnight, Tokyo Tower & Bay Skyline)
   ========================================================================== */
function buildTokyoBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    // Distant dense Tokyo metropolis high-rises
    for (let i = 0; i < 34; i++) {
      const bx = i * 47;
      const bh = 42 + ((i * 37) % 72);
      const bw = 34 + (i % 3) * 8;
      drawBuilding(ctx, bx, h - 24, bw, bh, '#161b3d', '#0d1029',
        i % 3 === 0 ? 'rgba(59, 240, 255, 0.55)' : 'rgba(255, 214, 112, 0.55)',
        { litNoise: true }
      );
    }

    // UNMISTAKABLE RED-AND-WHITE TOKYO TOWER!
    const tx = 540;
    const baseY = h - 24;
    const tipY = h - 188;
    // Lattice legs
    ctx.strokeStyle = '#ff3b3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx - 32, baseY);
    ctx.quadraticCurveTo(tx - 10, baseY - 70, tx - 3, tipY + 26);
    ctx.lineTo(tx + 3, tipY + 26);
    ctx.quadraticCurveTo(tx + 10, baseY - 70, tx + 32, baseY);
    ctx.stroke();

    // Red & white alternating tower bands
    const bands = [
      { y: baseY - 30, w: 40, c: '#ff3b3b' },
      { y: baseY - 56, w: 28, c: '#ffffff' },
      { y: baseY - 82, w: 22, c: '#ff3b3b' },
      { y: baseY - 108, w: 16, c: '#ffffff' },
      { y: baseY - 134, w: 11, c: '#ff3b3b' },
    ];
    for (const b of bands) {
      ctx.fillStyle = b.c;
      ctx.fillRect(tx - b.w * 0.5, b.y, b.w, 12);
    }
    // Main observation deck & spire
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(tx - 18, baseY - 94, 36, 9);
    ctx.fillStyle = '#ff3b3b';
    ctx.fillRect(tx - 2, tipY, 4, 32);
    // Red beacon light at peak
    ctx.fillStyle = '#ff5e78';
    ctx.beginPath();
    ctx.arc(tx, tipY, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  const near = makeLayer((ctx, w, h) => {
    // Tokyo Bay water
    const bay = ctx.createLinearGradient(0, h - 30, 0, h);
    bay.addColorStop(0, '#0b1433');
    bay.addColorStop(1, '#162857');
    ctx.fillStyle = bay;
    ctx.fillRect(0, h - 30, w, 30);

    // Illuminated Rainbow Bridge spanning Tokyo Bay
    const b1 = 1040;
    const b2 = 1320;
    const deckY = h - 42;
    const topY = h - 118;

    ctx.strokeStyle = '#c8e4ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(b1 - 110, deckY);
    ctx.quadraticCurveTo(b1 - 45, deckY - 6, b1, topY + 6);
    ctx.quadraticCurveTo((b1 + b2) * 0.5, deckY + 4, b2, topY + 6);
    ctx.quadraticCurveTo(b2 + 45, deckY - 6, b2 + 110, deckY);
    ctx.stroke();

    // Glowing white bridge towers
    ctx.fillStyle = '#dceeff';
    for (const bx of [b1, b2]) {
      ctx.fillRect(bx - 7, topY, 4, h - 22 - topY);
      ctx.fillRect(bx + 3, topY, 4, h - 22 - topY);
      ctx.fillRect(bx - 7, topY + 12, 14, 4);
      ctx.fillRect(bx - 7, topY + 38, 14, 4);
    }
    // Illuminated expressway deck
    ctx.fillStyle = '#3bf0ff';
    ctx.fillRect(b1 - 130, deckY, (b2 - b1) + 260, 4);

    // Shimmering neon city reflections on dark bay water
    for (let i = 0; i < 65; i++) {
      const rx = (i * 27) % w;
      const ry = h - 26 + (i % 5) * 5;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(59, 240, 255, 0.5)' : i % 3 === 1 ? 'rgba(255, 59, 154, 0.45)' : 'rgba(255, 220, 112, 0.45)';
      ctx.fillRect(rx, ry, 10 + (i % 4) * 5, 2);
    }
  });

  return { far, near };
}

export function createBackdropLibrary() {
  return {
    miami: buildMiamiBackdrop(),
    santamonica: buildSantaMonicaBackdrop(),
    vegas: buildLasVegasBackdrop(),
    sanfrancisco: buildSanFranciscoBackdrop(),
    monaco: buildMonacoBackdrop(),
    tokyo: buildTokyoBackdrop(),
  };
}
