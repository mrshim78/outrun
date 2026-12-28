/**
 * MIATA RUN — Seamless Pre-rendered City & Coastal Parallax Panoramas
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

    // White sailboats cruising Miami coast (clean open turquoise sea — no trees in the water!)
    drawSailboat(ctx, 510, h - 24, 0.9);
    drawSailboat(ctx, 640, h - 20, 1.15);
    drawSailboat(ctx, 1260, h - 25, 0.85);
    drawSailboat(ctx, 1410, h - 19, 1.1);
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

/* ==========================================================================
   7. AMALFI COAST (Turquoise Sea Cliffs, Pastel Positano Villas & Sailboats)
   ========================================================================== */
function buildAmalfiBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    drawCloudBank(ctx, w, h, h - 54, '#fffdf7', '#cde4ff', 14);

    // Sunlit limestone Mediterranean headland ridge
    ctx.fillStyle = '#4e79a6';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 28) {
      const y = h - 56 - Math.abs(Math.sin(x * 0.0045)) * 78 - Math.cos(x * 0.011) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Closer terraced terracotta cliff face with pastel Positano villas
    ctx.fillStyle = '#80766c';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 24) {
      const y = h - 38 - Math.max(0, Math.sin(x * 0.006 + 1.1)) * 68;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    const villaPalette = ['#ffd9b3', '#ffbfb8', '#fff0c2', '#f7c9d4', '#fff8eb'];
    for (let i = 0; i < 36; i++) {
      const vx = (i * 44 + 20) % w;
      const hillH = Math.max(0, Math.sin(vx * 0.006 + 1.1)) * 56;
      if (hillH < 12) continue;
      const vy = h - 42 - hillH * (0.35 + (i % 3) * 0.22);
      ctx.fillStyle = villaPalette[i % villaPalette.length];
      ctx.fillRect(vx, vy, 16, 12);
      ctx.fillStyle = '#c4513b';
      ctx.fillRect(vx - 1, vy - 3, 18, 3);
    }
  });

  const near = makeLayer((ctx, w, h) => {
    const sea = ctx.createLinearGradient(0, h - 34, 0, h);
    sea.addColorStop(0, '#0a8ac9');
    sea.addColorStop(1, '#1cc5db');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h - 34, w, 34);

    // Sunlit white sea foam sparkles
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 42; i++) {
      ctx.fillRect((i * 39) % w, h - 28 + (i % 4) * 6, 14, 1.8);
    }

    for (let i = 0; i < 7; i++) {
      drawSailboat(ctx, (i * 230 + 90) % w, h - 18, 0.9);
    }
  });

  return { far, near };
}

/* ==========================================================================
   8. SWISS ALPS (Snow-Capped Matterhorn Peaks, Glaciers & Evergreen Valley)
   ========================================================================== */
function buildSwissBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    drawCloudBank(ctx, w, h, h - 68, '#ffffff', '#c9dcf5', 12);

    // Jagged snow-capped Alpine peaks (including iconic Matterhorn pyramid!)
    const peaks = [
      { x: 140, w: 220, h: 150 },
      { x: 390, w: 190, h: 125 },
      { x: 640, w: 250, h: 175 }, // Matterhorn hero peak
      { x: 920, w: 210, h: 140 },
      { x: 1180, w: 240, h: 162 },
      { x: 1450, w: 210, h: 132 },
    ];
    for (const p of peaks) {
      drawWrapped(ctx, p.x, (px) => {
        // Sunlit left face
        ctx.fillStyle = '#6f87ad';
        ctx.beginPath();
        ctx.moveTo(px - p.w * 0.5, h);
        ctx.lineTo(px, h - p.h);
        ctx.lineTo(px + p.w * 0.08, h);
        ctx.closePath();
        ctx.fill();

        // Shaded right face
        ctx.fillStyle = '#475c82';
        ctx.beginPath();
        ctx.moveTo(px, h - p.h);
        ctx.lineTo(px + p.w * 0.5, h);
        ctx.lineTo(px + p.w * 0.08, h);
        ctx.closePath();
        ctx.fill();

        // Crisp white glacier snowcap
        ctx.fillStyle = '#f5f9ff';
        ctx.beginPath();
        ctx.moveTo(px, h - p.h);
        ctx.lineTo(px - p.w * 0.19, h - p.h * 0.58);
        ctx.lineTo(px - p.w * 0.04, h - p.h * 0.65);
        ctx.lineTo(px + p.w * 0.06, h - p.h * 0.54);
        ctx.lineTo(px + p.w * 0.18, h - p.h * 0.60);
        ctx.closePath();
        ctx.fill();
      });
    }
  });

  const near = makeLayer((ctx, w, h) => {
    // Deep Alpine pine forest ridge & glacial lake shimmer
    const lake = ctx.createLinearGradient(0, h - 22, 0, h);
    lake.addColorStop(0, '#2a6c9e');
    lake.addColorStop(1, '#3f8bc2');
    ctx.fillStyle = lake;
    ctx.fillRect(0, h - 22, w, 22);

    ctx.fillStyle = '#1f4d3a';
    ctx.beginPath();
    ctx.moveTo(0, h - 14);
    for (let x = 0; x <= w; x += 18) {
      const tip = h - 32 - Math.abs(Math.sin(x * 0.04)) * 18 - (x % 36 === 0 ? 10 : 0);
      ctx.lineTo(x, tip);
    }
    ctx.lineTo(w, h - 14);
    ctx.closePath();
    ctx.fill();
  });

  return { far, near };
}

/* ==========================================================================
   9. ROUTE 66 (Monument Valley Red-Rock Buttes & Painted Desert Sunset)
   ========================================================================== */
function buildRoute66Backdrop() {
  const far = makeLayer((ctx, w, h) => {
    // Distant mauve/crimson desert mesas
    const mesas = [
      { x: 160, w: 170, h: 92 },
      { x: 460, w: 130, h: 128 }, // Mitten Butte
      { x: 780, w: 220, h: 86 },
      { x: 1120, w: 145, h: 122 },
      { x: 1410, w: 190, h: 98 },
    ];
    for (const m of mesas) {
      drawWrapped(ctx, m.x, (mx) => {
        ctx.fillStyle = '#993b36';
        ctx.beginPath();
        ctx.moveTo(mx - m.w * 0.55, h);
        ctx.lineTo(mx - m.w * 0.34, h - m.h);
        ctx.lineTo(mx + m.w * 0.30, h - m.h);
        ctx.lineTo(mx + m.w * 0.55, h);
        ctx.closePath();
        ctx.fill();

        // Warm sunset highlight edge on left mesa cliff
        ctx.fillStyle = '#cf5d42';
        ctx.beginPath();
        ctx.moveTo(mx - m.w * 0.55, h);
        ctx.lineTo(mx - m.w * 0.34, h - m.h);
        ctx.lineTo(mx - m.w * 0.14, h - m.h);
        ctx.lineTo(mx - m.w * 0.25, h);
        ctx.closePath();
        ctx.fill();
      });
    }
  });

  const near = makeLayer((ctx, w, h) => {
    // Warm ochre desert canyon ridge & telegraph poles
    ctx.fillStyle = '#b55635';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 32) {
      const y = h - 24 - Math.sin(x * 0.008) * 14 - Math.cos(x * 0.02) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Distant Route 66 wooden powerline silhouettes
    ctx.strokeStyle = 'rgba(42, 18, 22, 0.55)';
    ctx.lineWidth = 2;
    for (let x = 60; x < w; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, h - 18);
      ctx.lineTo(x, h - 52);
      ctx.moveTo(x - 10, h - 46);
      ctx.lineTo(x + 10, h - 46);
      ctx.stroke();
    }
  });

  return { far, near };
}

/* ==========================================================================
   10. RIO BEACH (Sugarloaf Mountain, Corcovado Peak & Copacabana Sunset)
   ========================================================================== */
function buildRioBackdrop() {
  const far = makeLayer((ctx, w, h) => {
    drawCloudBank(ctx, w, h, h - 60, '#fff2c2', '#f08a7e', 14);

    // Iconic rounded Sugarloaf Mountain dome & Corcovado peak
    drawWrapped(ctx, 540, (sx) => {
      ctx.fillStyle = '#3b4a7a';
      ctx.beginPath();
      ctx.moveTo(sx - 130, h);
      ctx.quadraticCurveTo(sx - 55, h - 155, sx, h - 160);
      ctx.quadraticCurveTo(sx + 65, h - 148, sx + 125, h);
      ctx.closePath();
      ctx.fill();
    });

    drawWrapped(ctx, 1140, (cx) => {
      ctx.fillStyle = '#2d3b68';
      ctx.beginPath();
      ctx.moveTo(cx - 170, h);
      ctx.quadraticCurveTo(cx - 40, h - 130, cx, h - 148);
      ctx.quadraticCurveTo(cx + 60, h - 125, cx + 165, h);
      ctx.closePath();
      ctx.fill();
      // Tiny glowing Corcovado statue silhouette on summit
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(cx - 2, h - 166, 4, 18);
      ctx.fillRect(cx - 9, h - 162, 18, 3);
    });
  });

  const near = makeLayer((ctx, w, h) => {
    // Copacabana golden bay water
    const bay = ctx.createLinearGradient(0, h - 30, 0, h);
    bay.addColorStop(0, '#1c6ba8');
    bay.addColorStop(1, '#31a8c4');
    ctx.fillStyle = bay;
    ctx.fillRect(0, h - 30, w, 30);

    // Warm golden beachfront apartment skyline along Copacabana
    for (let x = 20; x < w; x += 48) {
      if ((x > 460 && x < 640) || (x > 1060 && x < 1220)) continue;
      const bh = 28 + ((x * 13) % 42);
      ctx.fillStyle = '#f2dec2';
      ctx.fillRect(x, h - 24 - bh, 34, bh);
      ctx.fillStyle = '#c49d76';
      ctx.fillRect(x + 26, h - 24 - bh, 8, bh);
      ctx.fillStyle = '#ffdf78';
      for (let wy = h - 20 - bh; wy < h - 28; wy += 8) {
        ctx.fillRect(x + 4, wy, 5, 4);
        ctx.fillRect(x + 14, wy, 5, 4);
      }
    }

    for (let i = 0; i < 5; i++) {
      drawSailboat(ctx, (i * 310 + 120) % w, h - 16, 0.95);
    }
  });

  return { far, near };
}

const BACKDROP_BUILDERS = {
  miami: buildMiamiBackdrop,
  santamonica: buildSantaMonicaBackdrop,
  vegas: buildLasVegasBackdrop,
  amalfi: buildAmalfiBackdrop,
  swiss: buildSwissBackdrop,
  route66: buildRoute66Backdrop,
  sanfrancisco: buildSanFranciscoBackdrop,
  monaco: buildMonacoBackdrop,
  rio: buildRioBackdrop,
  tokyo: buildTokyoBackdrop,
};

export function createBackdropLibrary() {
  const cache = {};
  const ensure = (key) => {
    const k = BACKDROP_BUILDERS[key] ? key : 'miami';
    if (!cache[k]) {
      cache[k] = BACKDROP_BUILDERS[k]();
    }
    return cache[k];
  };
  // Pre-build only Miami Beach at startup (lazy-load all other panoramas on stage entry!)
  ensure('miami');
  return new Proxy(cache, {
    get(target, prop) {
      if (typeof prop === 'string' && BACKDROP_BUILDERS[prop]) {
        return ensure(prop);
      }
      return target[prop];
    },
  });
}
