import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, AudioLines, Film, Library, LogOut, Plus, Radio } from "lucide-react";
import { api } from "./api";
import { ProjectFlow, ProjectHome } from "./ProjectFlow";
import "./styles.css";

function App() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const location = new URLSearchParams(window.location.search);
  const projectId = location.get("project");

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
    <>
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
            <a href="/"><Film size={18} /> 내 숏폼</a>
            <a href="/#start-title"><Plus size={18} /> 새 숏폼</a>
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
              </section>
              <aside className="login-intro" aria-label="스튜디오 소개">
                <img src="/media/demo/watermark-before.webp" alt="두 사람이 대화하는 데모 영상 장면" />
                <div><h2>긴 영상 한 편에서 숏폼 만들기</h2><p>추천 구간을 고르고, 제목을 다듬고, 완성된 영상을 확인하세요.</p></div>
              </aside>
            </div>
          )}
          {authenticated && (
            projectId ? <ProjectFlow projectId={projectId} candidateId={location.get("candidate")} stage={location.get("stage")} />
              : <ProjectHome />
          )}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
