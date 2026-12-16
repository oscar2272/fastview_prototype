import { useState } from "react";
import { ArrowDownToLine, Check, ChevronRight, Eraser, Focus, Info, MonitorUp, Palette, PanelsTopLeft, Stamp, Upload } from "lucide-react";
import { ClipPlayer, type ClipRange } from "./ClipPlayer";
import { ProPreview, type PreviewFeature } from "./ProPreview";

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
const watermarkPlan = {
  name: "Creator",
  monthlyPrice: "8,900원",
  url: "https://shortus.viewus.co.kr/studio/?lang=ko#/billing?plan=creator&from=result_nudge",
};

export function ResultView({ title, source, range }: {
  title: string;
  source: string;
  range: ClipRange;
}) {
  const [preview, setPreview] = useState<PreviewFeature>();
  const [showServiceChange, setShowServiceChange] = useState(false);

  return (
    <>
      <nav className="breadcrumb" aria-label="현재 위치">스튜디오 <ChevronRight size={14} /> <span>영상 결과물</span></nav>
      <div className="result-grid">
        <header className="result-heading">
          <div className="ready"><Check size={15} /> 제작 완료</div>
          <h1>{title}</h1>
          <a className="result-back" href="/">내 숏폼으로</a>
        </header>
        <section className="video-panel result-video" aria-labelledby="video-title">
          <ClipPlayer source={source} range={range} label="무료 영상 결과물" suspended={preview !== undefined} />
          <div className="video-footer">
            <div>
              <h2 id="video-title">무료 영상 결과물</h2>
              <p className="subtle">워터마크가 포함된 영상</p>
            </div>
          </div>
        </section>
        <div className="result-side">
          <section className="result-feedback" aria-labelledby="feedback-title">
            <h2 id="feedback-title">이 영상 어땠어요?</h2>
            <div className="feedback-options" aria-label="영상 평가">
              {[1, 2, 3, 4, 5].map(rating => (
                <button key={rating} type="button" className="secondary-button" disabled aria-label={rating + "점"}>{rating}</button>
              ))}
            </div>
            <p className="feedback-scale"><span>매우 아쉬워요</span><span>매우 좋아요</span></p>
          </section>
          <section aria-label="결과물 저장 및 발행">
            <p className="result-save-note">유료 플랜에서 다시 만들면 워터마크 없이 저장할 수 있어요.</p>
            <div className="result-tools">
              <button className="primary-button" type="button" disabled><ArrowDownToLine size={17} /> PC에 저장</button>
              <button className="secondary-button" type="button" disabled><Upload size={17} /> 채널에 올리기</button>
            </div>
          </section>
          <section className="result-refine" aria-labelledby="refine-title">
            <h2 id="refine-title">다듬기</h2>
            <div className="result-tools">
              <button className="secondary-button" type="button" disabled><Palette size={17} /> 디자인 변경</button>
              <button className="secondary-button" type="button" disabled><PanelsTopLeft size={17} /> 고급 에디터</button>
            </div>
          </section>
          <section className="features-panel" aria-labelledby="features-title">
            <header>
              <h2 id="features-title">Pro 플랜에서 더 할 수 있는 것</h2>
              <p className="subtle">
                Pro 플랜(월 19,800원)에서 쓸 수 있어요.{" "}
                <a href={billingUrl} target="_blank" rel="noreferrer">요금제 보기</a>
              </p>
              <p className="subtle">기능을 선택하면 내 영상에서 달라지는 부분을 볼 수 있어요.</p>
              <div className="service-change-controls">
                <span className="priority-label">지정 주제 · 1순위</span>
                <button className="service-change-trigger" type="button" aria-expanded={showServiceChange}
                  aria-controls="pro-preview-change" onClick={() => setShowServiceChange(value => !value)}
                  onKeyDown={event => {
                    if (event.key === "Escape") setShowServiceChange(false);
                  }}>
                  <Info size={16} /> 기존과 달라진 점
                </button>
              </div>
              <div id="pro-preview-change" className="service-change-hint" hidden={!showServiceChange}>
                <p><strong>기존 ShortUs</strong> 기능 카드 선택 → 요금제 화면</p>
                <p><strong>이번 개선</strong> 기능 카드 선택 → 내 영상의 적용 전후 비교 → 요금제 화면</p>
                <p className="subtle">아래 네 기능 카드가 이 개선이 적용된 부분이에요.</p>
              </div>
            </header>
            <div className="feature-list" data-highlighted={showServiceChange}>
              {(Object.keys(features) as PreviewFeature[]).map(key => {
                const { title: featureTitle, description, icon: Icon } = features[key];
                return (
                  <button className="feature-card" key={key} type="button" aria-haspopup="dialog" onClick={() => setPreview(key)}>
                    <span className="feature-icon"><Icon size={21} /></span>
                    <span className="feature-copy">
                      <strong>{featureTitle}</strong>
                      <span>{description}</span>
                      {key === "watermark" && (
                        <span className="feature-plan">
                          <span className="priority-label">지정 주제 · 2순위</span>
                          <span><span>최저 요금제</span> {watermarkPlan.name} · 월 {watermarkPlan.monthlyPrice}</span>
                        </span>
                      )}
                    </span>
                    <ChevronRight className="feature-arrow" size={17} />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
      {preview && (
        <ProPreview feature={preview} title={features[preview].title} source={source} range={range}
          billingUrl={billingUrl} plan={preview === "watermark" ? watermarkPlan : undefined}
          onClose={() => setPreview(undefined)} />
      )}
    </>
  );
}
