import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, AudioLines, LogOut } from "lucide-react";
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
      <main>
        {error && <p role="alert" className="error">{error} <button className="quiet-button" onClick={() => void loadSession()}>다시 시도</button></p>}
        {authenticated === null && !error && <p role="status">스튜디오를 불러오는 중이에요.</p>}
        {authenticated === false && (
          <section className="login-panel">
            <h1>스튜디오 로그인</h1>
            <p>데모 계정으로 로그인해 숏폼을 만들어 보세요.</p>
            <button className="primary-button" disabled={busy} onClick={() => void changeSession("login")}>
              데모 계정으로 로그인 <ArrowRight size={18} />
            </button>
          </section>
        )}
        {authenticated && (
          projectId ? <ProjectFlow projectId={projectId} candidateId={location.get("candidate")} stage={location.get("stage")} />
            : <ProjectHome />
        )}
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
