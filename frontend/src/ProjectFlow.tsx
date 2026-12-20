import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ChevronRight, Plus } from "lucide-react";
import { api } from "./api";
import { ClipPlayer, timeLabel, type ClipRange } from "./ClipPlayer";
import { ResultView } from "./ResultView";
import { WorkflowSteps } from "./WorkflowSteps";

type ProjectSummary = { id: number; title: string };
type Candidate = ClipRange & { id: number; title: string; is_completed: boolean };
type Project = ProjectSummary & { source_video_url: string; candidates: Candidate[] };

function projectUrl(projectId: number, candidateId?: number, stage?: "candidates" | "edit" | "result") {
  const query = new URLSearchParams({ project: String(projectId) });
  if (candidateId !== undefined) query.set("candidate", String(candidateId));
  if (stage) query.set("stage", stage);
  return "/?" + query.toString();
}

function selectionKey(projectId: number) {
  return "shortus:candidate:" + projectId;
}

function displayRange(candidate: Candidate) {
  return timeLabel(candidate.start_ms / 1000) + " – " + timeLabel(candidate.end_ms / 1000);
}

function useResource<T>(path: string) {
  const [value, setValue] = useState<T>();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<T>(path).then(result => {
      if (active) setValue(result);
    }).catch((reason: Error) => {
      if (active) setError(reason.message);
    });
    return () => { active = false; };
  }, [path]);

  return { value, error };
}

export function ProjectStart({ navigate, standalone = false }: {
  navigate: (href: string) => void;
  standalone?: boolean;
}) {
  const creating = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function createProject() {
    if (creating.current) return;
    creating.current = true;
    setBusy(true);
    setError("");
    try {
      const project = await api<ProjectSummary>("/api/projects/", "POST");
      navigate(projectUrl(project.id));
    } catch (reason) {
      setError((reason as Error).message);
      creating.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      {standalone && <div className="page-heading"><h1>새 숏폼 만들기</h1></div>}
      <section className="workspace-panel project-start" aria-labelledby="start-title">
        <div>
          <h2 id="start-title">{standalone ? "데모 원본 영상" : "새 숏폼 만들기"}</h2>
          <p className="subtle">준비된 디자인 팟캐스트에서 숏폼 후보를 확인하세요.</p>
        </div>
        <button type="button" className="primary-button" disabled={busy} onClick={() => void createProject()}>
          <Plus size={17} /> {busy ? "만드는 중…" : "영상 만들기"}
        </button>
      </section>
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}

export function ProjectHome({ navigate }: { navigate: (href: string) => void }) {
  const { value: projects, error: loadError } = useResource<ProjectSummary[]>("/api/projects/");

  return (
    <>
      <div className="page-heading project-home-heading">
        <h1>내 숏폼</h1>
        <a className="studio-landing-link" href="/landing/ko">
          <span className="priority-label">자유 주제 · 1순위 구현</span>
          랜딩 페이지 보기 <ArrowRight size={16} />
        </a>
      </div>
      <ProjectStart navigate={navigate} />
      <section className="workspace-panel projects-panel" aria-labelledby="projects-title">
        <h2 id="projects-title">내 제작 작업</h2>
        <div className="project-filters" aria-label="작업 상태">
          <span aria-current="true">전체</span>
          <button type="button" disabled>할 일</button>
          <button type="button" disabled>만드는 중</button>
          <button type="button" disabled>완성</button>
        </div>
        {loadError && <p role="alert" className="error">{loadError}</p>}
        {!projects && !loadError && <p role="status" className="subtle">제작 작업을 불러오는 중이에요.</p>}
        {projects?.length === 0 && <p className="subtle">아직 만든 숏폼이 없어요.</p>}
        {projects && projects.length > 0 && (
          <ul className="project-list">
            {projects.map(project => (
              <li key={project.id}>
                <a href={projectUrl(project.id)}>
                  <img className="project-thumbnail" src="/media/demo/watermark-before.webp" alt="" />
                  <span>{project.title}</span>
                  <span className="subtle">작업 {project.id}</span>
                  <ChevronRight size={17} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function WorkflowHeading({ project, step }: { project: Project; step: "후보" | "편집" }) {
  return (
    <header className="page-heading">
      <nav className="breadcrumb" aria-label="현재 위치">
        <a href="/">내 숏폼</a><ChevronRight size={14} />
        {step === "편집" && <><a href={projectUrl(project.id, undefined, "candidates")}>후보</a><ChevronRight size={14} /></>}
        <span>{step}</span>
      </nav>
      <WorkflowSteps current={step} />
      <h1>{step === "후보" ? "숏폼 후보 고르기" : "후보 편집"}</h1>
      <p className="subtle">{project.title}</p>
    </header>
  );
}

function CandidateList({ project }: { project: Project }) {
  const previous = project.candidates.find(item =>
    String(item.id) === window.sessionStorage.getItem(selectionKey(project.id))
  ) ?? project.candidates[0];
  const [selectedId, setSelectedId] = useState(previous?.id);
  const candidate = project.candidates.find(item => item.id === selectedId);

  return (
    <>
      <WorkflowHeading project={project} step="후보" />
      {candidate ? (
        <div className="workflow-grid">
          <section className="video-panel" aria-labelledby="candidate-preview">
            <ClipPlayer key={candidate.id} source={project.source_video_url} range={candidate} label="후보 영상 미리보기" />
            <div className="video-footer">
              <div>
                <h2 id="candidate-preview">{candidate.title}</h2>
                <p className="subtle">원본 구간 {displayRange(candidate)}</p>
              </div>
            </div>
          </section>
          <section className="workspace-panel" aria-labelledby="candidates-title">
            <h2 id="candidates-title">숏폼 후보 {project.candidates.length}개</h2>
            <fieldset className="candidate-list" aria-label="편집할 후보">
              {project.candidates.map((item, index) => (
                <label key={item.id} className="candidate-card" data-selected={selectedId === item.id}>
                  <span className="candidate-card-copy">
                    <span className="candidate-meta">후보 {index + 1} · {displayRange(item)}{item.is_completed && " · 완성"}</span>
                    <strong>{item.title}</strong>
                  </span>
                  <input type="radio" name="candidate" checked={selectedId === item.id}
                    aria-label={"후보 " + (index + 1) + " 고르기"} onChange={() => setSelectedId(item.id)} />
                </label>
              ))}
            </fieldset>
            <div className="candidate-actions">
              <a className="primary-button" href={projectUrl(project.id, candidate.id, candidate.is_completed ? "result" : "edit")}>
                {candidate.is_completed ? "선택한 후보 결과 보기" : "선택한 후보 편집하기"} <ArrowRight size={16} />
              </a>
            </div>
          </section>
        </div>
      ) : <p role="status">표시할 후보가 없어요.</p>}
    </>
  );
}

function CandidateEditor({ project, candidate, navigate }: {
  project: Project;
  candidate: Candidate;
  navigate: (href: string) => void;
}) {
  const [title, setTitle] = useState(candidate.title);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const completing = useRef(false);

  useEffect(() => {
    window.sessionStorage.setItem(selectionKey(project.id), String(candidate.id));
  }, [project.id, candidate.id]);

  async function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (completing.current || !title.trim()) return;
    completing.current = true;
    setBusy(true);
    setError("");
    const path = "/api/projects/" + project.id + "/candidates/" + candidate.id + "/";
    try {
      await api<Candidate>(path, "PATCH", { title: title.trim() });
      await api<Candidate>(path + "complete/", "POST");
      navigate(projectUrl(project.id, candidate.id, "result"));
    } catch (reason) {
      setError((reason as Error).message);
      completing.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <WorkflowHeading project={project} step="편집" />
      <div className="editor-candidates" aria-label="프로젝트 후보">
        {project.candidates.map((item, index) => (
          <span key={item.id} aria-current={item.id === candidate.id ? "true" : undefined}>
            후보 {index + 1} · {displayRange(item)}
          </span>
        ))}
      </div>
      <div className="workflow-grid editor-grid">
        <form className="workspace-panel candidate-form" onSubmit={event => void complete(event)}>
          <div className="editor-tools" aria-label="편집 메뉴">
            <span aria-current="true">구간</span>
            <button type="button" disabled>자막</button>
            <button type="button" disabled>장면</button>
            <button type="button" disabled>댓글</button>
          </div>
          <div className="editor-range">
            <label>시작(초)<input readOnly value={(candidate.start_ms / 1000).toFixed(1)} /></label>
            <label>끝(초)<input readOnly value={(candidate.end_ms / 1000).toFixed(1)} /></label>
          </div>
          <label htmlFor="candidate-title">후보 제목</label>
          <input id="candidate-title" value={title} maxLength={120} required disabled={busy}
            onChange={event => setTitle(event.currentTarget.value)} />
          {error && <p role="alert" className="error">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy || !title.trim()}>
            {busy ? "저장 중…" : "영상 완성하기"} <ArrowRight size={16} />
          </button>
        </form>
        <section className="video-panel" aria-labelledby="edit-preview">
          <div className="video-footer editor-preview-heading">
            <h2 id="edit-preview">실시간 미리보기</h2>
          </div>
          <ClipPlayer source={project.source_video_url} range={candidate} label="편집 영상 미리보기" />
        </section>
      </div>
    </>
  );
}

export function ProjectFlow({ projectId, candidateId, stage, navigate }: {
  projectId: string;
  candidateId: string | null;
  stage: string | null;
  navigate: (href: string) => void;
}) {
  const { value: project, error } = useResource<Project>("/api/projects/" + encodeURIComponent(projectId) + "/");
  if (error) return <p role="alert" className="error">{error} <a href="/">내 숏폼으로</a></p>;
  if (!project) return <p role="status">숏폼 후보를 불러오는 중이에요.</p>;

  if (stage === "candidates") return <CandidateList project={project} />;

  const rememberedId = window.sessionStorage.getItem(selectionKey(project.id));
  const selected = project.candidates.find(item => String(item.id) === (candidateId ?? rememberedId))
    ?? project.candidates.find(item => item.is_completed);
  if (selected?.is_completed) {
    return (
      <ResultView title={selected.title} source={project.source_video_url} range={selected} />
    );
  }
  if (selected) return <CandidateEditor project={project} candidate={selected} navigate={navigate} />;
  return <CandidateList project={project} />;
}
