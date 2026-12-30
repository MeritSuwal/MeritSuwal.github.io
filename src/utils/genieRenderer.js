/**
 * True non-linear macOS Dock Genie Effect renderer (Option A — 40-row horizontal strip mesh).
 * Renders a crisp HiDPI offscreen snapshot of the Contact dialog surface + typography,
 * then warps it across 40 horizontal strips along a staggered cubic S-curve funnel
 * locked to exact `originRect -> targetRect` coordinates with automatic `fromBelow` flipping.
 */

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Builds a pixel-sharp offscreen <canvas> matching the live Contact modal's geometry,
 * styling, and current form/submitted state so closing warps the user's exact typed text.
 */
export function buildContactModalSnapshot(
  width,
  height,
  domain = 'meritsuwal.com.np',
  { form = {}, submitted = false, email = 'meritssuwal@gmail.com' } = {}
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(260, Math.round(width));
  const h = Math.max(320, Math.round(height));

  const off = document.createElement('canvas');
  off.width = Math.round(w * dpr);
  off.height = Math.round(h * dpr);
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.scale(dpr, dpr);

  // Rounded dialog card surface
  drawRoundedRectPath(ctx, 0.5, 0.5, w - 1, h - 1, 24);
  ctx.save();
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, 'rgba(26, 27, 37, 0.98)');
  bg.addColorStop(1, 'rgba(20, 21, 29, 0.98)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle top champagne shimmer line
  const topGlow = ctx.createLinearGradient(0, 0, w, 0);
  topGlow.addColorStop(0, 'rgba(254, 215, 165, 0)');
  topGlow.addColorStop(0.5, 'rgba(254, 215, 165, 0.45)');
  topGlow.addColorStop(1, 'rgba(254, 215, 165, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, w, 1.5);

  const padX = w < 440 ? 28 : 36;

  // Clean architectural shell (no competing synthetic text that could ghost against webfonts on handoff)
  ctx.fillStyle = '#9E6752';
  ctx.beginPath();
  ctx.arc(padX + 7, 34, 7, 0, Math.PI * 2);
  ctx.fill();

  // Subtle top bar accent & close pill silhouette
  drawRoundedRectPath(ctx, padX + 24, 30, 140, 8, 4);
  ctx.fillStyle = 'rgba(115, 118, 106, 0.35)';
  ctx.fill();

  const pillW = 74;
  const pillH = 26;
  drawRoundedRectPath(ctx, w - padX - pillW, 21, pillW, pillH, 13);
  ctx.fillStyle = 'rgba(32, 33, 43, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(254, 215, 165, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Soft abstract headline & row bars matching the modal's exact rhythm (zero text ghosting)
  let y = 84;
  [0.54, 0.38, 0.44].forEach((ratio, idx) => {
    drawRoundedRectPath(ctx, padX, y, (w - padX * 2) * ratio, 22, 11);
    ctx.fillStyle = idx === 2 ? 'rgba(254, 215, 165, 0.24)' : 'rgba(244, 237, 226, 0.14)';
    ctx.fill();
    y += 34;
  });

  if (submitted) {
    y += 28;
    const cardH = Math.min(200, Math.max(150, h - y - 34));
    drawRoundedRectPath(ctx, padX, y, w - padX * 2, cardH, 18);
    ctx.fillStyle = 'rgba(45, 67, 84, 0.34)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 215, 165, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(254, 215, 165, 0.8)';
    ctx.beginPath();
    ctx.arc(padX + 40, y + 42, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    y += 26;
    const rows = [form.name, form.email, form.organization, form.services, form.message];
    const rowGap = Math.max(60, Math.min(74, (h - y - 82) / rows.length));
    rows.forEach((val) => {
      if (y > h - 66) return;
      ctx.strokeStyle = 'rgba(254, 215, 165, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(w - padX, y);
      ctx.stroke();

      drawRoundedRectPath(ctx, padX, y + 18, 16, 7, 3.5);
      ctx.fillStyle = 'rgba(115, 118, 106, 0.35)';
      ctx.fill();

      drawRoundedRectPath(ctx, padX + 34, y + 16, (w - padX * 2) * 0.42, 9, 4.5);
      ctx.fillStyle = 'rgba(244, 237, 226, 0.18)';
      ctx.fill();

      const hasVal = Boolean(val && String(val).trim().length > 0);
      drawRoundedRectPath(ctx, padX + 34, y + 36, (w - padX * 2) * (hasVal ? 0.56 : 0.32), 8, 4);
      ctx.fillStyle = hasVal ? 'rgba(254, 215, 165, 0.35)' : 'rgba(244, 237, 226, 0.08)';
      ctx.fill();

      y += rowGap;
    });

    if (h - 60 > y - 10) {
      const ctaW = 144;
      const ctaH = 40;
      drawRoundedRectPath(ctx, w - padX - ctaW, h - 60, ctaW, ctaH, 20);
      ctx.fillStyle = 'rgba(254, 215, 165, 0.85)';
      ctx.fill();
    }
  }

  ctx.restore();

  // Crisp 1px rounded border
  drawRoundedRectPath(ctx, 0.5, 0.5, w - 1, h - 1, 24);
  ctx.strokeStyle = 'rgba(254, 215, 165, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();

  return off;
}

/**
 * Renders one frame of the true non-linear 40-strip Genie funnel onto `canvas`.
 *
 * @param {HTMLCanvasElement} canvas - full-viewport overlay canvas
 * @param {HTMLCanvasElement} snapshot - HiDPI offscreen dialog snapshot
 * @param {{left:number,top:number,right:number,bottom:number,width:number,height:number}} origin
 * @param {{left:number,top:number,right:number,bottom:number,width:number,height:number}} target
 * @param {number} t - global progress in [0, 1] (0 = pinched into trigger, 1 = full dialog)
 * @param {number} [strips=40] - number of horizontal mesh strips
 */
export function drawGenieFrame(canvas, snapshot, origin, target, t, strips = 96, forceVertical = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !snapshot) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const needW = Math.round(vw * dpr);
  const needH = Math.round(vh * dpr);
  if (canvas.width !== needW || canvas.height !== needH) {
    canvas.width = needW;
    canvas.height = needH;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);

  if (t <= 0.001) return;

  // Detect sideways right emergence (Hero) vs upward emergence from top-center point (Footer / mobile)
  const opensToRight = !forceVertical && target.left >= origin.right + 12;
  const targetCenterY = target.top + target.height / 2;
  const originCenterY = origin.top + origin.height / 2;
  const fromBelow = originCenterY >= targetCenterY;

  // Fade opacity in quickly over first 16% so the emerging funnel feels solid immediately
  const alpha = clamp(t / 0.16, 0, 1);
  ctx.save();
  // Apply outside-pill clip only when resting dialog sits cleanly outside that half-plane
  if (opensToRight && target.left >= origin.right + 4) {
    ctx.beginPath();
    ctx.rect(origin.right + 2, 0, Math.max(0, vw - (origin.right + 2)), vh);
    ctx.clip();
  } else if (!opensToRight && fromBelow && target.bottom <= origin.top - 2) {
    ctx.beginPath();
    ctx.rect(0, 0, vw, Math.max(0, origin.top - 2));
    ctx.clip();
  } else if (!opensToRight && !fromBelow && target.top >= origin.bottom + 2) {
    ctx.beginPath();
    ctx.rect(0, origin.bottom + 2, vw, Math.max(0, vh - (origin.bottom + 2)));
    ctx.clip();
  }
  ctx.globalAlpha = alpha;

  const srcW = snapshot.width;
  const srcH = snapshot.height;

  if (opensToRight) {
    // SIDEWAYS GENIE (96 vertical strips): emerges from a single point at the right outer tip of the pill
    const cols = Math.max(strips, 96);
    const anchorX = origin.right + 4;
    const anchorY = origin.top + origin.height / 2;
    const pt = { left: anchorX - 1, right: anchorX + 1, top: anchorY - 1, bottom: anchorY + 1 };

    const fastH = easeOutCubic(clamp(t * 1.24, 0, 1));
    const slowH = easeInOutQuad(clamp((t - 0.16) / 0.84, 0, 1));
    const leftX = lerp(pt.left, target.left, slowH);
    const rightX = lerp(pt.right, target.right, fastH);

    const vDelay = 0.08;
    const vStagger = 0.44;
    const vSpan = Math.max(0.05, 1 - vDelay - vStagger);
    const sliceSrcW = srcW / cols;

    for (let i = 0; i < cols; i++) {
      const u0 = i / cols;
      const u1 = (i + 1) / cols;
      const uMid = (u0 + u1) * 0.5;

      const uPinch = 1 - uMid;
      const colT = clamp((t - vDelay - uPinch * vStagger) / vSpan, 0, 1);
      const eV = Math.pow(smoothstep(colT), 1.18);

      const topEdge = lerp(pt.top, target.top, eV);
      const bottomEdge = lerp(pt.bottom, target.bottom, eV);
      const colHeight = Math.max(1, bottomEdge - topEdge);

      const x0 = lerp(leftX, rightX, u0);
      const x1 = lerp(leftX, rightX, u1);
      const colWidth = Math.max(0.75, x1 - x0 + 0.6);

      ctx.drawImage(
        snapshot,
        i * sliceSrcW,
        0,
        sliceSrcW,
        srcH,
        x0,
        topEdge,
        colWidth,
        colHeight
      );
    }

    // Smooth greyish-slate -> dusk -> obsidian color morph along the horizontal funnel
    const veilAlpha = Math.pow(clamp(1 - t / 0.82, 0, 1), 1.25);
    if (veilAlpha > 0.005) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = veilAlpha;
      const grad = ctx.createLinearGradient(leftX, 0, rightX, 0);
      grad.addColorStop(0, 'rgba(72, 78, 90, 0.96)');
      grad.addColorStop(0.45, 'rgba(54, 58, 70, 0.84)');
      grad.addColorStop(1, 'rgba(24, 25, 34, 0.58)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    // UPWARD / DOWNWARD GENIE (96 horizontal strips): emerges from a single point at top-center (or bottom-center) of the pill
    const rows = Math.max(strips, 96);
    const anchorX = origin.left + origin.width / 2;
    const anchorY = fromBelow ? origin.top - 4 : origin.bottom + 4;
    const pt = { left: anchorX - 1.5, right: anchorX + 1.5, top: anchorY - 1, bottom: anchorY + 1 };

    const fastCurve = easeOutCubic(clamp(t * 1.48, 0, 1));
    const slowCurve = easeInOutQuad(clamp((t - 0.24) / 0.76, 0, 1));

    const topY = fromBelow
      ? lerp(pt.top, target.top, fastCurve)
      : lerp(pt.top, target.top, slowCurve);
    const bottomY = fromBelow
      ? lerp(pt.bottom, target.bottom, slowCurve)
      : lerp(pt.bottom, target.bottom, fastCurve);

    const hDelay = 0.16;
    const stagger = 0.52;
    const hSpan = Math.max(0.05, 1 - hDelay - stagger);
    const sliceSrcH = srcH / rows;

    for (let i = 0; i < rows; i++) {
      const v0 = i / rows;
      const v1 = (i + 1) / rows;
      const vMid = (v0 + v1) * 0.5;

      const vPinch = fromBelow ? vMid : 1 - vMid;
      const rowT = clamp((t - hDelay - vPinch * stagger) / hSpan, 0, 1);
      const e = Math.pow(smoothstep(rowT), 1.32);

      const leftEdge = lerp(pt.left, target.left, e);
      const rightEdge = lerp(pt.right, target.right, e);
      const rowWidth = Math.max(1, rightEdge - leftEdge);

      const y0 = lerp(topY, bottomY, v0);
      const y1 = lerp(topY, bottomY, v1);
      const rowHeight = Math.max(0.75, y1 - y0 + 0.6);

      ctx.drawImage(
        snapshot,
        0,
        i * sliceSrcH,
        srcW,
        sliceSrcH,
        leftEdge,
        y0,
        rowWidth,
        rowHeight
      );
    }

    const veilAlpha = Math.pow(clamp(1 - t / 0.82, 0, 1), 1.25);
    if (veilAlpha > 0.005) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = veilAlpha;
      const grad = fromBelow
        ? ctx.createLinearGradient(0, bottomY, 0, topY)
        : ctx.createLinearGradient(0, topY, 0, bottomY);
      grad.addColorStop(0, 'rgba(72, 78, 90, 0.96)');
      grad.addColorStop(0.45, 'rgba(54, 58, 70, 0.84)');
      grad.addColorStop(1, 'rgba(24, 25, 34, 0.58)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  ctx.restore();
}
