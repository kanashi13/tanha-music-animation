import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { TOTAL_DURATION, formatTime } from '../engine/timeline';

interface SimpleControlBarProps {
  playing: boolean;
  muted: boolean;
  time: number;
  duration: number;
  hidden: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSeek: (time: number) => void;
}

export function SimpleControlBar({
  playing,
  muted,
  time,
  duration,
  hidden,
  onTogglePlay,
  onToggleMute,
  onSeek,
}: SimpleControlBarProps) {
  const safeDur = duration > 0 ? duration : TOTAL_DURATION;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 w-[min(560px,92vw)] px-3.5 py-2 rounded-full bg-[#090b10]/86 border border-white/10 transition-opacity duration-500 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={onTogglePlay}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-[#eceef2] text-[#07080a] hover:bg-white transition-colors shrink-0"
        aria-label={playing ? 'توقف' : 'پخش'}
      >
        {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 mr-[-1px]" />}
      </button>

      <span className="font-mono text-[11px] tabular-nums text-white/75 w-10 text-left shrink-0">
        {formatTime(time)}
      </span>

      <input
        type="range"
        dir="ltr"
        min={0}
        max={safeDur}
        step={0.1}
        value={Math.min(time, safeDur)}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="simple-scrubber flex-1"
        aria-label="زمان پخش"
      />

      <span className="font-mono text-[11px] tabular-nums text-white/45 w-10 text-right shrink-0">
        {formatTime(safeDur)}
      </span>

      <button
        type="button"
        onClick={onToggleMute}
        className="flex items-center justify-center w-7 h-7 rounded-full text-white/70 hover:text-white transition-colors shrink-0"
        aria-label={muted ? 'وصل صدا' : 'قطع صدا'}
      >
        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
    </div>
  );
}
