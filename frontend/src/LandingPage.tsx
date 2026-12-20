import { useEffect, useRef, useState } from "react";
import { ArrowRight, AudioLines, Captions, Film, Play, ScanLine, Scissors, X } from "lucide-react";
import "./landing.css";

const media = "/media/demo/";
const edits = [
  {
    title: "하이라이트 선택",
    description: "1분 12초짜리 대화에서 디자인을 어디서부터 시작할지 설명하는 앞 22초를 골랐어요.",
    icon: Scissors,
  },
  {
    title: "세로 화면 맞춤",
    description: "가로 영상의 오른쪽 화자를 중심으로 화면을 9:16으로 잘랐어요.",
    icon: ScanLine,
    seconds: 4,
  },
  {
    title: "핵심 자막 추가",
    description: "‘누가 어떤 일을 끝내려는지’처럼 대화의 요점을 읽기 쉬운 자막으로 넣었어요.",
    icon: Captions,
    seconds: 9,
  },
];

export function LandingPage() {
  const original = useRef<HTMLVideoElement>(null);
  const short = useRef<HTMLVideoElement>(null);
  const originalDialog = useRef<HTMLDialogElement>(null);
  const [activeEdit, setActiveEdit] = useState(0);
  const [shortStarted, setShortStarted] = useState(false);

  useEffect(() => {
    document.title = "쇼더스 · 긴 영상을 쇼츠로";
  }, []);

  function playOriginal() {
    if (!originalDialog.current || !original.current) return;

    setActiveEdit(0);
    short.current?.pause();
    originalDialog.current.showModal();
    original.current.currentTime = 0;
    // The native player remains available if the browser blocks playback.
    void original.current.play().catch(() => {});
  }

  function playShort(seconds?: number) {
    const video = short.current;
    if (!video) return;

    if (seconds !== undefined) {
      video.currentTime = seconds;
      video.scrollIntoView({ block: "nearest" });
    }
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
            <span className="priority-label">자유 주제 · 1순위 구현</span>
          </div>
          <div className="landing-phones">
            <div className="landing-phone landing-phone-side landing-phone-source" aria-hidden="true">
              <img src={media + "landing-demo-original.webp"} alt="" />
              <span>가로 원본</span>
            </div>
            <div className="landing-phone landing-phone-side landing-phone-cut" aria-hidden="true">
              <img src={media + "landing-demo-original.webp"} alt="" />
              <span>세로 구도</span>
            </div>
            <div className="landing-phone landing-phone-player">
              <video ref={short} controls playsInline preload="metadata" tabIndex={0} aria-label="완성 숏폼"
                poster={media + "landing-demo-short.webp"} src={media + "landing-demo-short.mp4"}
                onPlay={() => setShortStarted(true)} />
              {!shortStarted && (
                <button type="button" className="landing-play-short" onClick={() => playShort()}>
                  <Play size={16} fill="currentColor" aria-hidden="true" /> 완성 숏폼 재생
                </button>
              )}
            </div>
          </div>

          <div className="landing-timeline">
            <div className="landing-timeline-heading">
              <h3><Film size={17} aria-hidden="true" /> 디자인 팟캐스트</h3>
              <p>원본 1:12 <span>→</span> <strong>숏폼 0:22</strong></p>
            </div>
            <div className="landing-filmstrip">
              <img src={media + "landing-demo-timeline.webp"} alt="" />
              <button type="button" className="landing-selected-range" onClick={playOriginal}
                aria-label="원본의 선택 구간 0초부터 22초까지 보기">
                <Play size={13} fill="currentColor" aria-hidden="true" />
              </button>
            </div>
            <div className="landing-timecodes" aria-hidden="true">
              {["00:00", "00:18", "00:36", "00:54", "01:12"].map(time => <span key={time}>{time}</span>)}
            </div>
            <div className="landing-edit-actions">
              {edits.map(({ title, icon: Icon, seconds }, index) => (
                <button type="button" key={title} aria-pressed={activeEdit === index} onClick={() => {
                  if (seconds === undefined) {
                    playOriginal();
                    return;
                  }
                  setActiveEdit(index);
                  playShort(seconds);
                }}>
                  <Icon size={15} aria-hidden="true" /> {title}
                </button>
              ))}
            </div>
            <p className="landing-edit-description" aria-live="polite">{edits[activeEdit].description}</p>
          </div>
        </section>
      </main>

      <dialog className="landing-original" ref={originalDialog} aria-labelledby="landing-original-title"
        onClose={() => original.current?.pause()}>
        <div>
          <h2 id="landing-original-title">원본 영상 <span>1:12 · 가로 영상</span></h2>
          <button type="button" aria-label="원본 영상 닫기" autoFocus onClick={() => originalDialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p>완성 숏폼에 사용한 구간은 00:00–00:22예요.</p>
        <video ref={original} controls playsInline preload="none" aria-label="원본 영상 재생"
          poster={media + "landing-demo-original.webp"} src={media + "design-podcast-clean.mp4"} />
      </dialog>
    </div>
  );
}
