import { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, X } from "lucide-react";
import { timeLabel, type ClipRange } from "./ClipPlayer";
import { DemoCaption, DemoWatermark } from "./DemoOverlays";

export type PreviewFeature = "watermark" | "speaker-tracking" | "caption-removal" | "resolution";

const notes: Record<PreviewFeature, string> = {
  watermark: "오른쪽 위의 쇼더스 워터마크가 사라져요.",
  "speaker-tracking": "말하는 사람을 중심으로 화면 구도가 바뀌어요.",
  "caption-removal": "아래쪽에 있던 원본 자막이 사라져요.",
  resolution: "같은 부분을 확대했어요. 머리카락과 옷감의 선명도를 비교해 보세요.",
};

type Box = { x: number; y: number; width: number; height: number };
type Frames = { before: string; after: string; speakerBoxes?: { before: Box; after: Box } };
type CaptureState = { frames?: Frames; failed?: true };

function demoSpeakerBox(timeMs: number): Box {
  if (timeMs < 23550) return { x: 0.645, y: 0.156, width: 0.15, height: 0.31 };
  if (timeMs < 48200) return { x: 0.431, y: 0.236, width: 0.251, height: 0.489 };
  return { x: 0.781, y: 0.204, width: 0.2, height: 0.431 };
}

function frameImages(video: HTMLVideoElement, feature: PreviewFeature, timeMs: number): Frames {
  const width = video.videoWidth;
  const height = video.videoHeight;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const draw = canvas.getContext("2d");
  if (!draw) throw Error("Canvas unavailable");
  draw.drawImage(video, 0, 0);
  const full = canvas.toDataURL("image/jpeg", 0.94);

  if (feature === "speaker-tracking") {
    const face = demoSpeakerBox(timeMs);
    const scale = 0.69;
    const left = Math.max(0, Math.min(1 - scale, face.x + face.width / 2 - scale / 2));
    const top = Math.max(0, Math.min(1 - scale, face.y + face.height / 2 - scale / 2));
    draw.drawImage(video, width * left, height * top, width * scale, height * scale, 0, 0, width, height);
    return {
      before: full,
      after: canvas.toDataURL("image/jpeg", 0.94),
      speakerBoxes: {
        before: face,
        after: { x: (face.x - left) / scale, y: (face.y - top) / scale, width: face.width / scale, height: face.height / scale },
      },
    };
  }

  if (feature === "resolution") {
    const region = [width * 0.50, height * 0.19, width * 0.36, height * 0.36] as const;
    draw.drawImage(video, ...region, 0, 0, width, height);
    const after = canvas.toDataURL("image/jpeg", 0.94);
    const reduced = document.createElement("canvas");
    reduced.width = 160;
    reduced.height = 90;
    const lowResolution = reduced.getContext("2d");
    if (!lowResolution) throw Error("Canvas unavailable");
    lowResolution.drawImage(video, ...region, 0, 0, reduced.width, reduced.height);
    draw.drawImage(reduced, 0, 0, width, height);
    return { before: canvas.toDataURL("image/jpeg", 0.94), after };
  }

  return { before: full, after: full };
}

function useFrames(source: string, timeMs: number, feature: PreviewFeature, attempt: number) {
  const [capture, setCapture] = useState<CaptureState>({});
  useEffect(() => {
    setCapture({});
    const video = document.createElement("video");
    video.muted = true;
    video.preload = "auto";
    video.playsInline = true;
    let finished = false;
    let positioned = false;

    const timeout = window.setTimeout(fail, 12000);

    function finish(state: CaptureState) {
      if (finished) return;
      finished = true;
      window.clearTimeout(timeout);
      setCapture(state);
    }

    function fail() {
      finish({ failed: true });
    }

    function readFrame() {
      if (!positioned || video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || finished) return;
      try {
        finish({ frames: frameImages(video, feature, timeMs) });
      } catch {
        fail();
      }
    }

    video.onloadedmetadata = () => {
      positioned = true;
      video.currentTime = timeMs / 1000;
    };
    video.onloadeddata = readFrame;
    video.onseeked = readFrame;
    video.onerror = fail;
    video.src = source;

    return () => {
      finished = true;
      window.clearTimeout(timeout);
      video.onloadedmetadata = null;
      video.onloadeddata = null;
      video.onseeked = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
    };
  }, [source, timeMs, feature, attempt]);

  return capture;
}

export function ProPreview({ feature, title, source, range, billingUrl, plan, onClose }: {
  feature: PreviewFeature;
  title: string;
  source: string;
  range: ClipRange;
  billingUrl: string;
  plan?: { name: string; monthlyPrice: string; url: string };
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [showChanges, setShowChanges] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const timeMs = range.start_ms + Math.min(1800, Math.floor((range.end_ms - range.start_ms) / 2));
  const { frames, failed } = useFrames(source, timeMs, feature, attempt);

  useEffect(() => { dialog.current?.showModal(); }, []);

  return (
    <dialog className="pro-preview" ref={dialog} aria-labelledby="preview-title" onClose={onClose}
      onClick={event => {
        if (event.currentTarget === event.target) event.currentTarget.close();
      }}>
      <div className="pro-preview-content">
        <header className="preview-header">
          <div>
            <p className="preview-kicker">유료 기능 미리보기</p>
            <h2 id="preview-title">{title}</h2>
            <p className="subtle">같은 장면 · 영상 {timeLabel((timeMs - range.start_ms) / 1000)}</p>
          </div>
          <button type="button" className="preview-close" aria-label="미리보기 닫기"
            onClick={() => dialog.current?.close()}><X size={22} /></button>
        </header>
        {frames ? (
          <>
            <div className="preview-comparison" aria-label="적용 전후 비교">
              {(["before", "after"] as const).map(side => {
                const after = side === "after";
                const speaker = showChanges ? frames.speakerBoxes?.[side] : undefined;
                const hasWatermark = feature !== "resolution" && (feature !== "watermark" || !after);
                const hasCaption = feature !== "resolution" && (feature !== "caption-removal" || !after);
                return (
                  <figure key={side}>
                    <figcaption>{after ? "적용 후" : "적용 전"}</figcaption>
                    <div className="preview-frame">
                      <img src={frames[side]} alt={title + (after ? " 적용 후 장면" : " 적용 전 장면")} />
                      {hasWatermark && <DemoWatermark highlighted={showChanges && feature === "watermark"} />}
                      {hasCaption && <DemoCaption timeMs={timeMs} highlighted={showChanges && feature === "caption-removal"} />}
                      {speaker && <span className="change-outline" aria-hidden="true" style={{
                        left: speaker.x * 100 + "%", top: speaker.y * 100 + "%",
                        width: speaker.width * 100 + "%", height: speaker.height * 100 + "%",
                      }} />}
                    </div>
                  </figure>
                );
              })}
            </div>
            <div className="preview-note">
              <div>
                <p>{notes[feature]}</p>
                {feature === "resolution" && <p className="subtle">4K 저장 시 달라질 선명도를 보여주는 시연 이미지예요.</p>}
              </div>
              {feature !== "resolution" && (
                <button type="button" className="secondary-button" aria-pressed={showChanges}
                  onClick={() => setShowChanges(value => !value)}>변경 위치 표시</button>
              )}
            </div>
          </>
        ) : failed ? (
          <div className="preview-placeholder" role="alert">
            <p>이 장면을 불러올 수 없어요.</p>
            <button type="button" className="secondary-button" onClick={() => setAttempt(value => value + 1)}>다시 시도</button>
          </div>
        ) : <p className="preview-placeholder" role="status">같은 장면의 적용 전후를 준비하고 있어요.</p>}
        {plan && (
          <section className="preview-plan" aria-labelledby="preview-plan-title">
            <div className="preview-plan-summary">
              <p id="preview-plan-title">워터마크 제거 최저 요금제</p>
              <h3>{plan.name}</h3>
              <p className="preview-plan-price"><strong>{plan.monthlyPrice}</strong><span>/월</span></p>
            </div>
            <div className="preview-plan-details">
              <span className="priority-label">지정 주제 · 2순위</span>
              <p><Check size={16} /> 워터마크 제거 포함</p>
            </div>
          </section>
        )}
        <footer className="preview-footer">
          <button type="button" className="secondary-button" onClick={() => dialog.current?.close()}>결과물로 돌아가기</button>
          <a className="primary-button" href={plan?.url ?? billingUrl} target="_blank" rel="noreferrer">
            {plan ? plan.name + " 요금제 보기" : "요금제 보기"} <ExternalLink size={15} />
          </a>
        </footer>
      </div>
    </dialog>
  );
}
