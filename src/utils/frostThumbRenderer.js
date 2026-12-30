/**
 * Pre-bakes a lightweight 240x160 soft-frosted bitmap thumbnail of each project's
 * exact 900x600 UI composition once and caches it by project.id.
 *
 * Why this stays locked at 60fps while looking like real frosted glass over the UI:
 * - Zero real-time backdrop-filter or SVG re-rasterization during Tiles <-> Grid flight.
 * - Pixel-exact alignment with ProjectArtwork (uses identical 900x600 coordinates scaled down),
 *   so un-frosting after landing looks like the artwork snapping cleanly into focus.
 */

const THUMB_CACHE = new Map();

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

function hexAlpha(hex, a) {
  const h = (hex || '#FED7A5').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 254;
  const g = parseInt(h.slice(2, 4), 16) || 215;
  const b = parseInt(h.slice(4, 6), 16) || 165;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function drawProjectScene(ctx, p) {
  const accent = p.accent || '#FED7A5';
  const secondary = p.secondary || '#4E7A96';

  // Background gradient matching ProjectArtwork
  const bg = ctx.createLinearGradient(0, 0, 900, 600);
  bg.addColorStop(0, '#1d2230');
  bg.addColorStop(1, '#14151e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 900, 600);

  const glow1 = ctx.createRadialGradient(252, 132, 10, 252, 132, 460);
  glow1.addColorStop(0, hexAlpha(accent, 0.32));
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 900, 600);

  const glow2 = ctx.createRadialGradient(756, 468, 10, 756, 468, 420);
  glow2.addColorStop(0, hexAlpha(secondary, 0.28));
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 900, 600);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(254, 215, 165, 0.06)';
  ctx.lineWidth = 2;
  for (let x = 48; x < 900; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 600); ctx.stroke();
  }
  for (let y = 48; y < 600; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(900, y); ctx.stroke();
  }

  // Shift framed window upward by 28px (matching ProjectArtwork) for clean bottom caption clearance
  ctx.save();
  ctx.translate(0, -28);

  // Mac window card shadow + frame (exact 900x600 coordinates)
  roundRect(ctx, 102, 84, 696, 434, 24);
  ctx.fillStyle = 'rgba(5, 6, 11, 0.52)';
  ctx.fill();

  roundRect(ctx, 105, 68, 690, 432, 22);
  const pnl = ctx.createLinearGradient(0, 68, 0, 500);
  pnl.addColorStop(0, 'rgba(36, 39, 54, 0.96)');
  pnl.addColorStop(1, 'rgba(22, 24, 34, 0.98)');
  ctx.fillStyle = pnl;
  ctx.fill();
  ctx.strokeStyle = 'rgba(254, 215, 165, 0.26)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Window header divider + traffic dots + status pill
  ctx.beginPath(); ctx.moveTo(105, 110); ctx.lineTo(795, 110);
  ctx.strokeStyle = 'rgba(254, 215, 165, 0.14)'; ctx.stroke();
  [
    [132, '#9E6752'],
    [150, '#FED7A5'],
    [168, '#73766A'],
  ].forEach(([cx, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx, 89, 5.5, 0, Math.PI * 2); ctx.fill();
  });
  roundRect(ctx, 196, 84, 220, 10, 5);
  ctx.fillStyle = 'rgba(244, 237, 226, 0.34)'; ctx.fill();
  roundRect(ctx, 692, 79, 80, 20, 10);
  ctx.fillStyle = hexAlpha(accent, 0.24); ctx.fill();
  ctx.strokeStyle = hexAlpha(accent, 0.55); ctx.stroke();

  // Exact per-project internal UI shapes (unified motif names matching profile.js & preview.html)
  if (p.motif === 'vision-mesh') {
    roundRect(ctx, 132, 132, 385, 260, 14);
    ctx.fillStyle = '#13151e'; ctx.fill();
    ctx.strokeStyle = 'rgba(254, 215, 165, 0.16)'; ctx.stroke();

    // Corner brackets
    ctx.strokeStyle = accent; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(215, 201); ctx.lineTo(215, 168); ctx.lineTo(248, 168);
    ctx.moveTo(402, 168); ctx.lineTo(435, 168); ctx.lineTo(435, 201);
    ctx.stroke();
    ctx.strokeStyle = secondary;
    ctx.beginPath();
    ctx.moveTo(215, 319); ctx.lineTo(215, 352); ctx.lineTo(248, 352);
    ctx.moveTo(402, 352); ctx.lineTo(435, 352); ctx.lineTo(435, 319);
    ctx.stroke();

    // Face scanner rings + landmarks
    ctx.strokeStyle = hexAlpha(accent, 0.72); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(325, 260, 70, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(244, 237, 226, 0.32)';
    ctx.beginPath(); ctx.arc(325, 260, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(325, 260); ctx.rotate(-0.24);
    ctx.strokeStyle = hexAlpha(accent, 0.58);
    ctx.beginPath(); ctx.ellipse(0, 0, 86, 26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(0.48);
    ctx.strokeStyle = hexAlpha(secondary, 0.58);
    ctx.beginPath(); ctx.ellipse(0, 0, 86, 26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    [[298, 246, accent], [352, 246, accent], [325, 265, '#F4EDE2'], [306, 286, secondary], [344, 286, secondary]].forEach(([x, y, c]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    });

    // Confidence card (98.4%)
    roundRect(ctx, 536, 132, 232, 118, 14);
    ctx.fillStyle = '#171923'; ctx.fill();
    ctx.strokeStyle = 'rgba(254, 215, 165, 0.14)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillText('98.4%', 556, 196);
    roundRect(ctx, 556, 214, 192, 10, 5); ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fill();
    roundRect(ctx, 556, 214, 174, 10, 5); ctx.fillStyle = accent; ctx.fill();

    // PANNs audio waveform
    roundRect(ctx, 536, 266, 232, 126, 14);
    ctx.fillStyle = '#171923'; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 20; i++) {
      const h = 12 + Math.abs(Math.sin(i * 0.72)) * 44;
      roundRect(ctx, 556 + i * 9.5, 342 - h / 2, 5, h, 2.5);
      ctx.fillStyle = i % 4 === 0 ? hexAlpha(accent, 0.92) : hexAlpha(secondary, 0.55);
      ctx.fill();
    }

    // Bottom 4 pipeline pills
    roundRect(ctx, 132, 408, 636, 64, 12);
    ctx.fillStyle = '#13151e'; ctx.fill();
    for (let i = 0; i < 4; i++) {
      roundRect(ctx, 148 + i * 154, 424, 142, 32, 8);
      ctx.fillStyle = i === 0 ? hexAlpha(accent, 0.22) : 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.strokeStyle = i === 0 ? accent : 'rgba(254,215,165,0.16)'; ctx.stroke();
    }
  } else if (p.motif === 'attention-grid') {
    roundRect(ctx, 132, 132, 290, 290, 14);
    ctx.fillStyle = '#13151e'; ctx.fill();
    for (let i = 0; i < 25; i++) {
      const c = i % 5, r = Math.floor(i / 5);
      const hot = (c + r) % 3 === 0 || (c === 2 && r === 2);
      roundRect(ctx, 156 + c * 49, 156 + r * 49, 39, 39, 7);
      ctx.fillStyle = hot ? hexAlpha(accent, 0.45) : 'rgba(244, 237, 226, 0.08)'; ctx.fill();
      ctx.strokeStyle = hot ? hexAlpha(accent, 0.85) : 'rgba(254, 215, 165, 0.16)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.strokeStyle = hexAlpha(accent, 0.8); ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(432, 210); ctx.bezierCurveTo(475, 210, 475, 245, 518, 245);
    ctx.moveTo(432, 276); ctx.lineTo(518, 276);
    ctx.moveTo(432, 342); ctx.bezierCurveTo(475, 342, 475, 307, 518, 307);
    ctx.stroke();
    roundRect(ctx, 526, 132, 242, 290, 14);
    ctx.fillStyle = '#171923'; ctx.fill();
    for (let i = 0; i < 4; i++) {
      roundRect(ctx, 548, 182 + i * 54, 198, 40, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
      ctx.strokeStyle = i === 0 ? accent : 'rgba(254,215,165,0.16)'; ctx.lineWidth = 2; ctx.stroke();
      roundRect(ctx, 562, 198 + i * 54, 118 - i * 8, 9, 4.5);
      ctx.fillStyle = 'rgba(244,237,226,0.45)'; ctx.fill();
    }
    roundRect(ctx, 132, 438, 636, 36, 10); ctx.fillStyle = '#13151e'; ctx.fill();
  } else if (p.motif === 'causal-mask') {
    roundRect(ctx, 132, 132, 320, 320, 14); ctx.fillStyle = '#13151e'; ctx.fill();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const vis = c <= r;
        const op = vis ? (r === c ? 0.85 : 0.22 + 0.38 / (r - c + 1)) : 0.05;
        roundRect(ctx, 154 + c * 35, 154 + r * 35, 27, 27, 5);
        ctx.fillStyle = vis ? hexAlpha(accent, op) : 'rgba(244,237,226,0.06)'; ctx.fill();
      }
    }
    roundRect(ctx, 476, 132, 292, 150, 14); ctx.fillStyle = '#171923'; ctx.fill();
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 498, 176 + i * 32, 248, 24, 6);
      ctx.fillStyle = 'rgba(244,237,226,0.1)'; ctx.fill();
    }
    roundRect(ctx, 476, 298, 292, 154, 14); ctx.fillStyle = '#171923'; ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(498, 424); ctx.bezierCurveTo(540, 370, 588, 352, 646, 344); ctx.lineTo(748, 332); ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(748, 332, 7, 0, Math.PI * 2); ctx.fill();
  } else if (p.motif === 'sequence-wave') {
    roundRect(ctx, 132, 132, 636, 218, 14); ctx.fillStyle = '#13151e'; ctx.fill();
    [205, 255, 305].forEach((y, idx) => {
      ctx.strokeStyle = hexAlpha(accent, 0.45 + idx * 0.2); ctx.lineWidth = idx === 1 ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(164, y); ctx.quadraticCurveTo(450, y - 54 - idx * 6, 736, y); ctx.stroke();
      [180, 290, 400, 510, 620, 720].forEach((x, j) => {
        ctx.fillStyle = j === 5 ? accent : 'rgba(244,237,226,0.5)';
        ctx.beginPath(); ctx.arc(x, y - Math.sin((j + 1) * 0.55) * 14, j === 5 ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      });
    });
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 132 + i * 218, 370, 200, 96, 14); ctx.fillStyle = '#171923'; ctx.fill();
      roundRect(ctx, 152 + i * 218, 418, 136, 14, 7); ctx.fillStyle = i === 0 ? hexAlpha(accent, 0.72) : 'rgba(244,237,226,0.38)'; ctx.fill();
    }
  } else if (p.motif === 'token-flow') {
    roundRect(ctx, 132, 132, 265, 334, 14); ctx.fillStyle = '#13151e'; ctx.fill();
    for (let i = 0; i < 11; i++) {
      roundRect(ctx, 154, 182 + i * 24, 215 - (i % 3) * 32, 10, 5);
      ctx.fillStyle = i % 4 === 0 ? hexAlpha(accent, 0.65) : 'rgba(244,237,226,0.2)'; ctx.fill();
    }
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(406, 205); ctx.bezierCurveTo(455, 205, 455, 298, 502, 298);
    ctx.moveTo(406, 298); ctx.lineTo(502, 298);
    ctx.moveTo(406, 392); ctx.bezierCurveTo(455, 392, 455, 298, 502, 298);
    ctx.stroke();
    ctx.fillStyle = hexAlpha(accent, 0.3); ctx.beginPath(); ctx.arc(454, 298, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    roundRect(ctx, 510, 180, 258, 236, 14); ctx.fillStyle = '#171923'; ctx.fill();
    roundRect(ctx, 532, 232, 214, 14, 7); ctx.fillStyle = hexAlpha(accent, 0.85); ctx.fill();
    roundRect(ctx, 532, 256, 184, 14, 7); ctx.fillStyle = hexAlpha(secondary, 0.72); ctx.fill();
    roundRect(ctx, 532, 280, 146, 14, 7); ctx.fillStyle = 'rgba(244,237,226,0.45)'; ctx.fill();
  }
  ctx.restore();
}

function finishFrostFromSource(src, W, H, cacheKey) {
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const oCtx = out.getContext('2d');
  if (!oCtx) return '';

  oCtx.fillStyle = '#181a24';
  oCtx.fillRect(0, 0, W, H);
  oCtx.save();
  if ('filter' in oCtx) {
    oCtx.filter = 'blur(1.2px) saturate(1.06) brightness(1.02)';
  }
  oCtx.drawImage(src, -3, -3, W + 6, H + 6);
  oCtx.restore();

  const glaze = oCtx.createLinearGradient(0, 0, W, H);
  glaze.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  glaze.addColorStop(0.45, 'rgba(254, 215, 165, 0.015)');
  glaze.addColorStop(1, 'rgba(18, 20, 28, 0.12)');
  oCtx.fillStyle = glaze;
  oCtx.fillRect(0, 0, W, H);

  let url = '';
  try {
    url = out.toDataURL('image/webp', 0.82);
  } catch {
    url = out.toDataURL('image/png');
  }
  THUMB_CACHE.set(cacheKey, url);
  return url;
}

export function getFrostedThumbUrl(project, onImageReady) {
  if (!project || typeof document === 'undefined') return '';
  const heroImg = project.galleryLabels?.[0]?.image;
  const cacheKey = heroImg ? `${project.id}:${heroImg}` : project.id;
  if (THUMB_CACHE.has(cacheKey)) return THUMB_CACHE.get(cacheKey);

  const W = 360;
  const H = 240;

  // If this project uses a real hero screenshot, bake its frosted 360x240 thumbnail from that actual image!
  if (heroImg) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const src = document.createElement('canvas');
      src.width = W;
      src.height = H;
      const sCtx = src.getContext('2d');
      if (!sCtx) return;
      const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      sCtx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      const baked = finishFrostFromSource(src, W, H, cacheKey);
      if (baked && onImageReady) onImageReady(project.id, baked);
    };
    img.src = heroImg;
    return heroImg;
  }

  // Render at clean lightweight low-res (360x240) with subtle 1.2px satin mist
  const src = document.createElement('canvas');
  src.width = W;
  src.height = H;
  const sCtx = src.getContext('2d');
  if (!sCtx) return '';

  sCtx.save();
  sCtx.scale(W / 900, H / 600);
  drawProjectScene(sCtx, project);
  sCtx.restore();

  return finishFrostFromSource(src, W, H, cacheKey);
}
