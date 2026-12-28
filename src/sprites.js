/**
 * MIATA RUN — Pre-rendered Offscreen Sprite Library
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
  const cx = w * 0.5 - lean * 8;
  const topX = cx + lean * 34;
  const topY = 82;
  const ctrlX = cx + lean * 8;
  const ctrlY = h * 0.52;

  const evalTrunk = (t) => {
    const mt = 1 - t;
    return {
      x: mt * mt * cx + 2 * mt * t * ctrlX + t * t * topX,
      y: mt * mt * (h - 2) + 2 * mt * t * ctrlY + t * t * topY,
    };
  };

  // Ground shadow under trunk base
  if (!neon) {
    ctx.fillStyle = 'rgba(28, 18, 8, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 4, h - 4, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Tapered, segmented bark-ring trunk (classic 16-bit Sega OutRun texture!)
  const rings = 17;
  for (let i = 0; i < rings; i++) {
    const t0 = i / rings;
    const t1 = (i + 1) / rings;
    const p0 = evalTrunk(t0);
    const p1 = evalTrunk(t1);

    // Flared base tapering smoothly toward crown
    const flare = i === 0 ? 1.35 : i === 1 ? 1.12 : 1.0;
    const w0 = (16 - t0 * 9.5) * flare;
    const w1 = (16 - t1 * 9.5) * (i === 0 ? 1.12 : 1.0);

    // Slight alternating bark collar overhang
    const lip = 1.6;
    ctx.beginPath();
    ctx.moveTo(p0.x - w0, p0.y);
    ctx.lineTo(p0.x + w0, p0.y);
    ctx.lineTo(p1.x + w1 + lip, p1.y);
    ctx.lineTo(p1.x - w1 - lip, p1.y);
    ctx.closePath();

    if (neon) {
      ctx.fillStyle = i % 2 === 0 ? '#1c0938' : '#2a0f52';
      ctx.fill();
      ctx.strokeStyle = i % 2 === 0 ? '#ff3b9a' : '#3bf0ff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      const ringGrad = ctx.createLinearGradient(p0.x - w0, p0.y, p0.x + w0, p0.y);
      if (i % 2 === 0) {
        ringGrad.addColorStop(0, '#d69c5c');   // sunlit left bark
        ringGrad.addColorStop(0.45, '#995e2f');
        ringGrad.addColorStop(1, '#4c2811');   // deep shaded right bark
      } else {
        ringGrad.addColorStop(0, '#bf8245');
        ringGrad.addColorStop(0.45, '#824b22');
        ringGrad.addColorStop(1, '#3d1e0c');
      }
      ctx.fillStyle = ringGrad;
      ctx.fill();

      // Crisp dark bark ridge crease
      ctx.strokeStyle = 'rgba(42, 18, 6, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p1.x - w1 - lip, p1.y);
      ctx.lineTo(p1.x + w1 + lip, p1.y);
      ctx.stroke();
    }
  }

  // Helper: Draw a single lush feathered palm frond with individual drooping leaflets!
  const drawFrond = (angle, length, droop, colors) => {
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const endX = topX + dirX * length;
    const endY = topY + dirY * length + droop;
    const midX = topX + dirX * (length * 0.54);
    const midY = topY + dirY * (length * 0.54) - length * 0.14;

    const evalSpine = (t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * topX + 2 * mt * t * midX + t * t * endX,
        y: mt * mt * topY + 2 * mt * t * midY + t * t * endY,
      };
    };

    const leaflets = 15;
    for (let i = 1; i <= leaflets; i++) {
      const t = i / (leaflets + 1);
      const p = evalSpine(t);
      const pNext = evalSpine(Math.min(1, t + 0.05));
      const tx = pNext.x - p.x;
      const ty = pNext.y - p.y;
      const tLen = Math.hypot(tx, ty) || 1;
      const nx = -ty / tLen;
      const ny = tx / tLen;

      // Envelope: lush long leaflets in mid-frond, tapering at crown & tip
      const env = Math.sin(t * Math.PI);
      const bladeLen = (16 + env * 22) * (length / 95);
      const bladeW = 4.4 + env * 2.2;

      // Upper & lower jagged feathered leaflets drooping gracefully with gravity
      for (const side of [-1, 1]) {
        const grav = side === 1 ? 10 : 6;
        const tipX = p.x + (nx * side * 0.72 + (tx / tLen) * 0.42) * bladeLen;
        const tipY = p.y + (ny * side * 0.72 + (ty / tLen) * 0.42) * bladeLen + grav;

        ctx.fillStyle = side === -1 ? colors.light : colors.dark;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + (tx / tLen) * bladeW, p.y + (ty / tLen) * bladeW);
        ctx.lineTo(tipX, tipY);
        ctx.closePath();
        ctx.fill();

        if (neon) {
          ctx.strokeStyle = colors.rib;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }

    // Bright curved central frond stem (rachis)
    ctx.strokeStyle = colors.rib;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
  };

  const backColors = neon
    ? { dark: '#14062e', light: '#240b4d', rib: '#ff3b9a' }
    : { dark: '#0d4d24', light: '#166b32', rib: '#398f41' };
  const midColors = neon
    ? { dark: '#1d0842', light: '#35106b', rib: '#3bf0ff' }
    : { dark: '#177833', light: '#2ca342', rib: '#79cf57' };
  const topColors = neon
    ? { dark: '#290d59', light: '#4b168c', rib: '#7df5ff' }
    : { dark: '#289e3c', light: '#5ed147', rib: '#b8f266' };

  // Layer 1: Deep shaded lower/back fronds
  drawFrond(-2.85, 84, 48, backColors);
  drawFrond(0.22, 86, 48, backColors);
  drawFrond(-2.35, 92, 34, backColors);
  drawFrond(-0.32, 92, 34, backColors);

  // Coconuts tucked right under the crown
  if (!neon) {
    const nuts = [
      { x: topX - 8, y: topY + 11, r: 7.2 },
      { x: topX + 8, y: topY + 12, r: 7.0 },
      { x: topX, y: topY + 16, r: 6.8 },
      { x: topX - 2, y: topY + 7, r: 6.2 },
    ];
    for (const n of nuts) {
      const ng = ctx.createRadialGradient(n.x - 2, n.y - 2, 1, n.x, n.y, n.r);
      ng.addColorStop(0, '#9c6234');
      ng.addColorStop(0.6, '#5c3114');
      ng.addColorStop(1, '#2e1506');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Layer 2: Wide sweeping mid-crown fronds
  drawFrond(-2.62, 102, 40, midColors);
  drawFrond(-0.52, 104, 38, midColors);
  drawFrond(-2.02, 94, 18, midColors);
  drawFrond(-1.08, 94, 18, midColors);

  // Layer 3: Sunlit top arch fronds
  drawFrond(-1.72, 86, 12, topColors);
  drawFrond(-1.35, 84, 12, topColors);
  drawFrond(-0.82, 88, 22, topColors);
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
  ctx.font = 'italic 900 30px Impact, Arial Black, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w * 0.5, h * 0.30, w - 42);

  ctx.fillStyle = accent;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(sub, w * 0.5, h * 0.40, w - 42);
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
  const makeCurveSign = (dir) =>
    makeCanvas(96, 118, (ctx, w, h) => {
      // Steel post
      ctx.fillStyle = '#6c7382';
      ctx.fillRect(w * 0.45, 56, 8, h - 56);
      ctx.fillStyle = '#474e5e';
      ctx.fillRect(w * 0.45 + 5, 56, 3, h - 56);

      // Dark navy outer frame + crisp white sign face
      ctx.fillStyle = '#121830';
      roundRect(ctx, 10, 6, w - 20, 56, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 14, 10, w - 28, 48, 3);
      ctx.fill();

      // Bold red curved arrow
      ctx.save();
      ctx.translate(w * 0.5, 34);
      if (dir < 0) ctx.scale(-1, 1);
      ctx.strokeStyle = '#e01b24';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.quadraticCurveTo(-12, -8, 10, -8);
      ctx.stroke();
      // Arrowhead
      ctx.fillStyle = '#e01b24';
      ctx.beginPath();
      ctx.moveTo(22, -8);
      ctx.lineTo(6, -19);
      ctx.lineTo(6, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

  // Animated F1-Style Starting Grid Clock (0=off, 1=red1, 2=red1+2, 3=red1+2+3, 4=green!)
  const makeStartSignal = (phase) =>
    makeCanvas(90, 196, (ctx, w, h) => {
      // Support mast & weighted base
      ctx.fillStyle = '#5c6678';
      ctx.fillRect(w * 0.44, 118, 10, h - 118);
      ctx.fillStyle = '#3c4352';
      roundRect(ctx, w * 0.24, h - 14, w * 0.52, 14, 4);
      ctx.fill();

      // Carbon-dark F1 light housing
      ctx.fillStyle = '#101422';
      ctx.strokeStyle = '#d4dce8';
      ctx.lineWidth = 3;
      roundRect(ctx, 16, 8, w - 32, 114, 10);
      ctx.fill();
      ctx.stroke();

      // Subtle racing red top visor accent
      ctx.fillStyle = '#e01b24';
      ctx.fillRect(24, 13, w - 48, 3);

      const lamps = [
        { y: 31, on: phase >= 1 && phase <= 3, col: '#ff2436', glow: 'rgba(255,36,54,0.85)', off: '#3a1218' },
        { y: 56, on: phase >= 2 && phase <= 3, col: '#ff2436', glow: 'rgba(255,36,54,0.85)', off: '#3a1218' },
        { y: 81, on: phase === 3, col: '#ff2436', glow: 'rgba(255,36,54,0.85)', off: '#3a1218' },
        { y: 106, on: phase === 4, col: '#22f27e', glow: 'rgba(34,242,126,0.9)', off: '#0e311d' },
      ];
      for (const l of lamps) {
        // Recessed visor ring
        ctx.fillStyle = '#070910';
        ctx.beginPath();
        ctx.arc(w * 0.5, l.y, 11.5, 0, Math.PI * 2);
        ctx.fill();

        if (l.on) {
          const g = ctx.createRadialGradient(w * 0.5, l.y, 2, w * 0.5, l.y, 22);
          g.addColorStop(0, l.glow);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(w * 0.5, l.y, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = l.on ? l.col : l.off;
        ctx.beginPath();
        ctx.arc(w * 0.5, l.y, 9.5, 0, Math.PI * 2);
        ctx.fill();

        if (l.on) {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath();
          ctx.arc(w * 0.5 - 3, l.y - 3, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

  // Starting-Grid Spectators & Tripod Camera Crew (2 animated frames!)
  const makeStartCrowd = (phase) =>
    makeCanvas(180, 125, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h - 6, 78, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e01b24';
      ctx.fillRect(14, h - 34, w - 28, 7);
      ctx.fillStyle = '#ffffff';
      for (let x = 22; x < w - 24; x += 26) ctx.fillRect(x, h - 34, 13, 7);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(30, h - 8); ctx.lineTo(38, h - 46); ctx.lineTo(46, h - 8);
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, 28, h - 58, 20, 13, 3);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(24, h - 55, 6, 7);

      const fans = [
        { x: 64, shirt: '#ff3b6b', skin: '#f5cba7' },
        { x: 90, shirt: '#3bf0ff', skin: '#c68642' },
        { x: 116, shirt: '#ffd447', skin: '#e0ac69' },
        { x: 144, shirt: '#4dffb8', skin: '#f5cba7' },
      ];
      fans.forEach((f, idx) => {
        const up = ((idx + phase) % 2 === 0);
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(f.x - 5, h - 32, 4, 24);
        ctx.fillRect(f.x + 1, h - 32, 4, 24);
        ctx.fillStyle = f.shirt;
        roundRect(ctx, f.x - 8, h - 56, 16, 25, 4);
        ctx.fill();
        ctx.strokeStyle = f.skin;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (up) {
          ctx.moveTo(f.x - 7, h - 52); ctx.lineTo(f.x - 14, h - 68);
          ctx.moveTo(f.x + 7, h - 52); ctx.lineTo(f.x + 14, h - 68);
        } else {
          ctx.moveTo(f.x - 7, h - 52); ctx.lineTo(f.x - 11, h - 42);
          ctx.moveTo(f.x + 7, h - 52); ctx.lineTo(f.x + 11, h - 42);
        }
        ctx.stroke();
        ctx.fillStyle = f.skin;
        ctx.beginPath();
        ctx.arc(f.x, h - 65, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    });

  // F1-Style Grandstand with Cheering / Clapping Crowd (2 animation frames!)
  const makeGrandstand = (wavePhase) =>
    makeCanvas(260, 175, (ctx, w, h) => {
      ctx.fillStyle = '#d9dfe8';
      ctx.fillRect(6, h - 34, w - 12, 34);
      for (let x = 8; x < w - 16; x += 26) {
        ctx.fillStyle = ((x / 26) % 2 === 0) ? '#e62639' : '#ffffff';
        ctx.fillRect(x, h - 34, 24, 10);
      }
      ctx.fillStyle = '#151c38';
      ctx.fillRect(10, h - 22, w - 20, 16);
      ctx.fillStyle = '#ffd447';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MIATA RUN  •  GRAND PRIX  •  FINISH', w * 0.5, h - 11);

      const rows = [
        { y: h - 54, bg: '#2c3554' },
        { y: h - 76, bg: '#374266' },
        { y: h - 98, bg: '#425078' },
      ];
      for (const r of rows) {
        ctx.fillStyle = r.bg;
        ctx.fillRect(10, r.y, w - 20, 22);
      }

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
      for (let x = 10; x < w - 18; x += 12) {
        ctx.fillStyle = ((x / 12) % 2 === 0) ? '#151824' : '#ffffff';
        ctx.fillRect(x, 24, 12, 6);
      }

      const shirtColors = ['#ff3b6b', '#3bf0ff', '#ffd447', '#4dffb8', '#ff8c37', '#ffffff', '#a855f7'];
      const skinTones = ['#f5cba7', '#e0ac69', '#c68642', '#8d5524', '#fad7b8'];
      rows.forEach((r, rowIdx) => {
        for (let i = 0; i < 12; i++) {
          const px = 24 + i * 19 + (rowIdx % 2) * 5;
          const py = r.y + 18;
          const raised = ((i + rowIdx + wavePhase) % 2 === 0);
          const shirt = shirtColors[(i * 3 + rowIdx * 5) % shirtColors.length];
          const skin = skinTones[(i + rowIdx * 2) % skinTones.length];

          ctx.fillStyle = shirt;
          roundRect(ctx, px - 5, py - 12, 10, 11, 3);
          ctx.fill();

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

          ctx.fillStyle = skin;
          ctx.beginPath();
          ctx.arc(px, py - 16, 4.2, 0, Math.PI * 2);
          ctx.fill();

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

  // F1 Race Marshal waving a big Checkered Flag (2 animation frames!)
  const makeFlagMarshal = (tilt) =>
    makeCanvas(120, 145, (ctx, w, h) => {
      ctx.fillStyle = '#e62639';
      roundRect(ctx, 24, h - 38, 72, 38, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(24, h - 24, 72, 10);

      const cx = 56;
      ctx.fillStyle = '#f4f7fc';
      roundRect(ctx, cx - 12, h - 82, 24, 44, 6);
      ctx.fill();
      ctx.fillStyle = '#e62639';
      ctx.fillRect(cx - 12, h - 68, 24, 7);

      ctx.fillStyle = '#ffd447';
      ctx.beginPath();
      ctx.arc(cx, h - 92, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#182032';
      roundRect(ctx, cx - 8, h - 96, 16, 7, 3);
      ctx.fill();

      ctx.save();
      ctx.translate(cx + 10, h - 76);
      ctx.rotate(tilt);

      ctx.strokeStyle = '#f4f7fc';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, -18);
      ctx.stroke();

      ctx.strokeStyle = '#d4dce8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, -12);
      ctx.lineTo(18, -62);
      ctx.stroke();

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

  // Lazy sprite builders: each offscreen canvas is built only on first access!
  const builders = {
    palm: () => makeCanvas(240, 290, (ctx, w, h) => drawPalm(ctx, w, h, 1, false)),
    palm2: () => makeCanvas(240, 290, (ctx, w, h) => drawPalm(ctx, w, h, -1, false)),
    neon_palm: () => makeCanvas(240, 290, (ctx, w, h) => drawPalm(ctx, w, h, 0.85, true)),

    cypress: () => makeCanvas(120, 240, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
      ctx.beginPath(); ctx.ellipse(w * 0.5, h - 4, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
      const tg = ctx.createLinearGradient(w * 0.42, 0, w * 0.58, 0);
      tg.addColorStop(0, '#8a5b34'); tg.addColorStop(1, '#3e2310');
      ctx.fillStyle = tg;
      ctx.fillRect(w * 0.44, h - 40, 14, 38);
      const tufts = [
        { y: h - 52, rx: 32, ry: 26 },
        { y: h - 82, rx: 30, ry: 25 },
        { y: h - 114, rx: 27, ry: 24 },
        { y: h - 144, rx: 23, ry: 22 },
        { y: h - 172, rx: 18, ry: 20 },
        { y: h - 196, rx: 12, ry: 18 },
        { y: h - 216, rx: 7, ry: 14 },
      ];
      for (const tf of tufts) {
        ctx.fillStyle = '#154723';
        ctx.beginPath(); ctx.ellipse(w * 0.5 + 4, tf.y, tf.rx, tf.ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#257035';
        ctx.beginPath(); ctx.ellipse(w * 0.5 - 2, tf.y - 2, tf.rx * 0.86, tf.ry * 0.88, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#439c44';
        ctx.beginPath(); ctx.ellipse(w * 0.5 - tf.rx * 0.32, tf.y - 4, tf.rx * 0.42, tf.ry * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      }
    }),

    pine: () => makeCanvas(160, 245, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(10, 14, 24, 0.3)';
      ctx.beginPath(); ctx.ellipse(w * 0.5, h - 4, 36, 7, 0, 0, Math.PI * 2); ctx.fill();
      const tg = ctx.createLinearGradient(w * 0.43, 0, w * 0.57, 0);
      tg.addColorStop(0, '#784c2c'); tg.addColorStop(1, '#361d0d');
      ctx.fillStyle = tg;
      ctx.fillRect(w * 0.43, h - 38, 22, 36);
      const tiers = [
        { y: h - 98, bw: 132, bh: 66 },
        { y: h - 134, bw: 112, bh: 58 },
        { y: h - 166, bw: 90, bh: 52 },
        { y: h - 196, bw: 66, bh: 44 },
        { y: h - 226, bw: 42, bh: 38 },
      ];
      for (const t of tiers) {
        const cx = w * 0.5;
        ctx.fillStyle = '#0e362c';
        ctx.beginPath();
        ctx.moveTo(cx, t.y);
        ctx.lineTo(cx + t.bw * 0.5, t.y + t.bh);
        ctx.lineTo(cx + t.bw * 0.28, t.y + t.bh - 8);
        ctx.lineTo(cx + t.bw * 0.14, t.y + t.bh + 2);
        ctx.lineTo(cx, t.y + t.bh - 6);
        ctx.lineTo(cx - t.bw * 0.16, t.y + t.bh + 2);
        ctx.lineTo(cx - t.bw * 0.30, t.y + t.bh - 8);
        ctx.lineTo(cx - t.bw * 0.5, t.y + t.bh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1f634c';
        ctx.beginPath();
        ctx.moveTo(cx, t.y);
        ctx.lineTo(cx + t.bw * 0.12, t.y + t.bh - 4);
        ctx.lineTo(cx - t.bw * 0.16, t.y + t.bh);
        ctx.lineTo(cx - t.bw * 0.30, t.y + t.bh - 8);
        ctx.lineTo(cx - t.bw * 0.5, t.y + t.bh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3d8f6d';
        ctx.beginPath();
        ctx.moveTo(cx, t.y);
        ctx.lineTo(cx - t.bw * 0.12, t.y + t.bh * 0.55);
        ctx.lineTo(cx - t.bw * 0.32, t.y + t.bh * 0.62);
        ctx.closePath();
        ctx.fill();
      }
    }),

    cactus: () => makeCanvas(110, 180, (ctx, w, h) => {
      ctx.fillStyle = '#2e7a42';
      ctx.strokeStyle = '#1b4f2a';
      ctx.lineWidth = 3;
      roundRect(ctx, w * 0.4, 24, 24, h - 24, 12);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, w * 0.16, 62, 18, 52, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(w * 0.24, 96, 22, 16);
      roundRect(ctx, w * 0.66, 48, 18, 48, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(w * 0.58, 80, 20, 16);
    }),

    boulder: () => makeCanvas(140, 96, (ctx, w, h) => {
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
    }),

    mesa_pillar: () => makeCanvas(160, 210, (ctx, w, h) => {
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
      ctx.fillStyle = 'rgba(255, 200, 130, 0.22)';
      ctx.fillRect(28, 58, 104, 10);
      ctx.fillRect(20, 118, 120, 12);
    }),

    umbrella: () => makeCanvas(130, 120, (ctx, w, h) => {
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
    }),

    surfboard: () => makeCanvas(70, 140, (ctx, w, h) => {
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
    }),

    cabana: () => makeCanvas(165, 145, (ctx, w, h) => {
      ctx.fillStyle = '#fff5f8';
      roundRect(ctx, 18, 48, 129, 97, 8);
      ctx.fill();
      ctx.fillStyle = '#ff6b9d';
      ctx.fillRect(14, 42, 137, 12);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(18, 56, 129, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(42, 26, 81, 16);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(62, 16, 41, 10);
      ctx.fillStyle = '#1d4f73';
      roundRect(ctx, 56, 88, 53, 57, 6);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ff6b9d' : '#ffffff';
        ctx.fillRect(48 + i * 14, 72, 14, 18);
      }
    }),

    lifeguard: () => makeCanvas(125, 165, (ctx, w, h) => {
      ctx.strokeStyle = '#c9a679';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(28, h);
      ctx.lineTo(36, 98);
      ctx.moveTo(97, h);
      ctx.lineTo(89, 98);
      ctx.stroke();
      ctx.fillStyle = '#d9b88c';
      ctx.fillRect(20, 94, 85, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(30, 48, 65, 46);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(30, 74, 65, 20);
      ctx.fillStyle = '#ff5c8a';
      ctx.beginPath();
      ctx.moveTo(18, 52);
      ctx.lineTo(62, 26);
      ctx.lineTo(107, 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1b3d5c';
      ctx.fillRect(42, 56, 41, 15);
    }),

    villa: () => makeCanvas(160, 150, (ctx, w, h) => {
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
    }),

    arch: () => makeCanvas(120, 170, (ctx, w, h) => {
      ctx.fillStyle = '#e8d8be';
      ctx.fillRect(14, 24, 24, h - 24);
      ctx.fillRect(w - 38, 24, 24, h - 24);
      ctx.fillRect(10, 14, w - 20, 22);
      ctx.fillStyle = '#c4a984';
      ctx.fillRect(14, 36, w - 28, 8);
    }),

    neon_arch: () => makeCanvas(130, 185, (ctx, w, h) => {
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
    }),

    lamp: () => makeCanvas(80, 210, (ctx, w, h) => {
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
    }),

    lamp_neon: () => makeCanvas(80, 210, (ctx, w, h) => {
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
    }),

    billboard_outrun: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'MIATA RUN', 'COASTAL GRAND PRIX', '#191240', '#701a66', '#ffd447')
    ),
    billboard_synth: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'SYNTH FM', '86.0 • 94.2 • 101.8', '#0a1f44', '#087f8c', '#3bf0ff')
    ),
    billboard_testa: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'ROSSO OIL', 'HIGH OCTANE V12', '#7a0c16', '#cf2027', '#ffe047')
    ),
    billboard_turbo: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'TURBO 959', 'TWIN BOOST POWER', '#1b2845', '#274060', '#4dffb8')
    ),
    billboard_miami: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'MIAMI BEACH', 'SUN • PALMS • OCEAN', '#0088b8', '#ff5c93', '#fff07c')
    ),
    billboard_vegas: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'LAS VEGAS', 'FABULOUS STRIP 1986', '#4a124d', '#d9483b', '#ffd447')
    ),
    billboard_tokyo: () => makeCanvas(210, 165, (ctx, w, h) =>
      drawBillboard(ctx, w, h, 'TOKYO BAY', 'SHUTO EXPRESSWAY', '#0c1a4b', '#661a66', '#3bf0ff')
    ),

    chevron_right: () => makeCurveSign(1),
    chevron_left: () => makeCurveSign(-1),

    fork_post: () => makeCanvas(64, 110, (ctx, w, h) => {
      ctx.fillStyle = '#ff8c37';
      roundRect(ctx, 20, 16, 24, h - 16, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(20, 34, 24, 14);
      ctx.fillRect(20, 64, 24, 14);
    }),

    start_arch: () => makeCanvas(400, 195, (ctx, w, h) => {
      ctx.fillStyle = '#d4dce8';
      ctx.fillRect(14, 22, 24, h - 22);
      ctx.fillRect(w - 38, 22, 24, h - 22);
      ctx.fillStyle = '#778399';
      ctx.fillRect(30, 22, 8, h - 22);
      ctx.fillRect(w - 22, 22, 8, h - 22);

      ctx.fillStyle = '#0d1538';
      roundRect(ctx, 6, 10, w - 12, 68, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 11, 15, w - 22, 58, 4);
      ctx.fill();

      ctx.fillStyle = '#0d6ce0';
      ctx.beginPath();
      ctx.ellipse(54, 44, 28, 17, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd447';
      ctx.font = 'italic 900 12px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("'86", 54, 49);

      ctx.fillStyle = '#e01b24';
      ctx.font = '900 44px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('S  T  A  R  T', w * 0.54, 60);
    }),

    start_signal_0: () => makeStartSignal(0),
    start_signal_1: () => makeStartSignal(1),
    start_signal_2: () => makeStartSignal(2),
    start_signal_3: () => makeStartSignal(3),
    start_signal_4: () => makeStartSignal(4),

    start_crowd_a: () => makeStartCrowd(0),
    start_crowd_b: () => makeStartCrowd(1),

    checkpoint_arch: () => makeCanvas(380, 190, (ctx, w, h) =>
      drawArch(ctx, w, h, 'CHECKPOINT', 'EXTENDED PLAY', '#0088cc', '#00c9a7', false)
    ),
    finish_arch: () => makeCanvas(400, 200, (ctx, w, h) =>
      drawArch(ctx, w, h, 'FINISH!!', 'GRAND PRIX CHECKERED FLAG', '#d91c4e', '#ffb020', true)
    ),
    fork_arch: () => makeCanvas(400, 195, (ctx, w, h) =>
      drawArch(ctx, w, h, '◀ EASY   |   HARD ▶', 'CHOOSE YOUR ROUTE', '#1e2b6b', '#7a1b68', false)
    ),

    grandstand_a: () => makeGrandstand(0),
    grandstand_b: () => makeGrandstand(1),

    flag_marshal_a: () => makeFlagMarshal(-0.22),
    flag_marshal_b: () => makeFlagMarshal(0.28),

    traffic_beetle_blue: () => makeCanvas(130, 110, (ctx, w, h) =>
      drawTrafficVehicle(ctx, w, h, 'beetle', '#32a8e8', '#1d76ab')
    ),
    traffic_beetle_mint: () => makeCanvas(130, 110, (ctx, w, h) =>
      drawTrafficVehicle(ctx, w, h, 'beetle', '#4ad4a0', '#2b9c72')
    ),
    traffic_sedan_white: () => makeCanvas(140, 110, (ctx, w, h) =>
      drawTrafficVehicle(ctx, w, h, 'sedan', '#e6ebf5', '#b5c0d4')
    ),
    traffic_sedan_orange: () => makeCanvas(140, 110, (ctx, w, h) =>
      drawTrafficVehicle(ctx, w, h, 'sedan', '#f07137', '#b54a1b')
    ),
    traffic_van: () => makeCanvas(145, 130, (ctx, w, h) =>
      drawTrafficVehicle(ctx, w, h, 'van', '#2eb5a7', '#1e8076')
    ),
    traffic_truck: () => makeCanvas(155, 155, (ctx, w, h) =>
      drawTrafficVehicle(ctx, w, h, 'truck', '#edf0f7', '#adb6c7')
    ),
  };

  const cache = Object.create(null);

  return new Proxy(cache, {
    get(target, prop) {
      if (typeof prop === 'string' && !(prop in target) && Object.prototype.hasOwnProperty.call(builders, prop)) {
        target[prop] = builders[prop]();
      }
      return target[prop];
    },
    has(target, prop) {
      return prop in target || (typeof prop === 'string' && Object.prototype.hasOwnProperty.call(builders, prop));
    },
    ownKeys() {
      return Object.keys(builders);
    },
    getOwnPropertyDescriptor(target, prop) {
      if (typeof prop === 'string' && Object.prototype.hasOwnProperty.call(builders, prop)) {
        return { enumerable: true, configurable: true };
      }
      return undefined;
    },
  });
}

export const TRAFFIC_TYPES = [
  { sprite: 'traffic_beetle_blue', vehicleClass: 'compact', speed: 0.36, width: 0.30, visualScale: 0.90 },
  { sprite: 'traffic_beetle_mint', vehicleClass: 'compact', speed: 0.34, width: 0.30, visualScale: 0.90 },
  { sprite: 'traffic_sedan_white', vehicleClass: 'sedan', speed: 0.44, width: 0.34, visualScale: 1.02 },
  { sprite: 'traffic_sedan_orange', vehicleClass: 'sedan', speed: 0.47, width: 0.34, visualScale: 1.02 },
  { sprite: 'traffic_van', vehicleClass: 'van', speed: 0.32, width: 0.38, visualScale: 1.14 },
  { sprite: 'traffic_truck', vehicleClass: 'truck', speed: 0.27, width: 0.42, visualScale: 1.28 },
];
