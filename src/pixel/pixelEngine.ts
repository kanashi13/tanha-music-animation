import { SceneCue, TOTAL_DURATION, getSceneAtTime } from '../engine/timeline';
import {
  MOODS,
  MoodPalette,
  bayerThreshold,
  drawDitherGlow,
  fillDitheredGradient,
  pHash,
} from './pixelPalette';
import {
  CharPose,
  drawPouriaSide,
  drawPutakSide,
  drawReptileEyeInsert,
} from './spriteRenderer';
import {
  drawBlindSkyEye,
  drawBloodTearInsert,
  drawBridgeOverpass,
  drawBrotherFence,
  drawBurningFilmStrip,
  drawBusStopTornPhoto,
  drawChessboardStage,
  drawCloseEmberStudio,
  drawColorDrainingRoom,
  drawDawnSunrise,
  drawDepartingSilhouettes,
  drawEclipseChiaroscuro,
  drawEmptySubway,
  drawGiantKarmaShadows,
  drawHospitalWindow,
  drawMotherMemoryRoom,
  drawNeonBarCounter,
  drawOpeningDoorLight,
  drawOpenWindowWind,
  drawPierLanterns,
  drawReachingHands,
  drawSoundwaveScream,
  drawStudioPressureWall,
  drawTheaterMasks,
  drawWhisperingCrowd,
} from './sceneDirectors';

const PW = 480;
const PH = 270;
const GROUND_Y = 212;

export interface PixelSnapshot {
  time: number;
  scene: SceneCue;
  fadeBlack: number;
}

export class PixelCinemaEngine {
  private displayCanvas: HTMLCanvasElement;
  private dCtx: CanvasRenderingContext2D;
  private bufCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private reflectCanvas: HTMLCanvasElement;
  private rCtx: CanvasRenderingContext2D;

  private clockTime = 0;
  private lastPerf = 0;
  private currentTime = 0;
  private cameraX = 0;
  private frameId = 0;
  private disposed = false;
  private lastEmit = 0;
  private lastSceneId = -1;
  private cutFlash = 0;

  private smokePuffs: { x: number; y: number; vx: number; vy: number; age: number; maxAge: number }[] = [];
  private sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

  private onSnapshot?: (snap: PixelSnapshot) => void;
  private getAudio?: () => { time: number; playing: boolean; bass: number };
  private manualClock: boolean;

  constructor(
    container: HTMLElement,
    onSnapshot?: (snap: PixelSnapshot) => void,
    getAudio?: () => { time: number; playing: boolean; bass: number },
    manualClock = false
  ) {
    this.onSnapshot = onSnapshot;
    this.getAudio = getAudio;
    this.manualClock = manualClock;

    this.displayCanvas = document.createElement('canvas');
    this.displayCanvas.width = PW;
    this.displayCanvas.height = PH;
    this.displayCanvas.className = 'pixel-canvas w-full h-full object-cover';
    container.appendChild(this.displayCanvas);
    this.dCtx = this.displayCanvas.getContext('2d')!;
    this.dCtx.imageSmoothingEnabled = false;

    this.bufCanvas = document.createElement('canvas');
    this.bufCanvas.width = PW;
    this.bufCanvas.height = PH;
    this.ctx = this.bufCanvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;

    this.reflectCanvas = document.createElement('canvas');
    this.reflectCanvas.width = PW;
    this.reflectCanvas.height = PH - GROUND_Y;
    this.rCtx = this.reflectCanvas.getContext('2d')!;
    this.rCtx.imageSmoothingEnabled = false;

    this.lastPerf = performance.now();
    if (this.manualClock) {
      this.renderFrame(1 / 30, 0, true, performance.now());
    } else {
      this.tick();
    }
  }

  renderAt(timeSec: number, dt: number, bass: number) {
    this.currentTime = Math.max(0, Math.min(TOTAL_DURATION, timeSec));
    this.renderFrame(Math.min(0.05, Math.max(0.001, dt)), bass, true, performance.now());
  }

  seekTo(t: number) {
    this.currentTime = Math.max(0, Math.min(TOTAL_DURATION, t));
  }

  private drawSkyAndCity(mood: MoodPalette, scrollX: number, time: number, bass: number, rainAmt: number) {
    const c = this.ctx;
    fillDitheredGradient(c, 0, 0, PW, Math.round(GROUND_Y * 0.56), mood.skyTop, mood.skyMid, 2);
    fillDitheredGradient(c, 0, Math.round(GROUND_Y * 0.54), PW, GROUND_Y - Math.round(GROUND_Y * 0.54), mood.skyMid, mood.skyHorizon, 2);

    const moonX = 358 - ((scrollX * 0.02) % 80);
    drawDitherGlow(c, moonX, 52, 46, mood.rimCool, 0.14 + bass * 0.05, 2);
    c.fillStyle = mood.rimCool;
    c.globalAlpha = 0.22;
    c.fillRect(Math.round(moonX) - 7, 45, 14, 14);
    c.globalAlpha = 1;

    const farSpan = 40;
    const farCount = Math.ceil(PW / farSpan) + 3;
    const farOff = Math.floor((scrollX * 0.12) % farSpan);
    for (let i = -1; i < farCount; i++) {
      const idx = Math.floor((scrollX * 0.12) / farSpan) + i;
      const bw = 28 + Math.floor(pHash(idx * 3.1) * 24);
      const bh = 46 + Math.floor(pHash(idx * 7.7) * 92);
      const bx = i * farSpan - farOff;
      const by = GROUND_Y - bh;
      c.fillStyle = mood.cityFar;
      c.fillRect(bx, by, bw, bh);
      if (pHash(idx * 13.3) > 0.72) {
        c.fillStyle = '#e03e38';
        if (Math.sin(time * 2.4 + idx) > 0.1) c.fillRect(bx + Math.floor(bw / 2), by - 5, 2, 2);
      }
      for (let wy = by + 6; wy < GROUND_Y - 12; wy += 6) {
        for (let wx = bx + 4; wx < bx + bw - 5; wx += 5) {
          const lit = pHash(wx * 1.7 + wy * 3.9 + idx * 11);
          if (lit > 0.76) {
            c.fillStyle = lit > 0.89 ? mood.windowGlowB : mood.windowGlowA;
            c.globalAlpha = 0.26 + (lit - 0.76) * 1.8;
            c.fillRect(wx, wy, 2, 3);
          }
        }
      }
      c.globalAlpha = 1;
    }

    const midSpan = 74;
    const midCount = Math.ceil(PW / midSpan) + 3;
    const midOff = Math.floor((scrollX * 0.3) % midSpan);
    for (let i = -1; i < midCount; i++) {
      const idx = Math.floor((scrollX * 0.3) / midSpan) + i;
      const bw = 58 + Math.floor(pHash(idx * 5.2) * 28);
      const bh = 68 + Math.floor(pHash(idx * 9.1) * 72);
      const bx = i * midSpan - midOff;
      const by = GROUND_Y - bh;
      c.fillStyle = mood.cityMid;
      c.fillRect(bx, by, bw, bh);
      if (pHash(idx * 17.5) > 0.65) {
        const sCol = pHash(idx * 23) > 0.5 ? mood.windowGlowA : mood.windowGlowB;
        const flick = Math.sin(time * 9 + idx * 4) > -0.82 ? 1 : 0.2;
        c.fillStyle = sCol;
        c.globalAlpha = flick * (0.76 + bass * 0.22);
        c.fillRect(bx + 8, by + 22, 3, 24);
        c.globalAlpha = 1;
        drawDitherGlow(c, bx + 9, by + 34, 22 + rainAmt * 6, sCol, 0.12 * (Number.isFinite(flick) ? flick : 1), 2);
      }
    }
    fillDitheredGradient(c, 0, GROUND_Y - 26, PW, 26, 'rgba(0,0,0,0)', mood.fog, 2);
  }

  private drawStreetLamps(
    mood: MoodPalette,
    scrollX: number,
    bass: number,
    lampScale: number,
    showBench: boolean,
    sequentialShutoff = false,
    localP = 0
  ) {
    const c = this.ctx;
    const lampSpan = 148;
    const off = Math.floor((scrollX * 0.85) % lampSpan);
    for (let i = -1; i <= 4; i++) {
      const lx = i * lampSpan - off;
      c.fillStyle = '#0b0e15';
      c.fillRect(lx, 74, 4, GROUND_Y - 74);
      c.fillRect(lx - 4, GROUND_Y - 12, 12, 12);
      c.fillRect(lx, 72, 22, 3);
      c.fillRect(lx + 18, 75, 6, 3);

      const shutThis = sequentialShutoff && (i + 1) / 5 < localP * 1.15;
      const curScale = shutThis ? 0 : lampScale;
      if (curScale > 0.04) {
        const bx = lx + 21;
        const by = 78;
        c.fillStyle = '#fff0cc';
        c.globalAlpha = curScale;
        c.fillRect(bx - 3, by, 6, 2);
        c.globalAlpha = 1;

        c.save();
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = mood.lampGlow;
        for (let py = by + 2; py < GROUND_Y; py += 2) {
          const t = (py - by) / (GROUND_Y - by);
          const halfW = 6 + t * 56;
          c.globalAlpha = (1 - t * 0.72) * (0.14 + bass * 0.05) * curScale;
          for (let px = bx - Math.round(halfW); px <= bx + Math.round(halfW); px += 2) {
            const edge = 1 - Math.abs(px - bx) / halfW;
            if (edge > bayerThreshold(px / 2, py / 2) * 0.82) c.fillRect(px, py, 2, 2);
          }
        }
        c.restore();
        drawDitherGlow(c, bx, by + 2, 42, mood.lampGlow, 0.24 * curScale, 2);
      }
    }
    c.fillStyle = '#1b2230';
    c.fillRect(0, GROUND_Y - 3, PW, 3);

    if (showBench) {
      const bx = 266;
      c.fillStyle = '#261b16';
      c.fillRect(bx, GROUND_Y - 14, 56, 3);
      c.fillRect(bx, GROUND_Y - 22, 56, 5);
      c.fillStyle = '#0b0e14';
      c.fillRect(bx + 5, GROUND_Y - 12, 3, 12);
      c.fillRect(bx + 48, GROUND_Y - 12, 3, 12);
      c.fillStyle = '#ffd69a';
      c.globalAlpha = 0.4;
      c.fillRect(bx, GROUND_Y - 22, 56, 1);
      c.globalAlpha = 1;
    }
  }

  private drawLoftIntro(mood: MoodPalette, time: number, bass: number) {
    const c = this.ctx;
    c.fillStyle = '#0b0e14';
    c.fillRect(0, 0, PW, GROUND_Y);
    const winX = 56;
    const winY = 24;
    const winW = 112;
    const winH = 148;
    fillDitheredGradient(c, winX, winY, winW, winH, '#0d1828', '#22364e', 2);
    c.fillStyle = '#0a101b';
    c.fillRect(winX + 12, winY + 86, 26, 62);
    c.fillRect(winX + 52, winY + 62, 34, 86);
    c.fillStyle = '#e8b468';
    c.fillRect(winX + 20, winY + 104, 3, 4);
    c.fillRect(winX + 64, winY + 78, 3, 4);
    for (let i = 0; i < 24; i++) {
      const rx = winX + 4 + ((i * 19) % (winW - 8));
      const ry = winY + ((time * (28 + (i % 5) * 8) + i * 17) % (winH - 8));
      c.fillStyle = '#9ac4e8';
      c.globalAlpha = 0.45;
      c.fillRect(rx, Math.round(ry), 1, 6);
    }
    c.globalAlpha = 1;
    c.fillStyle = '#080b10';
    c.fillRect(winX - 4, winY - 4, winW + 8, 6);
    c.fillRect(winX - 4, winY + winH, winW + 8, 6);
    c.fillRect(winX + Math.floor(winW / 2), winY, 4, winH);
    c.fillRect(winX, winY + 48, winW, 4);
    c.fillRect(winX, winY + 98, winW, 4);

    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = mood.keyLight;
    for (let py = winY; py < GROUND_Y; py += 2) {
      const t = (py - winY) / (GROUND_Y - winY);
      const sx = winX + t * 94;
      const sw = winW + t * 76;
      c.globalAlpha = (0.14 + bass * 0.04) * (1 - t * 0.35);
      for (let px = Math.round(sx); px < sx + sw; px += 2) {
        const edge = Math.min((px - sx) / 28, (sx + sw - px) / 28, 1);
        if (edge > bayerThreshold(px / 2, py / 2) * 0.85) c.fillRect(px, py, 2, 2);
      }
    }
    c.restore();

    c.fillStyle = '#201612';
    c.fillRect(112, GROUND_Y - 38, 92, 5);
    c.fillStyle = '#0d0b0c';
    c.fillRect(120, GROUND_Y - 33, 3, 33);
    c.fillRect(193, GROUND_Y - 33, 3, 33);
    c.fillStyle = '#ff6e28';
    c.fillRect(132, GROUND_Y - 42, 2, 1);
    drawDitherGlow(c, 133, GROUND_Y - 42, 10, '#ff6e28', 0.25, 1);
    c.fillStyle = '#0a0d12';
    c.fillRect(311, GROUND_Y - 68, 2, 65);
    c.fillRect(290, GROUND_Y - 70, 26, 2);
    c.fillStyle = '#9c7e4a';
    c.fillRect(287, GROUND_Y - 68, 6, 9);
    c.fillStyle = '#1a202c';
    c.fillRect(0, GROUND_Y - 4, PW, 4);
  }

  private drawMirrorStage(mood: MoodPalette, time: number, lift: number) {
    const c = this.ctx;
    c.fillStyle = '#080b10';
    c.fillRect(0, 0, PW, GROUND_Y);
    drawDitherGlow(c, 92, 92, 72, mood.keyLight, 0.16, 2);
    c.fillStyle = '#ffdca8';
    c.fillRect(90, 90, 4, 6);

    const mx = 216;
    const my = 60;
    const mw = 86;
    const mh = 150;
    c.fillStyle = '#6b5332';
    c.fillRect(mx - 6, my - 6, mw + 12, mh + 6);
    c.fillStyle = '#3b2d1b';
    c.fillRect(mx - 2, my - 2, mw + 4, mh + 2);
    fillDitheredGradient(c, mx, my, mw, mh, '#0b1019', '#192230', 2);
    c.save();
    c.beginPath();
    c.rect(mx, my, mw, mh);
    c.clip();
    drawPouriaSide(c, { x: mx + 44, y: GROUND_Y, facing: -1, pose: 'idle', time, hoodLift: lift, rimCool: '#7ac2f5', scale: 1.55 });
    c.restore();
    c.fillStyle = '#1b202a';
    c.fillRect(0, GROUND_Y - 3, PW, 3);
  }

  private drawPartyStage(mood: MoodPalette, scrollX: number, time: number, bass: number) {
    const c = this.ctx;
    fillDitheredGradient(c, 0, 0, PW, GROUND_Y, mood.skyTop, mood.skyHorizon, 2);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const col = i % 2 === 0 ? mood.windowGlowA : mood.windowGlowB;
      const sx = 60 + i * 116;
      const sway = Math.sin(time * (1.3 + i * 0.3) + i) * 65;
      c.fillStyle = col;
      c.globalAlpha = 0.08 + bass * 0.14;
      for (let py = 0; py < GROUND_Y; py += 3) {
        const t = py / GROUND_Y;
        c.fillRect(Math.round(sx + sway * t - t * 24), py, Math.round(6 + t * 48), 3);
      }
    }
    c.restore();
    const off = Math.floor((scrollX * 0.55) % 34);
    for (let i = -1; i < 16; i++) {
      const cx = i * 34 - off;
      const h = 48 + Math.floor(pHash(i * 11) * 18);
      const bounce = Math.round(Math.abs(Math.sin(time * 5.2 + i)) * (2 + bass * 6));
      c.fillStyle = '#090611';
      c.fillRect(cx + 2, GROUND_Y - h - bounce, 18, h + bounce);
      c.fillRect(cx + 6, GROUND_Y - h - 10 - bounce, 10, 10);
      c.fillStyle = i % 2 === 0 ? mood.rimWarm : mood.rimCool;
      c.globalAlpha = 0.32;
      c.fillRect(cx + 19, GROUND_Y - h - bounce, 1, 18);
      c.globalAlpha = 1;
    }
    c.fillStyle = '#191224';
    c.fillRect(0, GROUND_Y - 3, PW, 3);
  }

  private drawTunnelStage(mood: MoodPalette, scrollX: number, time: number, bass: number, withClones: boolean) {
    const c = this.ctx;
    c.fillStyle = '#06090e';
    c.fillRect(0, 0, PW, GROUND_Y);
    const span = 120;
    const off = Math.floor((scrollX * 1.15) % span);
    for (let i = -1; i <= 5; i++) {
      const ax = i * span - off;
      c.fillStyle = '#101622';
      c.fillRect(ax, 12, 24, GROUND_Y - 12);
      c.fillStyle = '#0b1018';
      c.fillRect(ax, 0, span, 20);
      const flick = Math.sin(time * 16 + i * 7) > -0.78 ? 1 : 0.15;
      const fx = ax + 60;
      c.fillStyle = '#ccf2ff';
      c.globalAlpha = flick;
      c.fillRect(fx - 18, 20, 36, 2);
      c.globalAlpha = 1;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = mood.rimCool;
      for (let py = 22; py < GROUND_Y; py += 2) {
        const t = (py - 22) / (GROUND_Y - 22);
        const hw = 18 + t * 52;
        c.globalAlpha = flick * (1 - t * 0.65) * (0.12 + bass * 0.06);
        c.fillRect(Math.round(fx - hw), py, Math.round(hw * 2), 2);
      }
      c.restore();
    }
    if (withClones) {
      for (let cx = 66; cx <= 390; cx += 108) {
        if (Math.abs(cx - 216) < 28) continue;
        drawPutakSide(c, { x: cx, y: GROUND_Y, facing: 1, pose: 'walk', time, scale: 1.25, alpha: 0.42, showEmber: false });
      }
    }
    c.fillStyle = '#141e2e';
    c.fillRect(0, GROUND_Y - 3, PW, 3);
  }

  private drawDualChamber(mood: MoodPalette, time: number, lift: number, bass: number) {
    const c = this.ctx;
    c.fillStyle = '#07090e';
    c.fillRect(0, 0, PW, GROUND_Y);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = '#e8a85c';
    for (let py = 0; py < GROUND_Y; py += 2) {
      const t = py / GROUND_Y;
      c.globalAlpha = (0.16 + bass * 0.05) * (1 - t * 0.25);
      for (let px = 44; px < 224; px += 2) {
        const edge = 1 - Math.abs(px - 134) / 90;
        if (edge > bayerThreshold(px / 2, py / 2) * 0.85) c.fillRect(px, py, 2, 2);
      }
    }
    c.fillStyle = '#5ca6e6';
    for (let py = 0; py < GROUND_Y; py += 2) {
      const t = py / GROUND_Y;
      c.globalAlpha = (0.15 + bass * 0.05) * (1 - t * 0.25);
      for (let px = 256; px < 436; px += 2) {
        const edge = 1 - Math.abs(px - 346) / 90;
        if (edge > bayerThreshold(px / 2, py / 2) * 0.85) c.fillRect(px, py, 2, 2);
      }
    }
    c.restore();
    c.fillStyle = '#090b10';
    c.fillRect(236, 0, 8, GROUND_Y);
    drawPutakSide(c, { x: 148, y: GROUND_Y, facing: 1, pose: 'idle', time, rimWarm: '#ffd28e', rimCool: '#8e6b46', scale: 1.55 });
    drawPouriaSide(c, { x: 332, y: GROUND_Y, facing: -1, pose: 'idle', time, hoodLift: lift, rimCool: mood.rimCool, scale: 1.55 });
  }

  private drawTicTacToeSetPiece(localP: number, time: number, bass: number) {
    const c = this.ctx;
    const gx = Math.round(PW / 2 - 78);
    const gy = 26;
    const cell = 52;
    const boardW = cell * 3;
    const gridA = Math.min(1, localP / 0.16);

    c.save();
    c.globalAlpha = gridA * 0.72;
    c.fillStyle = '#080407';
    c.fillRect(gx - 10, gy - 10, boardW + 20, boardW + 20);
    c.restore();

    c.fillStyle = '#e8ecf2';
    c.globalAlpha = gridA * 0.78;
    c.fillRect(gx + cell, gy, 2, boardW);
    c.fillRect(gx + cell * 2, gy, 2, boardW);
    c.fillRect(gx, gy + cell, boardW, 2);
    c.fillRect(gx, gy + cell * 2, boardW, 2);
    c.globalAlpha = 1;

    c.strokeStyle = 'rgba(200,206,218,0.22)';
    c.lineWidth = 2;
    c.strokeRect(gx + cell * 2 + 16, gy + 16, 20, 20);
    c.beginPath();
    c.moveTo(gx + 16, gy + cell * 2 + 16);
    c.lineTo(gx + 36, gy + cell * 2 + 36);
    c.moveTo(gx + 36, gy + cell * 2 + 16);
    c.lineTo(gx + 16, gy + cell * 2 + 36);
    c.stroke();

    const reveals = [
      Math.max(0, Math.min(1, (localP - 0.08) / 0.16)),
      Math.max(0, Math.min(1, (localP - 0.28) / 0.16)),
      Math.max(0, Math.min(1, (localP - 0.48) / 0.16)),
    ];
    for (let i = 0; i < 3; i++) {
      if (reveals[i] <= 0.01) continue;
      const fx = gx + i * cell + Math.round(cell / 2);
      const fy = gy + i * cell + cell - 4;
      const rim = i === 2 ? '#ff4c46' : '#e8c4a0';
      drawDitherGlow(c, fx, fy - 24, 24, rim, 0.24 * reveals[i], 2);
      drawPutakSide(c, { x: fx, y: fy, facing: i === 2 ? -1 : 1, pose: 'idle', time, scale: 0.62, alpha: reveals[i], tintSilhouette: '#080507', showEmber: false });
      c.fillStyle = rim;
      c.globalAlpha = reveals[i] * 0.85;
      c.fillRect(fx - 4, fy - 38, 8, 1);
      c.fillRect(fx - 7, fy - 28, 1, 14);
      c.fillRect(fx + 6, fy - 28, 1, 14);
      c.globalAlpha = 1;
    }

    const slashP = Math.max(0, Math.min(1, (localP - 0.65) / 0.2));
    if (slashP > 0.01) {
      const x1 = gx + 4;
      const y1 = gy + 4;
      const x2 = x1 + (boardW - 8) * slashP;
      const y2 = y1 + (boardW - 8) * slashP;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = '#ff2e2a';
      c.lineWidth = 9 + bass * 4;
      c.globalAlpha = 0.42;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.strokeStyle = '#fff0ee';
      c.lineWidth = 3;
      c.globalAlpha = 1;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.restore();
      drawDitherGlow(c, x2, y2, 26, '#ff4842', 0.45, 2);
      if (slashP < 0.98) {
        for (let s = 0; s < 3; s++) {
          this.sparks.push({ x: x2, y: y2, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.8) * 90, life: 0.45 });
        }
      }
    }
  }

  private drawRainOrSnow(time: number, dt: number, mood: MoodPalette, amount: number, windBoost = 0, isSnow = false, upward = false) {
    if (amount <= 0.02) return;
    const c = this.ctx;
    const count = Math.round(52 + amount * 86);
    c.fillStyle = isSnow ? '#d8e8fa' : mood.rain;

    for (let i = 0; i < count; i++) {
      const seed = pHash(i * 19.3);
      const speed = isSnow ? 38 + seed * 32 : 220 + seed * 140;
      const dirY = upward ? -1 : 1;
      const rx = ((pHash(i * 7.1) * PW + time * speed * (isSnow ? 0.4 : 0.16 * (1 + windBoost))) % PW + PW) % PW;
      const ry = ((pHash(i * 11.9) * PH + time * speed * dirY) % (GROUND_Y + 20) + (GROUND_Y + 20)) % (GROUND_Y + 20) - 10;

      c.globalAlpha = 0.2 + seed * 0.34;
      if (isSnow) {
        c.fillRect(Math.round(rx), Math.round(ry), 2, 2);
      } else {
        c.fillRect(Math.round(rx), Math.round(ry), 1, 7 + Math.round(amount * 5));
        if (windBoost > 0.3) c.fillRect(Math.round(rx + 1), Math.round(ry + 4), 1, 5);
        if (!upward && ry > GROUND_Y - 5 && ry < GROUND_Y + 4 && dt > 0) {
          c.globalAlpha = 0.42;
          c.fillRect(Math.round(rx - 2), GROUND_Y - 1, 2, 1);
          c.fillRect(Math.round(rx + 1), GROUND_Y - 2, 1, 1);
        }
      }
    }
    c.globalAlpha = 1;
  }

  private drawWetReflections(mood: MoodPalette, time: number, crimsonFlash: number) {
    const c = this.ctx;
    const refH = PH - GROUND_Y;
    this.rCtx.clearRect(0, 0, PW, refH);
    this.rCtx.save();
    this.rCtx.scale(1, -1);
    this.rCtx.drawImage(this.bufCanvas, 0, GROUND_Y - refH, PW, refH, 0, -refH, PW, refH);
    this.rCtx.restore();

    fillDitheredGradient(c, 0, GROUND_Y, PW, refH, mood.groundTop, mood.groundDeep, 2);
    for (let ry = 0; ry < refH; ry += 2) {
      const dist = ry / refH;
      const wave = Math.round(Math.sin(ry * 0.55 + time * 4.2) * (1 + dist * 2.4));
      c.globalAlpha = (1 - dist * 0.85) * 0.42;
      c.drawImage(this.reflectCanvas, 0, ry, PW, 2, wave, GROUND_Y + ry, PW, 2);
    }
    c.globalAlpha = 1;
    if (crimsonFlash > 0.05) {
      drawDitherGlow(c, PW / 2, GROUND_Y + 18, 92, '#ff3a34', crimsonFlash * 0.25, 2);
    }
  }

  private drawSmokeAndSparks(dt: number, emitX: number, emitY: number, emitRate: number) {
    const c = this.ctx;
    if (emitRate > 0 && Math.random() < emitRate * dt * 16) {
      this.smokePuffs.push({ x: emitX, y: emitY, vx: -8 + Math.random() * 14, vy: -14 - Math.random() * 12, age: 0, maxAge: 2.2 + Math.random() * 1.4 });
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.age += dt;
      if (s.age >= s.maxAge) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      s.x += (s.vx + Math.sin(s.age * 4 + i) * 7) * dt;
      s.y += s.vy * dt;
      const t = s.age / s.maxAge;
      const sz = Math.round(2 + t * 5);
      c.fillStyle = '#aeb9ca';
      c.globalAlpha = Math.sin(t * Math.PI) * 0.34;
      c.fillRect(Math.round(s.x - sz / 2), Math.round(s.y - sz / 2), sz, sz);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 120 * dt;
      c.fillStyle = sp.life > 0.25 ? '#fff0d0' : '#ff483e';
      c.globalAlpha = Math.min(1, sp.life * 2.5);
      c.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
    }
    c.globalAlpha = 1;
  }

  private drawShatteredShards(time: number, amount: number, fallingRain = false) {
    const c = this.ctx;
    for (let i = 0; i < 32; i++) {
      const sx = fallingRain
        ? Math.round((pHash(i * 11) * PW + time * 18) % PW)
        : Math.round(PW / 2 + Math.cos((i / 32) * Math.PI * 2 + time * 0.35) * (32 + amount * 95 + pHash(i * 13) * 58) * 1.4);
      const sy = fallingRain
        ? Math.round((pHash(i * 17) * GROUND_Y + time * (110 + (i % 4) * 28)) % GROUND_Y)
        : Math.round(135 + Math.sin((i / 32) * Math.PI * 2 + time * 0.35) * (32 + amount * 95 + pHash(i * 13) * 58) * 0.65);
      const sz = 2 + (i % 4);
      c.fillStyle = i % 3 === 0 ? '#ffffff' : '#96c4e8';
      c.globalAlpha = 0.72;
      c.fillRect(sx, sy, sz, sz + 2);
    }
    c.globalAlpha = 1;
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastPerf) / 1000));
    this.lastPerf = now;

    let bass = 0;
    if (this.getAudio) {
      const a = this.getAudio();
      if (a.playing) this.currentTime = a.time;
      bass = a.bass;
    }

    this.renderFrame(dt, bass, false, now);
    this.frameId = requestAnimationFrame(this.tick);
  };

  private renderFrame(dt: number, bass: number, forceEmit: boolean, now: number) {
    this.clockTime += dt;

    const cue = getSceneAtTime(this.currentTime);
    const dur = Math.max(0.1, cue.end - cue.start);
    const localP = Math.max(0, Math.min(1, (this.currentTime - cue.start) / dur));

    if (cue.id !== this.lastSceneId) {
      this.lastSceneId = cue.id;
      this.cutFlash = 0.14;
    }
    this.cutFlash = Math.max(0, this.cutFlash - dt * 1.2);

    this.cameraX += (cue.id === 12 || cue.id === 32 ? 68 : cue.id === 48 ? 8 : 30) * dt;

    let lampScale = 1;
    let rainAmt = 0.45;
    let fadeStage = 0;
    let heroAlpha = 1;
    let dissolveAmt = 0;
    if (cue.id === 48) {
      const ft = this.currentTime - 152.0;
      if (ft < 5.0) {
        lampScale = 1 - (ft / 5.0) * 0.35;
      } else if (ft < 14.5) {
        const dp = (ft - 5.0) / 9.5;
        lampScale = Math.max(0, 0.65 * (1 - dp));
        rainAmt = 0.45 * (1 - dp);
        heroAlpha = Math.max(0, 1 - Math.pow(dp, 0.92));
        dissolveAmt = Math.sin(Math.min(1, dp) * Math.PI);
        fadeStage = dp * 0.42;
      } else if (ft < 20.5) {
        lampScale = 0;
        rainAmt = 0;
        heroAlpha = 0;
        dissolveAmt = Math.max(0, 0.25 * (1 - (ft - 14.5) / 3.0));
        fadeStage = 0.42 + ((ft - 14.5) / 6.0) * 0.58;
      } else {
        lampScale = 0;
        rainAmt = 0;
        heroAlpha = 0;
        dissolveAmt = 0;
        fadeStage = 1;
      }
    }

    const c = this.ctx;
    c.save();
    if ((cue.id === 34 && localP > 0.65 && localP < 0.88) || cue.id === 25) {
      c.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));
    } else if (bass > 0.58) {
      c.translate(0, Math.round((Math.random() - 0.5) * 1.4));
    }

    let mood: MoodPalette = MOODS.intro;
    let pose: CharPose = 'walk';
    let showHero = true;
    let heroX = 216;
    let heroScale = 1.38;
    let snow = false;
    let upwardRain = false;
    let wind = 0;

    switch (cue.id) {
      case 0:
        mood = MOODS.intro;
        this.drawLoftIntro(mood, this.clockTime, bass);
        pose = 'smoke';
        heroScale = 1.48;
        rainAmt = 0.2;
        break;
      case 1:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.6);
        drawBlindSkyEye(c, PW, GROUND_Y, localP, this.clockTime);
        pose = 'headUp';
        break;
      case 2:
        mood = MOODS.warmMemory;
        drawMotherMemoryRoom(c, PW, GROUND_Y, localP, this.clockTime);
        pose = 'idle';
        heroX = 148;
        heroScale = 1.48;
        rainAmt = 0;
        break;
      case 3:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.9);
        drawBridgeOverpass(c, PW, GROUND_Y, this.clockTime);
        pose = 'headDown';
        rainAmt = 0.95;
        break;
      case 4:
        mood = MOODS.mirrorNoir;
        this.drawMirrorStage(mood, this.clockTime, Math.max(0, Math.min(1, (localP - 0.25) / 0.55)));
        heroX = 198;
        heroScale = 1.55;
        pose = 'idle';
        rainAmt = 0;
        break;
      case 5:
        mood = MOODS.clubNeon;
        this.drawPartyStage(mood, this.cameraX, this.clockTime, bass);
        pose = 'idle';
        rainAmt = 0;
        break;
      case 6:
        mood = MOODS.coldRain;
        drawStudioPressureWall(c, PW, GROUND_Y, this.clockTime, bass);
        pose = 'headDown';
        heroScale = 1.45;
        rainAmt = 0;
        break;
      case 7:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 1.0);
        this.drawStreetLamps(mood, this.cameraX, bass, 1, false);
        pose = 'walk';
        wind = 1.0;
        rainAmt = 1.0;
        break;
      case 8:
        mood = MOODS.warmMemory;
        drawHospitalWindow(c, PW, GROUND_Y, this.clockTime);
        pose = 'idle';
        heroX = 146;
        rainAmt = 0.3;
        break;
      case 9:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.5);
        drawWhisperingCrowd(c, PW, GROUND_Y, this.clockTime);
        pose = 'walk';
        break;
      case 10:
        mood = MOODS.warmMemory;
        drawColorDrainingRoom(c, PW, GROUND_Y, localP);
        pose = 'idle';
        heroX = 166;
        rainAmt = 0;
        break;
      case 11:
        mood = MOODS.coldRain;
        drawBrotherFence(c, PW, GROUND_Y, this.clockTime, localP);
        showHero = false;
        rainAmt = 0.5;
        break;
      case 12:
        mood = MOODS.coldRain;
        this.drawTunnelStage(mood, this.cameraX, this.clockTime, bass, false);
        pose = 'walk';
        rainAmt = 0;
        break;
      case 13:
        mood = MOODS.coldRain;
        drawEmptySubway(c, PW, GROUND_Y, this.clockTime, localP);
        pose = 'idle';
        heroScale = 1.18;
        rainAmt = 0;
        break;
      case 14:
        mood = MOODS.mirrorNoir;
        drawCloseEmberStudio(c, PW, GROUND_Y, this.clockTime, bass);
        showHero = false;
        rainAmt = 0;
        break;
      case 15:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.6);
        this.drawShatteredShards(this.clockTime, localP, false);
        pose = 'headDown';
        break;
      case 16:
        mood = MOODS.clubNeon;
        drawNeonBarCounter(c, PW, GROUND_Y, this.clockTime, false);
        pose = 'smoke';
        heroX = 148;
        rainAmt = 0;
        break;
      case 17:
        mood = MOODS.warmMemory;
        drawPierLanterns(c, PW, GROUND_Y, localP, false);
        pose = 'walk';
        rainAmt = 0.25;
        break;
      case 18:
        mood = MOODS.coldRain;
        drawPierLanterns(c, PW, GROUND_Y, localP, true);
        pose = 'headDown';
        rainAmt = 0.65;
        break;
      case 19:
        mood = MOODS.coldRain;
        drawOpeningDoorLight(c, PW, GROUND_Y, localP);
        pose = 'idle';
        heroX = 152;
        rainAmt = 0;
        break;
      case 20:
        mood = MOODS.crimsonDuz;
        drawGiantKarmaShadows(c, PW, GROUND_Y, localP, this.clockTime);
        pose = 'headUp';
        rainAmt = 0.4;
        break;
      case 21:
        mood = MOODS.crimsonDuz;
        drawTheaterMasks(c, PW, GROUND_Y, this.clockTime, localP, false);
        pose = 'idle';
        rainAmt = 0;
        break;
      case 22:
        mood = MOODS.coldRain;
        drawChessboardStage(c, PW, GROUND_Y, false);
        pose = 'walk';
        rainAmt = 0.35;
        break;
      case 23:
        mood = MOODS.ketamineTrip;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.8);
        this.drawStreetLamps(mood, this.cameraX, bass, 1, false);
        upwardRain = true;
        rainAmt = 0.9;
        pose = 'walk';
        break;
      case 24:
        mood = MOODS.coldRain;
        drawOpenWindowWind(c, PW, GROUND_Y, this.clockTime);
        wind = 1.0;
        rainAmt = 0.8;
        pose = 'headUp';
        heroX = 248;
        break;
      case 25:
        mood = MOODS.crimsonDuz;
        drawSoundwaveScream(c, PW, GROUND_Y, this.clockTime, bass);
        pose = 'headDown';
        rainAmt = 0;
        break;
      case 26:
        mood = MOODS.warmMemory;
        drawBurningFilmStrip(c, PW, GROUND_Y, this.clockTime);
        pose = 'idle';
        heroX = 128;
        rainAmt = 0;
        break;
      case 27:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.8);
        drawBusStopTornPhoto(c, PW, GROUND_Y, localP);
        pose = 'idle';
        heroX = 178;
        rainAmt = 0.85;
        break;
      case 28:
        mood = MOODS.mirrorNoir;
        drawEmptySubway(c, PW, GROUND_Y, this.clockTime, localP);
        if (localP > 0.65) {
          drawPouriaSide(c, { x: 142, y: GROUND_Y, facing: 1, pose: 'idle', time: this.clockTime, hoodLift: 1, scale: 1.32, alpha: 0.72 });
        }
        pose = 'idle';
        rainAmt = 0;
        break;
      case 29:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.6);
        pose = 'headDown';
        break;
      case 30:
        mood = MOODS.coldRain;
        drawColorDrainingRoom(c, PW, GROUND_Y, 1);
        pose = 'headDown';
        rainAmt = 0.75;
        break;
      case 31:
        mood = MOODS.coldRain;
        drawEclipseChiaroscuro(c, PW, GROUND_Y, this.clockTime);
        pose = 'headUp';
        rainAmt = 0;
        break;
      case 32:
        mood = MOODS.coldRain;
        this.drawTunnelStage(mood, this.cameraX, this.clockTime, bass, true);
        pose = 'walk';
        rainAmt = 0;
        break;
      case 33:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.5);
        this.drawStreetLamps(mood, this.cameraX, bass, 1, false);
        snow = true;
        wind = 0.6;
        rainAmt = 0.9;
        pose = 'headUp';
        break;
      case 34:
        mood = MOODS.crimsonDuz;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.7);
        this.drawTicTacToeSetPiece(localP, this.clockTime, bass);
        heroX = 88;
        pose = 'idle';
        rainAmt = 0.65;
        break;
      case 35:
        mood = MOODS.warmMemory;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.6);
        this.drawStreetLamps(mood, this.cameraX, bass, 1, true);
        pose = 'idle';
        heroX = 216;
        break;
      case 36:
        mood = MOODS.warmMemory;
        drawReachingHands(c, PW, GROUND_Y, localP);
        showHero = false;
        rainAmt = 0;
        break;
      case 37:
        mood = MOODS.coldRain;
        this.drawDualChamber(mood, this.clockTime, Math.max(0, Math.min(1, (localP - 0.2) / 0.55)), bass);
        showHero = false;
        rainAmt = 0;
        break;
      case 38:
        mood = MOODS.warmMemory;
        drawDawnSunrise(c, PW, GROUND_Y, localP);
        pose = 'headUp';
        heroX = 164;
        heroScale = 1.55;
        rainAmt = 0;
        break;
      case 39:
        mood = MOODS.coldRain;
        fillDitheredGradient(c, 0, 0, PW, GROUND_Y, '#05070c', '#101824', 2);
        drawPouriaSide(c, { x: 248, y: GROUND_Y, facing: -1, pose: 'idle', time: this.clockTime, hoodLift: 1, rimCool: '#92c8ff', scale: 1.75 });
        showHero = false;
        rainAmt = 0.55;
        break;
      case 40:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.8);
        this.drawShatteredShards(this.clockTime, localP, true);
        pose = 'walk';
        break;
      case 41:
        mood = MOODS.clubNeon;
        drawNeonBarCounter(c, PW, GROUND_Y, this.clockTime, true);
        pose = 'headDown';
        heroX = 152;
        rainAmt = 0;
        break;
      case 42:
        mood = MOODS.warmMemory;
        drawDepartingSilhouettes(c, PW, GROUND_Y, localP);
        pose = 'idle';
        heroX = 112;
        rainAmt = 0.3;
        break;
      case 43:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, 0.8);
        this.drawStreetLamps(mood, this.cameraX, bass, 1, false, true, localP);
        pose = 'walk';
        break;
      case 44:
        mood = MOODS.coldRain;
        drawOpeningDoorLight(c, PW, GROUND_Y, localP);
        pose = 'idle';
        heroX = 150;
        rainAmt = 0.4;
        break;
      case 45:
        mood = MOODS.crimsonDuz;
        drawGiantKarmaShadows(c, PW, GROUND_Y, localP, this.clockTime);
        pose = 'headDown';
        rainAmt = 0.55;
        break;
      case 46:
        mood = MOODS.crimsonDuz;
        drawTheaterMasks(c, PW, GROUND_Y, this.clockTime, localP, true);
        pose = 'headDown';
        rainAmt = 0;
        break;
      case 47:
        mood = MOODS.coldRain;
        drawChessboardStage(c, PW, GROUND_Y, true);
        pose = 'headDown';
        rainAmt = 0.7;
        break;
      default:
        mood = MOODS.coldRain;
        this.drawSkyAndCity(mood, this.cameraX, this.clockTime, bass, rainAmt);
        this.drawStreetLamps(mood, this.cameraX, bass, lampScale, false);
        pose = 'smoke';
        break;
    }

    if (showHero && heroAlpha > 0.01) {
      if (cue.id === 23) {
        drawPutakSide(c, { x: heroX - 18, y: GROUND_Y, facing: 1, pose, time: this.clockTime - 0.14, scale: heroScale, alpha: 0.28, tintSilhouette: '#42f5d4', showEmber: false });
        drawPutakSide(c, { x: heroX - 9, y: GROUND_Y, facing: 1, pose, time: this.clockTime - 0.07, scale: heroScale, alpha: 0.34, tintSilhouette: '#e05cf2', showEmber: false });
      }
      drawPutakSide(c, {
        x: heroX,
        y: GROUND_Y,
        facing: 1,
        pose,
        time: this.clockTime,
        rimWarm: mood.rimWarm,
        rimCool: mood.rimCool,
        scale: heroScale,
        alpha: heroAlpha,
        showEmber: fadeStage < 0.82 && heroAlpha > 0.08,
        isBlinking: (this.clockTime + 1.2) % 4.6 < 0.1,
      });
    }

    if (dissolveAmt > 0.02) {
      const count = 42;
      for (let i = 0; i < count; i++) {
        const seed = i * 2.17;
        const cycle = (this.clockTime * (0.45 + (i % 5) * 0.12) + seed) % 1;
        const pxX = Math.round(
          heroX + Math.sin(seed * 3.7) * 14 + cycle * (28 + (i % 7) * 8) + Math.sin(this.clockTime * 2 + seed) * 5
        );
        const pxY = Math.round(GROUND_Y - (i % 66) - cycle * 64);
        const a = Math.max(0, (1 - cycle) * dissolveAmt * (0.55 + (i % 3) * 0.18));
        c.globalAlpha = a;
        c.fillStyle = i % 9 === 0 ? '#d96b52' : i % 3 === 0 ? '#cfd6e2' : '#7b8494';
        const sz = i % 5 === 0 ? 2 : 1;
        c.fillRect(pxX, pxY, sz, sz);
      }
      c.globalAlpha = 1;
    }

    const crimsonFlash = cue.id === 34 && localP > 0.65 ? Math.min(1, (localP - 0.65) * 4) : 0;
    this.drawWetReflections(mood, this.clockTime, crimsonFlash);

    const smokeX = cue.id === 0 ? 133 : cue.id === 14 ? 270 : cue.id === 37 ? 162 : heroX + 18;
    const smokeY = cue.id === 0 ? GROUND_Y - 42 : cue.id === 14 ? 134 : GROUND_Y - 44;
    const smokeBase = pose === 'smoke' || cue.id === 14 ? 1.0 : 0.32;
    this.drawSmokeAndSparks(dt, smokeX, smokeY, smokeBase * heroAlpha);

    this.drawRainOrSnow(this.clockTime, dt, mood, rainAmt, wind, snow, upwardRain);

    if (cue.id === 4 && localP > 0.12 && localP < 0.72) {
      drawReptileEyeInsert(c, PW, PH, (localP - 0.12) / 0.6);
    }
    if (cue.id === 29 && localP > 0.1 && localP < 0.92) {
      drawBloodTearInsert(c, PW, PH, (localP - 0.1) / 0.82);
    }

    if (this.cutFlash > 0.01) {
      c.fillStyle = '#050609';
      c.globalAlpha = this.cutFlash;
      c.fillRect(0, 0, PW, PH);
      c.globalAlpha = 1;
    }
    c.restore();

    this.dCtx.clearRect(0, 0, PW, PH);
    if (cue.id === 23) {
      const shift = Math.round(Math.sin(this.clockTime * 3.8) * 3);
      this.dCtx.drawImage(this.bufCanvas, 0, 0);
      this.dCtx.save();
      this.dCtx.globalCompositeOperation = 'lighter';
      this.dCtx.globalAlpha = 0.24;
      this.dCtx.drawImage(this.bufCanvas, shift, 0);
      this.dCtx.drawImage(this.bufCanvas, -shift, 1);
      this.dCtx.restore();
    } else {
      this.dCtx.drawImage(this.bufCanvas, 0, 0);
    }

    this.dCtx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < PH; y += 2) this.dCtx.fillRect(0, y, PW, 1);

    if (fadeStage > 0.005) {
      this.dCtx.fillStyle = '#050609';
      this.dCtx.globalAlpha = fadeStage;
      this.dCtx.fillRect(0, 0, PW, PH);
      this.dCtx.globalAlpha = 1;
    }

    if (this.onSnapshot && (forceEmit || now - this.lastEmit > 90)) {
      this.lastEmit = now;
      this.onSnapshot({ time: this.currentTime, scene: cue, fadeBlack: fadeStage });
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    if (this.displayCanvas.parentNode) this.displayCanvas.parentNode.removeChild(this.displayCanvas);
  }
}


