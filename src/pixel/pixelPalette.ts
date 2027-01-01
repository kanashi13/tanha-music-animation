export interface MoodPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  cityFar: string;
  cityMid: string;
  windowGlowA: string;
  windowGlowB: string;
  groundTop: string;
  groundDeep: string;
  fog: string;
  keyLight: string;
  rimWarm: string;
  rimCool: string;
  rain: string;
  lampGlow: string;
  accent: string;
}

export const MOODS = {
  intro: {
    skyTop: '#060811',
    skyMid: '#0d1424',
    skyHorizon: '#1a2538',
    cityFar: '#0a0f1b',
    cityMid: '#111726',
    windowGlowA: '#e8b468',
    windowGlowB: '#5ab4d6',
    groundTop: '#141924',
    groundDeep: '#07090f',
    fog: '#1e2c42',
    keyLight: '#f0b872',
    rimWarm: '#ffd28e',
    rimCool: '#5ba8d8',
    rain: '#7aa6cf',
    lampGlow: '#f2a854',
    accent: '#e0a96d',
  },
  warmMemory: {
    skyTop: '#120c09',
    skyMid: '#241812',
    skyHorizon: '#3d281c',
    cityFar: '#1a110d',
    cityMid: '#241712',
    windowGlowA: '#ffcb7a',
    windowGlowB: '#d69056',
    groundTop: '#241914',
    groundDeep: '#0d0907',
    fog: '#472f20',
    keyLight: '#ffd28e',
    rimWarm: '#ffe2b0',
    rimCool: '#9c7860',
    rain: '#c8a888',
    lampGlow: '#ffbc6b',
    accent: '#f0b46c',
  },
  coldRain: {
    skyTop: '#050810',
    skyMid: '#0c1526',
    skyHorizon: '#1a2c44',
    cityFar: '#09101e',
    cityMid: '#0e182b',
    windowGlowA: '#70b8e6',
    windowGlowB: '#e8a868',
    groundTop: '#111a28',
    groundDeep: '#05080f',
    fog: '#1a2f48',
    keyLight: '#7ab8e8',
    rimWarm: '#d4a67a',
    rimCool: '#6ec6f5',
    rain: '#8cc0e8',
    lampGlow: '#e8a656',
    accent: '#6cc0eb',
  },
  clubNeon: {
    skyTop: '#0d0614',
    skyMid: '#1f0d2e',
    skyHorizon: '#321440',
    cityFar: '#140822',
    cityMid: '#1b0d2c',
    windowGlowA: '#ff3d8b',
    windowGlowB: '#38e8ff',
    groundTop: '#191026',
    groundDeep: '#08040e',
    fog: '#3d154c',
    keyLight: '#ff4f98',
    rimWarm: '#ff70ad',
    rimCool: '#38e8ff',
    rain: '#b584e0',
    lampGlow: '#ff3d8b',
    accent: '#38e8ff',
  },
  mirrorNoir: {
    skyTop: '#06070a',
    skyMid: '#10141c',
    skyHorizon: '#1c2430',
    cityFar: '#0b0e14',
    cityMid: '#131822',
    windowGlowA: '#cfa26a',
    windowGlowB: '#6699c2',
    groundTop: '#13161e',
    groundDeep: '#06070a',
    fog: '#212b38',
    keyLight: '#dfb57d',
    rimWarm: '#f0cc96',
    rimCool: '#72a8d8',
    rain: '#88a8c6',
    lampGlow: '#d9a466',
    accent: '#e8b674',
  },
  ketamineTrip: {
    skyTop: '#060c14',
    skyMid: '#0e1e2c',
    skyHorizon: '#183644',
    cityFar: '#07111c',
    cityMid: '#0d1e2b',
    windowGlowA: '#42f5d4',
    windowGlowB: '#c842f5',
    groundTop: '#0e1e28',
    groundDeep: '#04080d',
    fog: '#19404d',
    keyLight: '#4ae8d8',
    rimWarm: '#e066ff',
    rimCool: '#42f5d4',
    rain: '#6cf0e2',
    lampGlow: '#52e8d4',
    accent: '#d858f2',
  },
  crimsonDuz: {
    skyTop: '#090407',
    skyMid: '#1a080d',
    skyHorizon: '#2e0e14',
    cityFar: '#100609',
    cityMid: '#1a090e',
    windowGlowA: '#f0423e',
    windowGlowB: '#7084a0',
    groundTop: '#190c10',
    groundDeep: '#070305',
    fog: '#3d141a',
    keyLight: '#f04c46',
    rimWarm: '#ff7a72',
    rimCool: '#8ca2bd',
    rain: '#c87c80',
    lampGlow: '#ff3f3a',
    accent: '#ff4f49',
  },
} satisfies Record<string, MoodPalette>;

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

export function bayerThreshold(x: number, y: number): number {
  return (BAYER_4X4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
}

export function pHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function fillDitheredGradient(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colA: string,
  colB: string,
  step = 2
) {
  ctx.fillStyle = colA;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colB;
  for (let py = 0; py < h; py += step) {
    const t = py / Math.max(1, h - 1);
    for (let px = 0; px < w; px += step) {
      if (t > bayerThreshold(px / step, py / step)) {
        ctx.fillRect(x + px, y + py, step, step);
      }
    }
  }
}

export function drawDitherGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  alpha = 0.28,
  pixel = 2
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = color;
  const r = Math.ceil(radius);
  const startX = Math.floor((cx - r) / pixel) * pixel;
  const startY = Math.floor((cy - r) / pixel) * pixel;
  ctx.globalAlpha = alpha;
  for (let py = startY; py < cy + r; py += pixel) {
    for (let px = startX; px < cx + r; px += pixel) {
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > r) continue;
      const falloff = Math.pow(1 - dist / r, 1.85);
      if (falloff > bayerThreshold(px / pixel, py / pixel) * 0.92) {
        ctx.fillRect(px, py, pixel, pixel);
      }
    }
  }
  ctx.restore();
}
