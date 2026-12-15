import { Check, ChevronRight, Eraser, ExternalLink, Focus, MonitorUp, Stamp } from "lucide-react";
import { ClipPlayer, type ClipRange } from "./ClipPlayer";

const features = {
  watermark: {
    title: "워터마크 없이 저장",
    description: "쇼더스 워터마크 없이 내 로고를 넣어요.",
    icon: Stamp,
  },
  "speaker-tracking": {
    title: "화자 추적",
    description: "말하는 사람을 중심으로 화면을 맞춰요.",
    icon: Focus,
  },
  "caption-removal": {
    title: "원본 자막 지우기",
    description: "원본 영상에 있던 자막을 지워요.",
    icon: Eraser,
  },
  resolution: {
    title: "4K로 저장",
    description: "더 선명한 4K 화질로 저장해요.",
    icon: MonitorUp,
  },
};
const billingUrl = "https://shortus.viewus.co.kr/studio/#/billing?plan=pro&from=result_nudge";

export function ResultView({ title, source, range }: {
  title: string;
  source: string;
  range: ClipRange;
}) {
  return (
    <>
      <nav className="breadcrumb" aria-label="현재 위치">스튜디오 <ChevronRight size={14} /> <span>영상 결과물</span></nav>
      <div className="page-heading result-heading">
        <div>
          <div className="ready"><Check size={15} /> 제작 완료</div>
          <h1>{title}</h1>
        </div>
        <a className="secondary-button" href="/">내 숏폼으로</a>
      </div>
      <div className="result-grid">
        <section className="video-panel" aria-labelledby="video-title">
          <ClipPlayer source={source} range={range} label="무료 영상 결과물" />
          <div className="video-footer">
            <div>
              <h2 id="video-title">무료 영상 결과물</h2>
              <p className="subtle">워터마크가 포함된 영상</p>
            </div>
          </div>
        </section>
        <section className="features-panel" aria-labelledby="features-title">
          <header>
            <h2 id="features-title">Pro 플랜에서 더 할 수 있는 것</h2>
            <p className="subtle">Pro 플랜(월 19,800원)에서 쓸 수 있어요.</p>
          </header>
          <div className="feature-list">
            {Object.entries(features).map(([key, { title, description, icon: Icon }]) => (
              <a className="feature-card" key={key} href={billingUrl} target="_blank" rel="noreferrer">
                <span className="feature-icon"><Icon size={21} /></span>
                <span className="feature-copy"><strong>{title}</strong><span>{description}</span></span>
                <ExternalLink className="feature-arrow" size={16} />
              </a>
            ))}
          </div>
          <a className="billing-link" href={billingUrl} target="_blank" rel="noreferrer">요금제 보기 <ExternalLink size={14} /></a>
        </section>
      </div>
    </>
  );
}
