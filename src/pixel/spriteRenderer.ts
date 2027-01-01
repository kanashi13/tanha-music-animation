import { drawDitherGlow } from './pixelPalette';

export type CharPose = 'walk' | 'idle' | 'smoke' | 'headDown' | 'headUp';

export interface SpriteDrawOpts {
  x: number;
  y: number;
  facing?: 1 | -1;
  pose: CharPose;
  time: number;
  rimWarm?: string;
  rimCool?: string;
  scale?: number;
  showEmber?: boolean;
  isBlinking?: boolean;
  alpha?: number;
  hoodLift?: number;
  tintSilhouette?: string;
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawPutakSide(ctx: CanvasRenderingContext2D, opts: SpriteDrawOpts) {
  const {
    x,
    y,
    facing = 1,
    pose,
    time,
    rimWarm = '#ffd28e',
    rimCool = '#5ba8d8',
    scale = 1,
    showEmber = true,
    isBlinking = false,
    alpha = 1,
    tintSilhouette,
  } = opts;

  const isWalk = pose === 'walk';
  const walkCycle = time * 6.8;
  const step = isWalk ? Math.sin(walkCycle) : 0;
  const stepOpp = isWalk ? Math.sin(walkCycle + Math.PI) : 0;
  const bob = isWalk ? Math.abs(Math.sin(walkCycle)) * 2 : Math.sin(time * 2.2) > 0.35 ? 1 : 0;
  const breathe = Math.sin(time * 2.1) * 0.6;

  const headTiltY = pose === 'headDown' ? 2 : pose === 'headUp' ? -2 : 0;
  const headShiftX = pose === 'headDown' ? 2 : pose === 'headUp' ? -1 : 0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(facing * scale, scale);

  const skinBase = tintSilhouette ?? '#bd8c68';
  const skinDark = tintSilhouette ?? '#8b6146';
  const skinHi = tintSilhouette ?? '#e0ae86';
  const jacket = tintSilhouette ?? '#141720';
  const jacketMid = tintSilhouette ?? '#1f2533';
  const jacketDark = tintSilhouette ?? '#0a0c12';
  const pants = tintSilhouette ?? '#10131a';
  const boot = tintSilhouette ?? '#08090d';
  const hairDark = tintSilhouette ?? '#1d1611';
  const hairBlonde = tintSilhouette ?? '#c4a46c';
  const beardCol = tintSilhouette ?? '#18120e';

  if (!tintSilhouette) {
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fillRect(-13, -1, 26, 3);
  }

  const legStrideA = Math.round(step * 7);
  const legStrideB = Math.round(stepOpp * 7);
  const legLiftA = isWalk ? Math.max(0, Math.round(Math.cos(walkCycle) * 2)) : 0;
  const legLiftB = isWalk ? Math.max(0, Math.round(Math.cos(walkCycle + Math.PI) * 2)) : 0;

  px(ctx, -4 + legStrideB, -24 - legLiftB, 6, 13, jacketDark);
  px(ctx, -4 + legStrideB, -12 - legLiftB, 5, 10, '#0a0c11');
  px(ctx, -4 + legStrideB, -4 - legLiftB, 9, 4, boot);

  px(ctx, -2 + legStrideA, -25 - legLiftA, 7, 14, pants);
  px(ctx, -2 + legStrideA, -12 - legLiftA, 6, 10, jacket);
  px(ctx, -2 + legStrideA, -4 - legLiftA, 10, 4, boot);
  if (!tintSilhouette) {
    px(ctx, 4 + legStrideA, -24 - legLiftA, 1, 18, rimWarm);
    px(ctx, -2 + legStrideA, -24 - legLiftA, 1, 14, rimCool);
    px(ctx, 5 + legStrideA, -2 - legLiftA, 3, 1, '#3a4254');
  }

  const ty = -47 + bob;
  px(ctx, -8, ty, 17, 24, jacket);
  px(ctx, -6, ty + 2, 12, 20, jacketMid);
  px(ctx, -9, ty + 3, 3, 19, jacketDark);
  px(ctx, 6, ty + 2, 3, 19, jacketDark);
  px(ctx, -8, ty + 22, 17, 2, '#0c0f16');
  px(ctx, 1, ty + 1, 5, 4, '#090b10');
  if (!tintSilhouette) {
    px(ctx, 8, ty + 2, 1, 19, rimWarm);
    px(ctx, -8, ty + 3, 1, 18, rimCool);
    px(ctx, 4, ty + 4, 1, 14, '#363d4f');
  }

  const armSwingB = Math.round(step * 4);
  px(ctx, -7 + armSwingB, ty + 5, 4, 14, jacketDark);
  px(ctx, -6 + armSwingB, ty + 18, 3, 3, skinDark);

  let emberX = 0;
  let emberY = 0;
  if (pose === 'smoke') {
    const raise = 0.5 + 0.5 * Math.sin(time * 1.45);
    const handX = Math.round(7 + raise * 2);
    const handY = Math.round(ty - 4 - raise * 3);
    px(ctx, 1, ty + 4, 6, 8, jacketMid);
    px(ctx, 5, handY + 2, 4, 7, jacket);
    px(ctx, handX, handY, 3, 3, skinBase);
    if (!tintSilhouette) {
      px(ctx, handX + 2, handY, 1, 1, '#08090c');
      px(ctx, handX + 3, handY + 1, 5, 1, '#e8e0d2');
      emberX = handX + 8;
      emberY = handY + 1;
    }
  } else {
    const armSwingA = Math.round(stepOpp * 5);
    px(ctx, -1 + armSwingA, ty + 4, 5, 11, jacketMid);
    px(ctx, 0 + armSwingA, ty + 13, 4, 7, jacket);
    px(ctx, 1 + armSwingA, ty + 19, 3, 3, skinBase);
    if (!tintSilhouette) {
      px(ctx, 4 + armSwingA, ty + 5, 1, 13, rimWarm);
      px(ctx, 3 + armSwingA, ty + 20, 1, 1, '#08090c');
      if (showEmber) {
        px(ctx, 4 + armSwingA, ty + 20, 5, 1, '#dfd6c8');
        emberX = 9 + armSwingA;
        emberY = ty + 20;
      }
    }
  }

  const hx = -1 + headShiftX;
  const hy = Math.round(ty - 17 + headTiltY + breathe * 0.4);

  px(ctx, hx, hy + 13, 6, 5, skinDark);
  px(ctx, hx + 4, hy + 13, 2, 4, skinBase);

  px(ctx, hx - 5, hy - 2, 12, 14, hairDark);
  px(ctx, hx - 4, hy - 3, 10, 4, hairBlonde);
  px(ctx, hx - 1, hy - 2, 6, 2, hairDark);
  px(ctx, hx - 8, hy + 1, 4, 5, hairDark);
  px(ctx, hx - 7, hy + 1, 2, 2, hairBlonde);

  px(ctx, hx + 1, hy, 8, 12, skinBase);
  px(ctx, hx + 6, hy + 1, 3, 4, skinHi);
  px(ctx, hx + 8, hy + 5, 2, 3, skinHi);
  px(ctx, hx + 7, hy + 8, 2, 2, skinBase);
  px(ctx, hx + 6, hy + 10, 3, 3, skinBase);
  px(ctx, hx + 1, hy + 5, 2, 3, skinDark);

  px(ctx, hx + 1, hy + 8, 7, 5, beardCol);
  px(ctx, hx + 6, hy + 8, 3, 2, beardCol);
  px(ctx, hx + 4, hy + 12, 5, 2, beardCol);

  if (!tintSilhouette) {
    px(ctx, hx + 5, hy + 3, 4, 1, beardCol);
    if (isBlinking) {
      px(ctx, hx + 6, hy + 5, 2, 1, skinDark);
    } else {
      px(ctx, hx + 6, hy + 4, 2, 2, '#f0ece4');
      px(ctx, hx + 7, hy + 4, 1, 2, '#3d3321');
    }
    px(ctx, hx + 8, hy + 2, 1, 1, '#e8f0fa');
    px(ctx, hx + 8, hy + 4, 1, 1, '#cdd8e6');
    px(ctx, hx + 4, hy + 7, 1, 1, '#202630');
    px(ctx, hx + 9, hy + 5, 1, 2, rimWarm);
    px(ctx, hx - 8, hy + 1, 1, 4, rimCool);
  }

  if (showEmber && !tintSilhouette && emberX !== 0) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 7.5);
    px(ctx, emberX, emberY, 2, 1, pulse > 0.78 ? '#ffe28a' : '#ff6824');
    drawDitherGlow(ctx, emberX + 1, emberY, 8, '#ff6824', 0.32 * pulse, 1);
  }

  ctx.restore();
}

export function drawPouriaSide(ctx: CanvasRenderingContext2D, opts: SpriteDrawOpts) {
  const {
    x,
    y,
    facing = -1,
    time,
    rimCool = '#6cb6f2',
    scale = 1,
    hoodLift = 0.2,
    alpha = 1,
  } = opts;

  const breath = Math.sin(time * 1.65) * 0.8;
  const bowedY = Math.round((1 - hoodLift) * 4);
  const bowedX = Math.round((1 - hoodLift) * 2);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(facing * scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fillRect(-13, -1, 26, 3);

  px(ctx, -4, -24, 6, 20, '#0a0d14');
  px(ctx, 1, -24, 6, 20, '#0f141e');
  px(ctx, -4, -4, 9, 4, '#06080d');
  px(ctx, 1, -4, 10, 4, '#07090f');
  px(ctx, 7, -23, 1, 18, '#28364a');

  const ty = -48 + Math.round(breath * 0.5);
  px(ctx, -10, ty, 19, 26, '#0d111a');
  px(ctx, -8, ty + 2, 15, 22, '#141b29');
  px(ctx, -11, ty + 4, 3, 21, '#080b12');
  px(ctx, 5, ty + 3, 4, 21, '#0b0e16');
  px(ctx, 3, ty + 14, 6, 5, '#090c14');
  px(ctx, -10, ty + 2, 1, 22, rimCool);
  px(ctx, 8, ty + 2, 1, 19, '#324864');

  const hy = ty - 15 + bowedY;
  const hx = -2 + bowedX;
  px(ctx, hx - 9, hy - 3, 18, 17, '#0d121c');
  px(ctx, hx - 10, hy + 2, 4, 12, '#090c14');
  px(ctx, hx - 6, hy - 4, 13, 4, '#182233');
  px(ctx, hx + 6, hy - 2, 3, 15, '#121926');

  px(ctx, hx + 2, hy + 2, 6, 10, '#6a5b54');
  px(ctx, hx + 6, hy + 5, 2, 3, '#887872');
  px(ctx, hx + 2, hy + 8, 6, 4, '#141216');
  if (hoodLift > 0.35) {
    px(ctx, hx + 6, hy + 4, 2, 1, '#c8e4ff');
  }
  px(ctx, hx - 7, hy - 4, 13, 1, rimCool);
  px(ctx, hx - 10, hy + 1, 1, 12, rimCool);

  ctx.restore();
}

export function drawThirdEyeTattoo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  skinCol: string
) {
  const ink = '#1c242c';
  const soft = '#2f3b47';

  px(ctx, cx - 12, cy - 1, 24, 3, ink);
  px(ctx, cx - 9, cy - 3, 18, 7, ink);
  px(ctx, cx - 5, cy - 4, 10, 9, ink);

  px(ctx, cx - 14, cy, 2, 1, soft);
  px(ctx, cx + 12, cy, 2, 1, soft);

  px(ctx, cx - 10, cy, 20, 1, skinCol);
  px(ctx, cx - 7, cy - 2, 14, 5, skinCol);
  px(ctx, cx - 4, cy - 3, 8, 7, skinCol);

  px(ctx, cx - 3, cy - 2, 6, 5, soft);
  px(ctx, cx - 2, cy - 1, 4, 3, ink);
  px(ctx, cx - 1, cy - 1, 1, 1, skinCol);

  px(ctx, cx, cy - 7, 1, 3, soft);
  px(ctx, cx - 5, cy - 6, 1, 2, soft);
  px(ctx, cx + 4, cy - 6, 1, 2, soft);
  px(ctx, cx - 9, cy - 4, 1, 2, soft);
  px(ctx, cx + 8, cy - 4, 1, 2, soft);
}

export function drawReptileEyeInsert(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number
) {
  const slideIn = progress < 0.14 ? progress / 0.14 : progress > 0.86 ? (1 - progress) / 0.14 : 1;
  const bandH = Math.round(74 * Math.min(1, slideIn * 1.2));
  if (bandH < 4) return;
  const by = Math.round((h - bandH) / 2) - 8;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, by, w, bandH);
  ctx.clip();

  px(ctx, 0, by, w, bandH, '#090b10');
  const cx = Math.round(w / 2);
  const cy = by + Math.round(bandH / 2);

  px(ctx, cx - 150, by, 300, bandH, '#7a523c');
  px(ctx, cx - 118, by, 236, bandH, '#a47354');
  px(ctx, cx - 72, by, 144, bandH, '#bf8a68');
  for (let i = -130; i < 130; i += 6) {
    px(ctx, cx + i, cy - 26 + (Math.abs(i) % 5), 2, 1, 'rgba(60,30,18,0.22)');
    px(ctx, cx + i + 3, cy + 20 + (Math.abs(i * 3) % 5), 2, 1, 'rgba(60,30,18,0.2)');
  }

  drawThirdEyeTattoo(ctx, cx, cy - 20, '#bf8a68');

  for (const side of [-1, 1]) {
    const ex = cx + side * 66;
    px(ctx, ex - 28, cy - 22, 56, 7, '#18120e');
    px(ctx, ex - 22, cy - 25, 44, 4, '#241b15');

    if (side === 1) {
      px(ctx, ex + 26, cy - 26, 4, 4, '#d8e4f2');
      px(ctx, ex + 27, cy - 26, 2, 1, '#ffffff');
      px(ctx, ex + 24, cy - 14, 4, 4, '#c4d2e4');
      px(ctx, ex + 25, cy - 14, 2, 1, '#ffffff');
      px(ctx, ex + 26, cy - 22, 2, 8, '#7e8fa6');
    }

    const isBlink = progress > 0.42 && progress < 0.54;
    const isReptile = side === 1 && progress >= 0.48;

    if (isBlink) {
      px(ctx, ex - 22, cy - 1, 44, 4, '#2a1a12');
      px(ctx, ex - 20, cy + 3, 40, 2, '#624130');
    } else {
      px(ctx, ex - 24, cy - 7, 48, 14, '#1b110d');
      px(ctx, ex - 20, cy - 5, 40, 10, '#e8e2d8');
      if (isReptile) {
        px(ctx, ex - 10, cy - 5, 20, 10, '#967622');
        px(ctx, ex - 8, cy - 5, 16, 10, '#d8b43c');
        px(ctx, ex - 2, cy - 5, 4, 10, '#0a0806');
        px(ctx, ex - 4, cy - 3, 2, 2, '#ffffff');
        drawDitherGlow(ctx, ex, cy, 34, '#e6b83c', 0.25, 2);
      } else {
        px(ctx, ex - 9, cy - 5, 18, 10, '#4f4628');
        px(ctx, ex - 6, cy - 4, 12, 8, '#665b32');
        px(ctx, ex - 3, cy - 2, 6, 4, '#0c0a08');
        px(ctx, ex - 5, cy - 4, 2, 2, '#ffffff');
      }
      px(ctx, ex - 24, cy - 8, 48, 2, '#120c09');
    }
  }

  px(ctx, 0, by, w, 1, 'rgba(235,240,248,0.65)');
  px(ctx, 0, by + bandH - 1, w, 1, 'rgba(235,240,248,0.65)');
  ctx.restore();
}
