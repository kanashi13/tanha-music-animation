import { useEffect, useRef, useState } from 'react';
import { AudioEngine } from './engine/audioEngine';
import { PixelCinemaEngine, PixelSnapshot } from './pixel/pixelEngine';
import { SCENES, SceneCue, TOTAL_DURATION } from './engine/timeline';
import { SimpleControlBar } from './components/SimpleControlBar';

declare global {
  interface Window {
    __renderFrame?: (time: number, dt: number, bass: number) => void;
  }
}

const IS_EXPORT =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('export') === '1';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PixelCinemaEngine | null>(null);
  const audioRef = useRef<AudioEngine | null>(null);

  const [started, setStarted] = useState(IS_EXPORT);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(TOTAL_DURATION);
  const [activeScene, setActiveScene] = useState<SceneCue>(SCENES[0]);
  const [fadeBlack, setFadeBlack] = useState(0);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    if (IS_EXPORT) {
      const engine = new PixelCinemaEngine(
        mount,
        (snap: PixelSnapshot) => {
          setTime(snap.time);
          setActiveScene((prev) => (prev.id === snap.scene.id ? prev : snap.scene));
          setFadeBlack(snap.fadeBlack);
        },
        undefined,
        true
      );
      engineRef.current = engine;
      window.__renderFrame = (t: number, dt: number, bass: number) => {
        engine.renderAt(t, dt, bass);
      };
      return () => {
        delete window.__renderFrame;
        engine.dispose();
        engineRef.current = null;
      };
    }

    const audio = new AudioEngine();
    audioRef.current = audio;
    const removeEnd = audio.onEnded(() => setPlaying(false));

    const engine = new PixelCinemaEngine(
      mount,
      (snap: PixelSnapshot) => {
        setTime(snap.time);
        setActiveScene((prev) => (prev.id === snap.scene.id ? prev : snap.scene));
        setFadeBlack(snap.fadeBlack);
        setDuration(audio.duration);
      },
      () => ({
        time: audio.currentTime,
        playing: audio.isPlaying,
        bass: audio.sampleBass(),
      })
    );
    engineRef.current = engine;

    const togglePlay = () => {
      if (audio.isPlaying) {
        audio.pause();
        setPlaying(false);
      } else {
        if (audio.currentTime >= audio.duration - 0.5) {
          audio.seek(0);
          engine.seekTo(0);
        }
        audio.play().then((ok) => {
          if (ok) {
            setStarted(true);
            setPlaying(true);
          }
        });
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        const next = Math.min(audio.duration, audio.currentTime + 5);
        audio.seek(next);
        engine.seekTo(next);
        setTime(next);
      } else if (e.code === 'ArrowLeft') {
        const next = Math.max(0, audio.currentTime - 5);
        audio.seek(next);
        engine.seekTo(next);
        setTime(next);
      } else if (e.key.toLowerCase() === 'r') {
        audio.seek(0);
        engine.seekTo(0);
        setTime(0);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      removeEnd();
      engine.dispose();
      audio.dispose();
      engineRef.current = null;
      audioRef.current = null;
    };
  }, []);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    const engine = engineRef.current;
    if (!audio || !engine) return;
    if (audio.isPlaying) {
      audio.pause();
      setPlaying(false);
    } else {
      if (audio.currentTime >= audio.duration - 0.5) {
        audio.seek(0);
        engine.seekTo(0);
      }
      audio.play().then((ok) => {
        if (ok) {
          setStarted(true);
          setPlaying(true);
        }
      });
    }
  };

  const handleSeek = (next: number) => {
    audioRef.current?.seek(next);
    engineRef.current?.seekTo(next);
    setTime(next);
    if (!started) setStarted(true);
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  };

  const isFinalBlackout = activeScene.id === 48 && fadeBlack > 0.08;
  const deadTitleOpacity =
    activeScene.id === 48 && time >= 170.5
      ? Math.min(1, Math.max(0, (time - 170.5) / 2.8))
      : 0;

  return (
    <main
      onClick={handleTogglePlay}
      className="relative w-full h-full overflow-hidden bg-[#050609] cursor-pointer"
    >
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      <div className="cinema-vignette pointer-events-none absolute inset-0" />

      {!started && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center gap-2.5">
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-widest text-[#f5f6f8]"
            style={{ textShadow: '0 4px 28px rgba(0,0,0,0.92)' }}
          >
            تنها
          </h1>
          <p
            className="text-xs sm:text-sm text-white/65 tracking-wider"
            style={{ textShadow: '0 2px 14px rgba(0,0,0,0.92)' }}
          >
            پوتک · کلیک یا فاصله برای پخش
          </p>
        </div>
      )}

      {started && activeScene.lyric && !isFinalBlackout && (
        <div className="pointer-events-none fixed bottom-20 inset-x-0 z-10 flex justify-center px-6">
          <p
            dir="rtl"
            className="text-center text-2xl sm:text-4xl text-[#f4ebeb] max-w-3xl leading-normal"
            style={{
              fontFamily: 'var(--font-demonic)',
              textShadow:
                '0 0 18px rgba(185, 22, 36, 0.78), 0 0 40px rgba(110, 8, 18, 0.5), 0 3px 10px rgba(0, 0, 0, 0.98), 0 1px 2px rgba(0, 0, 0, 1)',
            }}
          >
            {activeScene.lyric}
          </p>
        </div>
      )}

      {deadTitleOpacity > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-6"
          style={{ opacity: deadTitleOpacity }}
        >
          <p
            dir="ltr"
            className="text-center text-3xl sm:text-5xl font-semibold tracking-[0.22em] text-[#f2eff0]"
            style={{
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
              textShadow:
                '0 0 28px rgba(185, 36, 48, 0.55), 0 0 64px rgba(120, 18, 28, 0.35), 0 2px 12px rgba(0, 0, 0, 0.95)',
            }}
          >
            Putak is dead
          </p>
        </div>
      )}

      {!IS_EXPORT && (
        <SimpleControlBar
          playing={playing}
          muted={muted}
          time={time}
          duration={duration}
          hidden={isFinalBlackout}
          onTogglePlay={handleTogglePlay}
          onToggleMute={handleToggleMute}
          onSeek={handleSeek}
        />
      )}
    </main>
  );
}
