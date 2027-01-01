import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn, execFileSync } from 'child_process';
import { chromium } from 'playwright';

const WIDTH = Number(process.env.VIDEO_WIDTH || 1920);
const HEIGHT = Number(process.env.VIDEO_HEIGHT || 1080);
const FPS = Number(process.env.VIDEO_FPS || 30);
const CRF = String(process.env.VIDEO_CRF || 18);

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const AUDIO_PATH = path.join(ROOT, 'public', 'audio', 'tanha.mp3');
const OUT_DIR = path.join(ROOT, 'output');
const OUT_VIDEO = path.join(OUT_DIR, 'tanha-putak.mp4');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function getAudioDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim();
  const parsed = Number(out);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 180;
}

function extractBassEnvelope(filePath, fps, totalFrames) {
  const sr = 22050;
  const pcm = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', filePath, '-af', 'lowpass=f=180', '-ac', '1', '-ar', String(sr), '-f', 'f32le', '-'],
    { maxBuffer: 128 * 1024 * 1024 }
  );
  const samples = new Float32Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 4));
  const windowSize = Math.max(1, Math.floor(sr / fps));
  const raw = new Float32Array(totalFrames);
  let maxVal = 0.0001;

  for (let f = 0; f < totalFrames; f++) {
    const start = f * windowSize;
    const end = Math.min(samples.length, start + windowSize);
    let sum = 0;
    for (let i = start; i < end; i++) {
      sum += samples[i] * samples[i];
    }
    const rms = end > start ? Math.sqrt(sum / (end - start)) : 0;
    raw[f] = rms;
    if (rms > maxVal) maxVal = rms;
  }

  const out = new Float32Array(totalFrames);
  let smooth = 0;
  for (let f = 0; f < totalFrames; f++) {
    const norm = Math.min(1, raw[f] / (maxVal * 0.85));
    smooth = smooth * 0.72 + norm * 0.28;
    out[f] = smooth;
  }
  return out;
}

function startStaticServer(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(dir, safePath === '/' ? 'index.html' : safePath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(dir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function writeFrame(stream, buffer) {
  return new Promise((resolve, reject) => {
    if (stream.write(buffer)) {
      resolve();
    } else {
      stream.once('drain', resolve);
      stream.once('error', reject);
    }
  });
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ not found. Run npm run build first.');
  }
  if (!fs.existsSync(AUDIO_PATH)) {
    throw new Error('public/audio/tanha.mp3 not found.');
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const duration = getAudioDuration(AUDIO_PATH);
  const totalFrames = Math.ceil(duration * FPS);
  const dt = 1 / FPS;

  process.stdout.write(`Duration: ${duration.toFixed(2)}s | ${WIDTH}x${HEIGHT} @ ${FPS}fps (${totalFrames} frames)\n`);
  const bassEnv = extractBassEnvelope(AUDIO_PATH, FPS, totalFrames);

  const { server, port } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-r', String(FPS),
      '-i', '-',
      '-i', AUDIO_PATH,
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-preset', 'medium',
      '-crf', CRF,
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      '-shortest',
      OUT_VIDEO,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );

  const ffmpegDone = new Promise((resolve, reject) => {
    ffmpeg.once('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
    ffmpeg.once('error', reject);
  });

  try {
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/?export=1`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.waitForTimeout(300);

    let lastPct = -1;
    for (let f = 0; f < totalFrames; f++) {
      const t = Math.min(duration, f * dt);
      const bass = bassEnv[f] || 0;
      await page.evaluate(
        ({ time, step, energy }) => {
          window.__renderFrame?.(time, step, energy);
          return new Promise((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          });
        },
        { time: t, step: dt, energy: bass }
      );
      const buf = await page.screenshot({ type: 'png', animations: 'disabled' });
      await writeFrame(ffmpeg.stdin, buf);

      const pct = Math.floor(((f + 1) / totalFrames) * 100);
      if (pct >= lastPct + 5 || f === totalFrames - 1) {
        lastPct = pct;
        process.stdout.write(`Progress: ${pct}% (${f + 1}/${totalFrames})\n`);
      }
    }

    ffmpeg.stdin.end();
    await ffmpegDone;
  } finally {
    await browser.close();
    server.close();
  }

  process.stdout.write(`Exported: ${OUT_VIDEO}\n`);
}

main().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exit(1);
});
