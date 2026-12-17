import { useEffect, useState, type MouseEvent } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, AudioLines, Film, Library, LogOut, Plus, Radio } from "lucide-react";
import { api } from "./api";
import { LandingPage } from "./LandingPage";
import { ProjectFlow, ProjectHome, ProjectStart } from "./ProjectFlow";
import "./styles.css";

function App() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [location, setLocation] = useState(() => new URL(window.location.href));
  const projectId = location.searchParams.get("project");
  const isStartingProject = location.searchParams.has("new") && !projectId;

  async function loadSession() {
    setError("");
    setBusy(true);
    try {
      const session = await api<{ authenticated: boolean }>("/api/session/");
      setAuthenticated(session.authenticated);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { void loadSession(); }, []);

  useEffect(() => {
    function onHistoryChange() {
      setLocation(new URL(window.location.href));
    }
    window.addEventListener("popstate", onHistoryChange);
    return () => window.removeEventListener("popstate", onHistoryChange);
  }, []);

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location, authenticated]);

  function navigate(href: string) {
    const next = new URL(href, window.location.href);
    if (next.href !== window.location.href) window.history.pushState(null, "", next.href);
    setLocation(next);
  }

  function navigateLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const destination = new URL(link.href);
    if (destination.origin !== window.location.origin || destination.pathname !== "/") return;
    event.preventDefault();
    navigate(destination.href);
  }

  async function changeSession(action: "login" | "logout") {
    setBusy(true);
    setError("");
    try {
      const session = await api<{ authenticated: boolean }>("/api/session/" + action + "/", "POST");
      setAuthenticated(session.authenticated);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={authenticated ? "studio-app" : undefined} onClick={navigateLink}>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="/"><span className="brand-icon"><AudioLines size={22} /></span> ShortUs <span>스튜디오</span></a>
          {authenticated && (
            <div className="account">
              <span className="plan">무료 플랜</span>
              <button className="quiet-button" disabled={busy} onClick={() => void changeSession("logout")}>
                <LogOut size={16} /> 로그아웃
              </button>
            </div>
          )}
        </div>
      </header>
      <div className={authenticated ? "studio-shell" : undefined}>
        {authenticated && (
          <nav className="studio-navigation" aria-label="스튜디오 메뉴">
            <div className="studio-shorts-nav">
              <a href="/" aria-current={isStartingProject ? undefined : projectId ? "location" : "page"}><Film size={18} /> 내 숏폼</a>
              <a className="new-short-link" href="/?new" aria-label="새 숏폼" title="새 숏폼"
                aria-current={isStartingProject ? "page" : undefined}><Plus size={18} /></a>
            </div>
            <button type="button" disabled><Library size={18} /> 라이브러리</button>
            <button type="button" disabled><Radio size={18} /> 채널·발행</button>
          </nav>
        )}
        <main>
          {error && <p role="alert" className="error">{error} <button className="quiet-button" onClick={() => void loadSession()}>다시 시도</button></p>}
          {authenticated === null && !error && <p role="status">스튜디오를 불러오는 중이에요.</p>}
          {authenticated === false && (
            <div className="login-layout">
              <section className="login-panel">
                <h1>스튜디오 로그인</h1>
                <p>데모 계정으로 로그인해 숏폼을 만들어 보세요.</p>
                <button className="primary-button" disabled={busy} onClick={() => void changeSession("login")}>
                  데모 계정으로 로그인 <ArrowRight size={18} />
                </button>
                <a className="studio-landing-link" href="/landing/ko">
                  <span className="priority-label">자유 주제 · 1순위 구현</span>
                  랜딩 페이지 보기 <ArrowRight size={16} />
                </a>
              </section>
              <aside className="login-intro" aria-label="스튜디오 소개">
                <img src="/media/demo/watermark-before.webp" alt="두 사람이 대화하는 데모 영상 장면" />
                <div><h2>긴 영상 한 편에서 숏폼 만들기</h2><p>추천 구간을 고르고, 제목을 다듬고, 완성된 영상을 확인하세요.</p></div>
              </aside>
            </div>
          )}
          {authenticated && (
            projectId ? (
              <ProjectFlow key={location.search} projectId={projectId}
                candidateId={location.searchParams.get("candidate")} stage={location.searchParams.get("stage")} navigate={navigate} />
            ) : isStartingProject ? <ProjectStart navigate={navigate} standalone /> : <ProjectHome navigate={navigate} />
          )}
        </main>
      </div>
    </div>
  );
}

const isLanding = /^\/landing\/ko\/?$/.test(window.location.pathname);
createRoot(document.getElementById("root")!).render(isLanding ? <LandingPage /> : <App />);
