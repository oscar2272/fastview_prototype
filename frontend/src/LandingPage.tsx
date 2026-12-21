import { useEffect, useRef, useState } from "react";
import { ArrowRight, AudioLines, Captions, Film, Info, Pause, Play, ScanLine, Scissors } from "lucide-react";
import "./landing.css";

const media = "/media/demo/";
const originalVideo = "/landing-media/landing-demo-original.mp4?v=matched";
const shortVideo = "/landing-media/landing-demo-short.mp4?v=matched";
const edits = [
  {
    title: "하이라이트 추출",
    description: "1분 12초짜리 대화에서 디자인을 어디서부터 시작할지 설명하는 앞 22초를 골랐어요.",
    icon: Scissors,
    seconds: 0,
  },
  {
    title: "화자 중심 편집",
    description: "가로 영상의 오른쪽 화자를 중심으로 화면을 9:16으로 잘랐어요.",
    icon: ScanLine,
    seconds: 4,
  },
  {
    title: "자막 추가",
    description: "‘누가 어떤 일을 끝내려는지’처럼 대화의 요점을 읽기 쉬운 자막으로 넣었어요.",
    icon: Captions,
    seconds: 9,
  },
];

export function LandingPage() {
  const original = useRef<HTMLVideoElement>(null);
  const short = useRef<HTMLVideoElement>(null);
  const comparison = useRef<Promise<void[]> | null>(null);
  const [activeEdit, setActiveEdit] = useState(0);
  const [originalStarted, setOriginalStarted] = useState(false);
  const [shortStarted, setShortStarted] = useState(false);
  const [playingTogether, setPlayingTogether] = useState(false);
  const [showServiceChange, setShowServiceChange] = useState(false);

  useEffect(() => {
    document.title = "쇼더스 · 긴 영상을 쇼츠로";
  }, []);

  function stopComparison() {
    if (!comparison.current) return;

    comparison.current = null;
    setPlayingTogether(false);
    const source = original.current;
    const output = short.current;
    source?.pause();
    output?.pause();
    if (source && output && !output.seeking) source.currentTime = output.currentTime;
  }

  function playTogether(seconds: number) {
    const source = original.current;
    const output = short.current;
    if (!source || !output) return;

    source.currentTime = seconds;
    output.currentTime = seconds;
    const start = Promise.all([source.play(), output.play()]);
    comparison.current = start;
    setPlayingTogether(true);
    void start.catch(() => {
      if (comparison.current === start) stopComparison();
    });
  }

  function syncSeek(video: HTMLVideoElement, other: HTMLVideoElement | null) {
    const duration = short.current?.duration;
    if (!comparison.current || !other || other.seeking || !duration || !Number.isFinite(duration)) return;

    const time = Math.min(video.currentTime, duration);
    if (video.currentTime > time) video.currentTime = time;
    if (Math.abs(other.currentTime - time) > 0.15) other.currentTime = time;
  }

  function keepFramesAligned() {
    const source = original.current;
    const output = short.current;
    if (!comparison.current || !source || !output || source.seeking || output.seeking || source.paused || output.paused) return;

    // Correct visible drift without repeatedly seeking for decoder jitter.
    if (Math.abs(source.currentTime - output.currentTime) > 0.08) source.currentTime = output.currentTime;
  }

  function previewEdit(index: number) {
    setActiveEdit(index);
    playTogether(edits[index].seconds);
  }

  function playOriginal() {
    const video = original.current;
    if (!video) return;

    stopComparison();
    setActiveEdit(0);
    video.currentTime = 0;
    video.scrollIntoView({ block: "nearest" });
    video.focus({ preventScroll: true });
    void video.play().catch(() => {});
  }

  return (
    <div className="landing">
      <header className="landing-header">
        <div>
          <a href="/landing/ko" className="landing-brand"><AudioLines size={21} aria-hidden="true" /> 쇼더스</a>
          <nav aria-label="랜딩 메뉴">
            <a href="#landing-demo">편집 예시</a>
            <a href="/" className="landing-button">스튜디오에서 시작하기 <ArrowRight size={16} aria-hidden="true" /></a>
          </nav>
        </div>
      </header>
      <main className="landing-hero">
        <section className="landing-intro" aria-labelledby="landing-title">
          <p className="landing-eyebrow">AI 쇼츠 메이커</p>
          <h1 id="landing-title">긴 영상 한 편을<br />짧고 선명한 쇼츠로</h1>
          <p>쇼더스가 긴 영상에서 하이라이트를 찾아 세로 쇼츠로 편집하고 자막을 입혀요.</p>
          <a href="/" className="landing-button">무료로 시작하기 <ArrowRight size={18} aria-hidden="true" /></a>
        </section>

        <section id="landing-demo" className="landing-demo" aria-labelledby="landing-demo-title">
          <div className="landing-demo-heading">
            <h2 id="landing-demo-title">편집 데모</h2>
            <div className="service-change-controls">
              <span className="priority-label">자유 주제 · 1순위 구현</span>
              <button className="service-change-trigger" type="button" aria-expanded={showServiceChange}
                aria-controls="landing-demo-change" onClick={() => setShowServiceChange(value => !value)}
                onKeyDown={event => {
                  if (event.key === "Escape") setShowServiceChange(false);
                }}>
                <Info size={16} aria-hidden="true" /> 기존과 달라진 점
              </button>
            </div>
          </div>
          <div id="landing-demo-change" className="service-change-hint" hidden={!showServiceChange}>
            <p><strong>기존 ShortUs</strong> 짧은 영상 예시가 무음으로 자동 반복됐어요.</p>
            <p><strong>이번 개선</strong> 원본과 완성 숏폼의 같은 장면을 나란히 재생하고, 세로 구도와 자막이 어떻게 적용됐는지 확인할 수 있어요.</p>
          </div>
          <button type="button" className="landing-compare-play" aria-controls="landing-source-video landing-short-video"
            onClick={() => playingTogether ? stopComparison() : playTogether(0)}>
            {playingTogether ? <Pause size={16} aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
            {playingTogether ? "두 영상 일시정지" : "두 영상 함께 재생"}
          </button>
          <div className="landing-edit-demo">
            <div className="landing-source" data-highlighted={showServiceChange}>
              <div className="landing-media-heading">
                <h3>원본 영상</h3>
                <p>1:12 · 가로 16:9</p>
              </div>
              <div className="landing-video-frame landing-source-preview" data-show-crop={activeEdit === 1}>
                <video id="landing-source-video" ref={original} controls muted playsInline preload="metadata" tabIndex={0}
                  aria-label="원본 영상" poster={media + "landing-demo-original.webp?v=matched"} src={originalVideo}
                  onPlay={() => setOriginalStarted(true)} onPause={stopComparison}
                  onSeeked={event => syncSeek(event.currentTarget, short.current)} />
                {!originalStarted && (
                  <button type="button" className="landing-media-play" onClick={playOriginal}>
                    <Play size={14} fill="currentColor" aria-hidden="true" /> 원본 보기
                  </button>
                )}
              </div>
            </div>
            <div className="landing-output" data-highlighted={showServiceChange}>
              <div className="landing-media-heading">
                <h3>완성 숏폼</h3>
                <p>0:22 · 세로 9:16</p>
              </div>
              <div className="landing-video-frame">
                <video id="landing-short-video" ref={short} controls muted playsInline preload="metadata" tabIndex={0}
                  aria-label="완성 숏폼" poster={media + "landing-demo-short.webp?v=matched"} src={shortVideo}
                  onPlay={() => setShortStarted(true)} onPause={stopComparison} onEnded={stopComparison}
                  onSeeked={event => syncSeek(event.currentTarget, original.current)} onTimeUpdate={keepFramesAligned} />
                {!shortStarted && (
                  <button type="button" className="landing-media-play" onClick={() => playTogether(0)}>
                    <Play size={14} fill="currentColor" aria-hidden="true" /> 함께 재생
                  </button>
                )}
              </div>
            </div>
            <div className="landing-timeline" data-highlighted={showServiceChange}>
              <div className="landing-media-heading">
                <h3><Film size={16} aria-hidden="true" /> 편집 과정</h3>
                <p>선택 구간 <strong>00:00–00:22</strong></p>
              </div>
              <div className="landing-filmstrip">
                <img src={media + "landing-demo-timeline.webp"} alt="" />
                <button type="button" className="landing-selected-range" onClick={() => previewEdit(0)}
                  aria-label="선택 구간 0초부터 22초까지 비교 재생">
                  <Play size={13} fill="currentColor" aria-hidden="true" />
                </button>
              </div>
              <div className="landing-timecodes" aria-hidden="true">
                {["00:00", "00:18", "00:36", "00:54", "01:12"].map(time => <span key={time}>{time}</span>)}
              </div>
              <p id="landing-applied-edits" className="landing-edit-label">이 숏폼에 적용한 기능</p>
              <div className="landing-edit-actions" role="group" aria-labelledby="landing-applied-edits">
                {edits.map(({ title, icon: Icon }, index) => (
                  <button type="button" key={title} aria-pressed={activeEdit === index} onClick={() => previewEdit(index)}>
                    <Icon size={15} aria-hidden="true" /> {title}
                  </button>
                ))}
              </div>
              <p className="landing-edit-description" aria-live="polite">{edits[activeEdit].description}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
