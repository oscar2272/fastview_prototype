import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { DemoCaption, DemoWatermark } from "./DemoOverlays";

export type ClipRange = { start_ms: number; end_ms: number };

export function timeLabel(seconds: number) {
  const total = Math.floor(seconds);
  return [Math.floor(total / 60), total % 60].map(part => String(part).padStart(2, "0")).join(":");
}

export function ClipPlayer({ source, range, label, suspended = false }: {
  source: string;
  range: ClipRange;
  label: string;
  suspended?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const start = range.start_ms / 1000;
  const end = range.end_ms / 1000;
  const duration = end - start;
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (suspended) video.current?.pause();
  }, [suspended]);

  function syncPosition(element: HTMLVideoElement) {
    if (element.currentTime >= end) {
      element.pause();
      if (element.currentTime > end) element.currentTime = end;
    }
    setElapsed(Math.max(0, Math.min(duration, element.currentTime - start)));
  }

  async function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (!element.paused) {
      element.pause();
      return;
    }
    if (element.currentTime < start || element.currentTime >= end - 0.025) {
      element.currentTime = start;
    }
    try {
      await element.play();
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <>
      <div className="video-frame">
        <video ref={video} aria-label={label} src={source + "#t=" + start + "," + end}
          preload="auto" playsInline
          onLoadedMetadata={event => {
            event.currentTarget.currentTime = start;
            setReady(true);
          }}
          onTimeUpdate={event => syncPosition(event.currentTarget)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setReady(false); setError(true); }} />
        <DemoWatermark />
        <DemoCaption timeMs={range.start_ms + elapsed * 1000} />
      </div>
      <div className="clip-controls">
        <button type="button" className="clip-button" aria-label={playing ? "일시 정지" : "영상 재생"}
          disabled={!ready} onClick={() => void togglePlayback()}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <span aria-hidden="true">{timeLabel(elapsed)}</span>
        <input type="range" aria-label="영상 재생 위치" aria-valuetext={timeLabel(elapsed)}
          min={0} max={duration} step="any" value={elapsed} disabled={!ready}
          onChange={event => {
            const position = Number(event.currentTarget.value);
            if (video.current) video.current.currentTime = start + position;
            setElapsed(position);
          }} />
        <span aria-hidden="true">{timeLabel(duration)}</span>
      </div>
      {error && <p role="alert" className="player-error">영상을 재생할 수 없어요.</p>}
    </>
  );
}
