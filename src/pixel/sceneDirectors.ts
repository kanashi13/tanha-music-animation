import { drawDitherGlow, fillDitheredGradient, pHash } from './pixelPalette';
import { drawPouriaSide, drawPutakSide, drawThirdEyeTattoo } from './spriteRenderer';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawBlindSkyEye(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number, time: number) {
  const cx = Math.round(w / 2);
  const cy = 66;
  const openH = Math.round(Math.sin(Math.min(1, p * 1.15) * Math.PI * 0.5) * 18);
  if (openH < 2) return;

  drawDitherGlow(ctx, cx, cy, 78, '#8aa8cc', 0.2, 2);
  ctx.save();
  ctx.fillStyle = '#0d1422';
  for (let x = -54; x <= 54; x += 2) {
    const t = Math.abs(x) / 54;
    const h = Math.round((1 - t * t) * (openH + 4));
    ctx.fillRect(cx + x, cy - h, 2, h * 2);
  }
  ctx.fillStyle = '#b4c6dc';
  for (let x = -46; x <= 46; x += 2) {
    const t = Math.abs(x) / 46;
    const h = Math.round((1 - t * t) * openH);
    ctx.fillRect(cx + x, cy - h, 2, h * 2);
  }

  ctx.fillStyle = '#dde7f2';
  ctx.fillRect(cx - 12, cy - Math.min(openH, 10), 24, Math.min(openH, 10) * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 5, cy - 3, 10, 6);

  if (Math.sin(time * 18) > 0.72) {
    ctx.fillStyle = '#e8f4ff';
    for (let y = cy + openH; y < groundY - 22; y += 6) {
      px(ctx, cx + Math.round(Math.sin(y * 0.25 + time) * 8), y, 2, 6, '#e8f4ff');
    }
  }
  ctx.restore();
}

export function drawMotherMemoryRoom(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number, time: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#140c08', '#332016', 2);

  for (let x = 16; x < w; x += 24) {
    px(ctx, x, 0, 1, groundY, 'rgba(255,196,120,0.05)');
  }

  const lx = 268;
  px(ctx, lx, 0, 2, 48, '#0c0806');
  px(ctx, lx - 10, 48, 22, 6, '#5c3c24');
  px(ctx, lx - 4, 54, 10, 3, '#ffe2a6');
  drawDitherGlow(ctx, lx, 58, 92, '#ffbc6b', 0.24, 2);

  px(ctx, 130, 74, 48, 56, '#7a5738');
  px(ctx, 134, 78, 40, 48, '#38251a');
  px(ctx, 148, 90, 12, 12, '#c89a70');
  px(ctx, 142, 102, 24, 18, '#8c6244');

  const fade = Math.max(0.12, 1 - p * 0.72);
  ctx.save();
  ctx.globalAlpha = fade;
  px(ctx, lx - 8, groundY - 58, 16, 16, '#ffd29a');
  px(ctx, lx - 12, groundY - 42, 24, 42, '#b07b50');
  ctx.restore();

  for (let i = 0; i < 22; i++) {
    const dx = lx - 44 + ((i * 19) % 88) + Math.sin(time * 1.4 + i) * 6;
    const dy = groundY - ((time * 16 + i * 13) % 130);
    px(ctx, dx, dy, 2, 2, '#ffe0a8');
  }
  px(ctx, 0, groundY - 4, w, 4, '#241610');
}

export function drawBridgeOverpass(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number) {

  for (let i = 0; i < 36; i++) {
    const bx = Math.round(pHash(i * 5.7) * w);
    const by = groundY - 26 - Math.round(pHash(i * 9.3) * 44);
    const col = i % 3 === 0 ? '#e8a85c' : '#5aa6d8';
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(time * 2 + i);
    px(ctx, bx, by, 3, 2, col);
  }
  ctx.globalAlpha = 1;

  px(ctx, 0, groundY - 42, w, 4, '#0c1018');
  px(ctx, 0, groundY - 28, w, 2, '#141b26');
  px(ctx, 0, groundY - 14, w, 2, '#141b26');
  for (let x = 24; x < w; x += 64) {
    px(ctx, x, groundY - 46, 5, 46, '#090c12');
    px(ctx, x + 4, groundY - 46, 1, 46, '#364a64');
  }
  px(ctx, 0, groundY - 42, w, 1, '#4a6280');
}

export function drawStudioPressureWall(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, bass: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#090c13', '#151c29', 2);

  const cx = 248;
  const cy = 96;
  ctx.strokeStyle = 'rgba(130,160,196,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    px(ctx, cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 2, 4, 'rgba(200,218,240,0.38)');
  }

  ctx.strokeStyle = '#ff6a5c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(time * 3.8) * 44, cy + Math.sin(time * 3.8) * 44);
  ctx.stroke();

  for (let i = 0; i < 7; i++) {
    const nx = 90 + ((i * 64 + Math.sin(time * 2 + i) * 14) % 300);
    const ny = 42 + (i % 3) * 32 + Math.cos(time * 2.5 + i) * 6;
    px(ctx, nx, ny, 22, 9, '#1b202e');
    px(ctx, nx + 18, ny - 2, 5, 5, '#e84642');
    px(ctx, nx + 3, ny + 4, 12, 2, '#5a6880');
  }

  for (let x = 20; x < w - 20; x += 6) {
    const bh = Math.round(4 + Math.abs(Math.sin(x * 0.14 + time * 9)) * (14 + bass * 26));
    px(ctx, x, groundY - bh - 4, 3, bh, 'rgba(92,168,220,0.35)');
  }
  px(ctx, 0, groundY - 4, w, 4, '#18202c');
}

export function drawHospitalWindow(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#0a0f18', '#16202e', 2);
  const wx = 190;
  const wy = 56;
  const ww = 128;
  const wh = 104;
  fillDitheredGradient(ctx, wx, wy, ww, wh, '#3d2c1e', '#6e4d32', 2);

  px(ctx, wx + 22, wy + 52, 22, 46, '#261a12');
  px(ctx, wx + 26, wy + 38, 14, 14, '#261a12');
  px(ctx, wx + 66, wy + 68, 42, 24, '#2b1c12');
  for (let x = wx + 70; x < wx + 106; x += 6) px(ctx, x, wy + 56, 2, 16, '#1f150e');

  ctx.strokeStyle = '#ffbe70';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x < ww; x += 2) {
    const phase = ((x + time * 60) % 44) / 44;
    let dy = 0;
    if (phase > 0.42 && phase < 0.47) dy = -10;
    else if (phase >= 0.47 && phase < 0.52) dy = 6;
    const py = wy + wh - 12 + dy;
    if (x === 0) ctx.moveTo(wx + x, py);
    else ctx.lineTo(wx + x, py);
  }
  ctx.stroke();

  px(ctx, wx - 4, wy - 4, ww + 8, 4, '#0c1018');
  px(ctx, wx - 4, wy + wh, ww + 8, 4, '#0c1018');
  px(ctx, wx + Math.floor(ww / 2), wy, 3, wh, '#0c1018');
  drawDitherGlow(ctx, wx + ww / 2, wy + wh / 2, 88, '#e8a862', 0.14, 2);
  px(ctx, 0, groundY - 4, w, 4, '#141a24');
}

export function drawWhisperingCrowd(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number) {
  for (let i = 0; i < 8; i++) {
    const sx = Math.round(((w + 60) - ((time * (48 + (i % 3) * 18) + i * 74) % (w + 120))));
    const h = 56 + (i % 3) * 10;
    px(ctx, sx, groundY - h, 16, h, '#090c14');
    px(ctx, sx + 3, groundY - h - 10, 10, 10, '#090c14');
    px(ctx, sx, groundY - h, 1, 22, '#627ea0');
  }

  for (let i = 0; i < 10; i++) {
    const dx = Math.round(((w + 40) - ((time * 220 + i * 62) % (w + 80))));
    const dy = 112 + (i % 5) * 18;
    px(ctx, dx, dy, 18, 2, i % 2 === 0 ? '#e85c54' : '#c0d2e8');
    px(ctx, dx - 3, dy, 3, 1, '#ffffff');
  }
}

export function drawColorDrainingRoom(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number) {
  const splitX = Math.round(w * (0.2 + p * 0.65));
  fillDitheredGradient(ctx, 0, 0, splitX, groundY, '#141820', '#232830', 2);
  fillDitheredGradient(ctx, splitX, 0, w - splitX, groundY, '#26170f', '#4e301e', 2);

  for (let y = 0; y < groundY; y += 4) {
    px(ctx, splitX + Math.round(Math.sin(y * 0.3) * 4), y, 4, 4, '#604535');
  }

  px(ctx, 290, groundY - 34, 48, 4, '#36241a');
  px(ctx, 312, groundY - 52, 3, 18, '#364d36');
  px(ctx, 310, groundY - 56, 7, 5, '#c44642');
  px(ctx, 316 + Math.round(p * 14), groundY - 46 + Math.round(p * 32), 3, 2, '#9e3834');
  px(ctx, 0, groundY - 4, w, 4, '#1b1d24');
}

export function drawBrotherFence(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, p: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#070a12', '#172234', 2);

  drawDitherGlow(ctx, 130, 120, 90, '#e8a85c', 0.16, 2);
  drawDitherGlow(ctx, 350, 120, 90, '#5aa4e0', 0.18, 2);
  drawPutakSide(ctx, { x: 168, y: groundY, facing: 1, pose: 'idle', time, scale: 1.5 });
  drawPouriaSide(ctx, {
    x: 312,
    y: groundY,
    facing: p > 0.4 ? -1 : 1,
    pose: 'idle',
    time,
    hoodLift: p > 0.3 ? Math.min(1, (p - 0.3) * 1.6) : 0.1,
    scale: 1.5,
  });

  const fx = 238;
  px(ctx, fx, 0, 4, groundY, '#0b0e14');
  ctx.fillStyle = 'rgba(130,152,182,0.35)';
  for (let y = 0; y < groundY; y += 8) {
    px(ctx, fx - 6, y, 16, 1, 'rgba(130,152,182,0.28)');
    px(ctx, fx - 3 + (y % 16 === 0 ? 0 : 4), y, 1, 8, 'rgba(130,152,182,0.28)');
  }
}

export function drawEmptySubway(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, p: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#070a0f', '#141c28', 2);

  px(ctx, 0, 92, w, 2, '#222e40');
  px(ctx, 0, 164, w, 2, '#222e40');

  px(ctx, 198, 34, 84, 22, '#0a0e14');
  px(ctx, 200, 36, 80, 18, '#141c26');
  px(ctx, 218, 42, 44, 6, Math.sin(time * 8) > -0.4 ? '#ff6454' : '#5e221e');

  px(ctx, 0, groundY - 4, w, 4, '#c89a32');

  const tx = Math.round(-260 + p * (w + 540));
  px(ctx, tx, groundY - 68, 220, 60, '#10151f');
  for (let wx = 12; wx < 208; wx += 28) {
    px(ctx, tx + wx, groundY - 56, 18, 20, '#ffd898');
  }
  drawDitherGlow(ctx, tx + 216, groundY - 30, 56, '#fff0c8', 0.35, 2);
}

export function drawCloseEmberStudio(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, bass: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#060508', '#140c0c', 2);
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.2) + bass * 0.2;
  drawDitherGlow(ctx, 252, 134, 108 * pulse, '#ff6a26', 0.26, 2);

  px(ctx, 240, 134, 28, 4, '#e0d6c8');
  px(ctx, 266, 134, 6, 4, '#ff7228');
  px(ctx, 270, 134, 2, 4, '#ffe89c');

  drawPutakSide(ctx, {
    x: 206,
    y: groundY + 64,
    facing: 1,
    pose: 'smoke',
    time,
    scale: 2.55,
    rimWarm: '#ff964c',
    rimCool: '#384664',
    showEmber: false,
  });
}

export function drawNeonBarCounter(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, broken: boolean) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#09060e', '#1a1126', 2);

  const flick = Math.sin(time * 14) > -0.35 ? 1 : 0.15;
  ctx.save();
  if (broken) {
    ctx.translate(240, 62);
    ctx.rotate(0.18);
    ctx.translate(-240, -62);
  }
  px(ctx, 198, 44, 84, 30, '#0c0812');
  ctx.fillStyle = broken ? '#42e8ff' : '#ff4688';
  ctx.globalAlpha = flick;
  ctx.fillRect(204, 52, 72, 14);
  ctx.globalAlpha = 1;
  drawDitherGlow(ctx, 240, 59, 64, broken ? '#42e8ff' : '#ff4688', 0.24 * flick, 2);
  ctx.restore();

  px(ctx, 48, groundY - 38, w - 96, 6, '#281812');
  px(ctx, 56, groundY - 32, w - 112, 32, '#140c0c');
  for (let bx = 92; bx < w - 110; bx += 42) {
    px(ctx, bx, groundY - 56, 8, 18, '#1a2d24');
    px(ctx, bx + 2, groundY - 62, 4, 6, '#1a2d24');
    px(ctx, bx + 1, groundY - 46, 6, 7, '#d88e2c');
  }
  if (broken) {

    if (Math.sin(time * 22) > 0.65) {
      px(ctx, 200, 74, 4, 4, '#ffffff');
      px(ctx, 204, 82, 2, 2, '#42e8ff');
    }
  }
}

export function drawPierLanterns(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number, dying: boolean) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#060912', '#172234', 2);

  for (let i = 0; i < 6; i++) {
    const lx = 110 + i * 62;
    const isLit = dying ? i / 6 > p : true;
    px(ctx, lx, groundY - 62, 4, 62, '#141114');
    px(ctx, lx - 3, groundY - 66, 10, 6, '#261d18');
    if (isLit) {
      px(ctx, lx - 1, groundY - 64, 6, 4, '#ffdca0');
      drawDitherGlow(ctx, lx + 2, groundY - 62, 42, '#ffbc6b', 0.28, 2);
    }
  }
  px(ctx, 0, groundY - 4, w, 4, '#1b1a20');
}

export function drawOpeningDoorLight(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#06080d', '#111620', 2);
  const gap = Math.round(4 + p * 34);
  const dx = 376;
  px(ctx, dx - gap, 46, gap, groundY - 46, '#dff4ff');
  drawDitherGlow(ctx, dx - gap / 2, 128, 120, '#8cd4ff', 0.32, 2);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#8ad4ff';
  for (let y = 140; y < groundY; y += 2) {
    const t = (y - 140) / (groundY - 140);
    ctx.globalAlpha = 0.16 * (1 - t * 0.35);
    ctx.fillRect(dx - gap - Math.round(t * 170), y, Math.round(gap + t * 170), 2);
  }
  ctx.restore();
  px(ctx, dx, 42, 12, groundY - 42, '#0a0d12');
}

export function drawGiantKarmaShadows(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number, time: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#0b0408', '#2a0c12', 2);
  const rise = Math.round(p * 42);
  for (let i = 0; i < 3; i++) {
    const sx = 120 + i * 116;
    const sh = 112 + (i === 1 ? 36 : 0) + rise;
    px(ctx, sx - 26, groundY - sh, 52, sh, '#090306');
    px(ctx, sx - 14, groundY - sh - 22, 28, 22, '#090306');

    px(ctx, sx - 26, groundY - sh, 2, sh, '#e84642');
    px(ctx, sx + 24, groundY - sh, 2, sh, '#e84642');
    px(ctx, sx - 14, groundY - sh - 22, 28, 2, '#ff6a62');
    drawDitherGlow(ctx, sx, groundY - sh + 20, 48, '#e83834', 0.12 + 0.06 * Math.sin(time * 3 + i), 2);
  }
  px(ctx, 0, groundY - 3, w, 3, '#220a0e');
}

export function drawTheaterMasks(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, p: number, falling: boolean) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#0e050a', '#240c16', 2);

  px(ctx, 0, 0, 44, groundY, '#3a0d16');
  px(ctx, w - 44, 0, 44, groundY, '#3a0d16');
  px(ctx, 44, 0, 4, groundY, '#621c2a');
  px(ctx, w - 48, 0, 4, groundY, '#621c2a');

  for (let i = 0; i < 6; i++) {
    const mx = 86 + i * 62;
    const drop = falling ? Math.min(groundY - 56, Math.round(Math.pow(Math.max(0, p - i * 0.08), 1.8) * 190)) : 0;
    const my = 56 + (i % 2) * 26 + Math.round(Math.sin(time * 2 + i) * 5) + drop;
    if (!falling || drop < groundY - 60) {
      px(ctx, mx, 0, 1, my, 'rgba(220,226,238,0.35)');
    }
    px(ctx, mx - 10, my, 20, 24, '#e8e4dc');
    px(ctx, mx - 8, my - 2, 16, 2, '#e8e4dc');
    px(ctx, mx - 6, my + 8, 4, 3, '#0b0c10');
    px(ctx, mx + 2, my + 8, 4, 3, '#0b0c10');
    px(ctx, mx - 5, my + 16, 10, 2, '#0b0c10');

    px(ctx, mx + 3, my, 1, 14, '#3a3d46');
    if (falling && drop >= groundY - 60) {

      for (let r = -14; r <= 14; r += 6) px(ctx, mx + r, groundY - 3, 4, 3, '#dcd8d0');
    }
  }
  px(ctx, 0, groundY - 4, w, 4, '#1b1116');
}

export function drawChessboardStage(ctx: CanvasRenderingContext2D, w: number, groundY: number, ruined: boolean) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#070a10', '#161e2c', 2);

  for (let row = 0; row < 4; row++) {
    const ry = groundY - 12 + row * 3;
    for (let cx = 0; cx < w; cx += 24) {
      if ((Math.floor(cx / 24) + row) % 2 === 0) px(ctx, cx, ry, 24, 3, 'rgba(210,220,235,0.16)');
    }
  }

  for (let x = 60; x < w; x += 68) {
    px(ctx, x, 0, 1, groundY - 46, 'rgba(180,206,236,0.22)');
  }

  if (!ruined) {
    for (let i = 0; i < 4; i++) {
      const px0 = 84 + i * 96;
      px(ctx, px0 - 6, groundY - 38, 12, 38, '#0b0f18');
      px(ctx, px0 - 8, groundY - 44, 16, 6, '#0b0f18');
      px(ctx, px0 - 2, groundY - 52, 4, 8, '#0b0f18');
    }
  } else {

    px(ctx, 290, groundY - 14, 48, 12, '#0d121a');
    px(ctx, 336, groundY - 18, 6, 20, '#141c28');
    px(ctx, 342, groundY - 10, 8, 4, '#627894');
  }
}

export function drawOpenWindowWind(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#070b14', '#162438', 2);

  px(ctx, 48, 28, 118, 134, '#182b44');
  px(ctx, 44, 24, 126, 4, '#090c12');
  px(ctx, 44, 162, 126, 4, '#090c12');

  for (let y = 32; y < 166; y += 3) {
    const t = (y - 32) / 134;
    const flap = Math.round(Math.sin(time * 9 - t * 6) * (10 + t * 24) + t * 48);
    px(ctx, 152, y, Math.max(8, flap), 3, 'rgba(210,224,242,0.52)');
  }

  for (let i = 0; i < 8; i++) {
    const sx = Math.round((140 + ((time * 240 + i * 58) % 340)));
    const sy = 64 + (i % 4) * 28 + Math.round(Math.sin(time * 8 + i) * 10);
    px(ctx, sx, sy, 8, 5, '#dce2ea');
  }
}

export function drawSoundwaveScream(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number, bass: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#0e0507', '#260b0e', 2);
  const cx = 216;
  const cy = groundY - 62;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const r = 18 + (((time * 120 + i * 38) % 190));
    ctx.strokeStyle = i % 2 === 0 ? '#ff5248' : '#ffe8e0';
    ctx.lineWidth = 2 + bass * 2;
    ctx.globalAlpha = Math.max(0.08, 1 - r / 195);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  px(ctx, 0, groundY - 4, w, 4, '#240c10');
}

export function drawBurningFilmStrip(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#140c08', '#2c1c12', 2);
  const fy = 58;
  const fh = 54;
  px(ctx, 0, fy, 338, fh, '#0e0a08');
  for (let x = -((Math.floor(time * 32)) % 68); x < 330; x += 68) {

    for (let hx = x; hx < x + 64; hx += 10) {
      px(ctx, hx, fy + 4, 5, 4, '#2c1c12');
      px(ctx, hx, fy + fh - 8, 5, 4, '#2c1c12');
    }
    px(ctx, x + 4, fy + 12, 58, 30, '#4e3320');
    px(ctx, x + 24, fy + 18, 16, 20, '#8c6244');
  }

  for (let y = fy; y < fy + fh; y += 3) {
    const flick = Math.round(Math.sin(time * 14 + y) * 6);
    px(ctx, 334 + flick, y, 8, 3, '#ff6824');
    px(ctx, 332 + flick, y, 3, 3, '#ffe290');
  }
  drawDitherGlow(ctx, 338, fy + 27, 48, '#ff6824', 0.34, 2);
}

export function drawBusStopTornPhoto(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number) {

  px(ctx, 260, groundY - 82, 118, 6, '#141a24');
  px(ctx, 268, groundY - 76, 4, 76, '#1e2736');
  px(ctx, 366, groundY - 76, 4, 76, '#1e2736');
  px(ctx, 272, groundY - 76, 94, 60, 'rgba(90,136,178,0.12)');
  px(ctx, 282, groundY - 20, 74, 4, '#1b202a');

  const split = Math.round(p * 26);
  px(ctx, 232 - split, 84, 18, 42, '#cbb89e');
  px(ctx, 234 - split, 88, 14, 30, '#4e3626');
  px(ctx, 250 + split, 84 + Math.round(p * 8), 18, 42, '#cbb89e');
  px(ctx, 252 + split, 88 + Math.round(p * 8), 14, 30, '#4e3626');
}

export function drawBloodTearInsert(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const bandH = 76;
  const by = Math.round((h - bandH) / 2) - 8;
  const cx = Math.round(w / 2);
  const cy = by + 34;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, by, w, bandH);
  ctx.clip();
  px(ctx, 0, by, w, bandH, '#090b10');
  px(ctx, cx - 150, by, 300, bandH, '#78503c');
  px(ctx, cx - 110, by, 220, bandH, '#a67558');
  drawThirdEyeTattoo(ctx, cx, cy - 17, '#a67558');

  for (const side of [-1, 1]) {
    const ex = cx + side * 62;
    px(ctx, ex - 28, cy - 20, 56, 6, '#18120e');
    if (side === 1) {
      px(ctx, ex + 26, cy - 22, 4, 4, '#d8e4f2');
      px(ctx, ex + 24, cy - 11, 4, 4, '#c4d2e4');
    }
    px(ctx, ex - 22, cy - 7, 44, 14, '#1b0f0c');
    px(ctx, ex - 18, cy - 5, 36, 10, '#ecd2ce');

    px(ctx, ex - 16, cy - 1, 5, 1, '#c9403a');
    px(ctx, ex + 11, cy + 1, 6, 1, '#c9403a');
    px(ctx, ex - 8, cy - 5, 16, 10, '#5a4e2c');
    px(ctx, ex - 3, cy - 2, 6, 4, '#0c0a08');
    px(ctx, ex - 5, cy - 4, 2, 2, '#ffffff');

    if (side === 1) {
      const ty = cy + 8 + Math.round(p * 32);
      px(ctx, ex - 6, cy + 7, 2, Math.max(1, ty - (cy + 7)), 'rgba(200,232,255,0.45)');
      px(ctx, ex - 7, ty, 4, 6, '#d8f0ff');
      px(ctx, ex - 6, ty + 1, 1, 2, '#ffffff');
    }
  }
  px(ctx, 0, by, w, 1, 'rgba(235,240,248,0.65)');
  px(ctx, 0, by + bandH - 1, w, 1, 'rgba(235,240,248,0.65)');
  ctx.restore();
}

export function drawEclipseChiaroscuro(ctx: CanvasRenderingContext2D, w: number, groundY: number, time: number) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.8);
  const bg = pulse > 0.5 ? '#c8d0dc' : '#080a0f';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, groundY);
  const cx = Math.round(w / 2);
  const cy = 88;
  drawDitherGlow(ctx, cx, cy, 88, '#ffffff', 0.45, 2);
  ctx.fillStyle = '#06070a';
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();
}

export function drawReachingHands(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#0d090a', '#281b15', 2);

  const approach = Math.min(1, p / 0.58);
  const eased = 1 - Math.pow(1 - approach, 3);
  const joined = Math.max(0, Math.min(1, (p - 0.54) / 0.16));

  const putakX = 166 + Math.round(eased * 10);
  const otherX = Math.round(334 - eased * 72);
  const armY = groundY - 60;
  const meetX = Math.round((putakX + otherX) / 2);

  drawDitherGlow(ctx, meetX, armY + 4, 72 + eased * 44 + joined * 22, '#ffcb8c', 0.18 + eased * 0.14 + joined * 0.14, 2);

  fillDitheredGradient(ctx, 0, groundY - 22, w, 22, '#1f1511', '#3b281c', 2);

  drawPutakSide(ctx, {
    x: putakX,
    y: groundY,
    facing: 1,
    pose: 'idle',
    time: p * 2.7,
    scale: 1.5,
    showEmber: false,
    rimWarm: joined > 0.2 ? '#ffe0a3' : '#f2bd78',
    rimCool: '#4d7ea8',
  });

  const isWalking = approach < 0.96;
  const stepCycle = p * 18;
  const strideA = isWalking ? Math.round(Math.sin(stepCycle) * 8) : 0;
  const strideB = isWalking ? Math.round(Math.sin(stepCycle + Math.PI) * 8) : 0;
  const bob = isWalking ? Math.abs(Math.sin(stepCycle)) * 2 : Math.round(Math.sin(p * 5) * 0.5);

  ctx.save();
  ctx.globalAlpha = 0.72 + eased * 0.2;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(otherX - 18, groundY - 2, 36, 4);

  px(ctx, otherX - 6 + strideB, groundY - 36, 8, 36, '#3a2920');
  px(ctx, otherX - 1 + strideA, groundY - 36, 9, 36, '#5c4130');
  px(ctx, otherX - 3 + strideA, groundY - 6, 12, 6, '#231812');

  const torsoTop = groundY - 72 + bob;
  px(ctx, otherX - 12, torsoTop, 25, 38, '#543b2c');
  px(ctx, otherX - 13, torsoTop + 2, 3, 34, '#e6b882');
  px(ctx, otherX + 10, torsoTop + 3, 4, 32, '#2d1e16');

  const headY = torsoTop - 19;
  px(ctx, otherX - 8, headY, 16, 18, '#c89b74');
  px(ctx, otherX - 8, headY, 2, 16, '#ffdca8');
  px(ctx, otherX - 9, headY - 3, 19, 8, '#362318');
  px(ctx, otherX + 2, headY + 2, 10, 22, '#2c1c14');
  px(ctx, otherX - 6, headY + 7, 3, 2, '#1d140f');
  ctx.restore();

  const pShoulderX = putakX + 12;
  const pHandX = Math.min(meetX - (joined > 0.5 ? 2 : 5), pShoulderX + Math.round(18 + eased * 24));
  px(ctx, pShoulderX, armY - 1, pHandX - pShoulderX, 8, '#141720');
  px(ctx, pShoulderX, armY - 2, pHandX - pShoulderX, 1, joined > 0.2 ? '#ffe0a3' : '#d6a46c');
  px(ctx, pHandX, armY, 8, 6, '#c4926c');

  const oShoulderX = otherX - 12;
  const oHandX = Math.max(meetX - (joined > 0.5 ? 4 : 1), oShoulderX - Math.round(18 + eased * 24));
  ctx.save();
  ctx.globalAlpha = 0.78 + eased * 0.2;
  px(ctx, oHandX, armY - 1, oShoulderX - oHandX, 8, '#543b2c');
  px(ctx, oHandX, armY - 2, oShoulderX - oHandX, 1, '#f0c48a');
  px(ctx, oHandX - 5, armY, 8, 6, '#d9a980');
  ctx.restore();

  if (joined > 0.05) {
    drawDitherGlow(ctx, meetX, armY + 3, 24 + joined * 22, '#ffe8b5', 0.45 * joined, 2);
    px(ctx, meetX - 5, armY + 1, 10, 5, '#e8bc90');
    px(ctx, meetX - 3, armY + 2, 6, 3, '#c49068');
    px(ctx, meetX - 4, armY, 8, 1, '#fff0c8');
    for (let i = 0; i < 8; i++) {
      const seed = i * 1.73;
      const rise = ((p * 2.4 + seed) % 1) * 46;
      const mx = meetX + Math.round(Math.sin(seed * 3.1 + p * 4) * (10 + i * 2));
      const my = Math.round(armY - 2 - rise);
      ctx.globalAlpha = Math.max(0, (1 - rise / 46) * 0.75 * joined);
      px(ctx, mx, my, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, '#ffe4a8');
    }
    ctx.globalAlpha = 1;
  }
}

export function drawDawnSunrise(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#141a2e', '#6e3e28', 2);
  fillDitheredGradient(ctx, 0, groundY - 58, w, 58, '#8a4c28', '#e89d58', 2);
  drawDitherGlow(ctx, 152, groundY - 22, 104 + p * 40, '#ffcb7a', 0.36, 2);
  for (let i = 0; i < w; i += 28) {
    px(ctx, i, groundY - 28 - (i % 44), 22, 28 + (i % 44), '#120d10');
  }
}

export function drawDepartingSilhouettes(ctx: CanvasRenderingContext2D, w: number, groundY: number, p: number) {
  fillDitheredGradient(ctx, 0, 0, w, groundY, '#0e0b10', '#2b201c', 2);
  drawDitherGlow(ctx, 360, groundY - 48, 92, '#e8a862', 0.24, 2);
  for (let i = 0; i < 4; i++) {
    const sx = Math.round(256 + i * 30 + p * (48 + i * 18));
    const scale = 0.85 - i * 0.14;
    const h = Math.round(52 * scale);
    ctx.globalAlpha = Math.max(0.18, 0.85 - p * 0.55 - i * 0.14);
    px(ctx, sx, groundY - h, Math.round(12 * scale), h, '#09070a');
    px(ctx, sx + 2, groundY - h - Math.round(9 * scale), Math.round(8 * scale), Math.round(8 * scale), '#09070a');
  }
  ctx.globalAlpha = 1;
}


