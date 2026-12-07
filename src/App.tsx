import { useEffect, useMemo, useRef, useState } from "react";
import { Film, Images, Plus, Upload, WandSparkles, Play, Clock3, Layers3, Settings2, Download, Trash2, ChevronRight, Clapperboard, FolderOpen } from "lucide-react";

type Scene = { id: string; name: string; prompt: string; duration: number; image: string };
type ProjectFile = { format: "ai-video-studio-project"; version: 1; project: string; ratio: string; scenes: Scene[] };
type SavedProject = { project: string; ratio: string; scenes: Scene[] };

const STORAGE_KEY = "ai-video-studio-project-v1";
const starter: Scene[] = [
  { id: "1", name: "Opening scene", prompt: "Establishing shot, slow cinematic push-in", duration: 4, image: "" },
  { id: "2", name: "Main moment", prompt: "Subject moves naturally, subtle camera tracking", duration: 5, image: "" },
  { id: "3", name: "Closing scene", prompt: "Wide final shot, gentle fade out", duration: 4, image: "" }
];

function loadSaved(): SavedProject | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as SavedProject;
    if (!Array.isArray(value.scenes) || typeof value.project !== "string") return null;
    return value;
  } catch { return null; }
}
function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [initial] = useState(() => loadSaved());
  const [scenes, setScenes] = useState<Scene[]>(initial?.scenes ?? starter);
  const [selected, setSelected] = useState(initial?.scenes?.[0]?.id ?? "1");
  const [project, setProject] = useState(initial?.project ?? "Untitled story");
  const [ratio, setRatio] = useState(initial?.ratio ?? "16:9");
  const [notice, setNotice] = useState(initial ? "Your saved project was restored on this device." : "Your storyboard is ready. Add images to begin.");
  const [saveState, setSaveState] = useState("Saved on this device");
  const uploadRef = useRef<HTMLInputElement>(null);
  const projectImportRef = useRef<HTMLInputElement>(null);
  const active = scenes.find(s => s.id === selected) ?? scenes[0];
  const total = useMemo(() => scenes.reduce((sum, scene) => sum + scene.duration, 0), [scenes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ project, ratio, scenes }));
      setSaveState("Saved on this device");
    } catch {
      setSaveState("Storage full — export a backup");
    }
  }, [project, ratio, scenes]);

  function addScene() {
    const id = crypto.randomUUID();
    setScenes(current => [...current, { id, name: `Scene ${current.length + 1}`, prompt: "", duration: 4, image: "" }]);
    setSelected(id);
    setNotice("New scene added.");
  }
  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const selectedFiles = Array.from(files).filter(file => file.type.startsWith("image/"));
    if (!selectedFiles.length) { setNotice("Please choose image files."); return; }
    try {
      const added = await Promise.all(selectedFiles.map(async (file, index) => ({
        id: crypto.randomUUID(),
        name: file.name.replace(/\\.[^.]+$/, "") || `Scene ${index + 1}`,
        prompt: "", duration: 4, image: await readImage(file)
      })));
      setScenes(current => [...current, ...added]);
      setSelected(added[0].id);
      setNotice(`${added.length} image(s) added. Your project will save on this device.`);
    } catch { setNotice("An image could not be loaded. Try another file."); }
    if (uploadRef.current) uploadRef.current.value = "";
  }
  function moveScene(id: string, direction: -1 | 1) {
    setScenes(current => {
      const index = current.findIndex(s => s.id === id);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= current.length) return current;
      const copy = [...current]; [copy[index], copy[next]] = [copy[next], copy[index]]; return copy;
    });
  }
  function updateActive(patch: Partial<Scene>) {
    setScenes(current => current.map(scene => scene.id === selected ? { ...scene, ...patch } : scene));
  }
  function exportProject() {
    const data: ProjectFile = { format: "ai-video-studio-project", version: 1, project, ratio, scenes };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.trim().replace(/[^a-z0-9-_]+/gi, "-") || "video-project"}.aivideo.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Project backup exported. Keep the .aivideo.json file somewhere safe.");
  }
  async function importProject(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as ProjectFile;
      if (parsed.format !== "ai-video-studio-project" || parsed.version !== 1 || !Array.isArray(parsed.scenes)) throw new Error("Invalid project");
      const validScenes = parsed.scenes.filter(scene => scene && typeof scene.id === "string" && typeof scene.name === "string" && typeof scene.prompt === "string" && typeof scene.image === "string" && Number.isFinite(scene.duration)).map(scene => ({ ...scene, duration: Math.min(15, Math.max(1, scene.duration)) }));
      if (!validScenes.length) throw new Error("No scenes");
      setScenes(validScenes);
      setSelected(validScenes[0].id);
      setProject(typeof parsed.project === "string" ? parsed.project : "Imported story");
      setRatio(["16:9", "9:16", "1:1", "4:3"].includes(parsed.ratio) ? parsed.ratio : "16:9");
      setNotice(`Imported ${validScenes.length} scene(s) successfully.`);
    } catch { setNotice("That file is not a valid AI Video Studio project."); }
    if (projectImportRef.current) projectImportRef.current.value = "";
  }

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Clapperboard size={20}/></div><span>AI VIDEO <b>STUDIO</b></span></div>
      <div className="project-name"><span>PROJECT</span><input value={project} onChange={e => setProject(e.target.value)} aria-label="Project name"/></div>
      <div className="top-actions"><span className="save-state"><i/>{saveState}</span><button className="button subtle" onClick={exportProject}><Download size={16}/> Export project</button></div>
    </header>
    <div className="workspace">
      <aside className="sidebar">
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active"><Layers3 size={17}/> Storyboard</button>
        <button className="nav-item" onClick={() => setNotice("AI image and video providers are not connected yet. Provider setup is the next integration milestone.")}><WandSparkles size={17}/> AI generation <span className="soon">SOON</span></button>
        <button className="nav-item" onClick={() => setNotice("Your imported images are stored inside this project on this device. A shared cloud media library is not connected yet.")}><Images size={17}/> Media library</button>
        <button className="nav-item" onClick={() => projectImportRef.current?.click()}><FolderOpen size={17}/> Open project</button>
        <input ref={projectImportRef} hidden type="file" accept=".json,.aivideo.json,application/json" onChange={e => importProject(e.target.files?.[0])}/>
        <div className="side-bottom"><Settings2 size={16}/> Project settings</div>
      </aside>
      <section className="editor">
        <div className="page-heading"><div><div className="eyebrow">CREATE / STORYBOARD</div><h1>Build your story<span>.</span></h1><p>Arrange images into scenes, then bring them to life with motion.</p></div><button className="button primary" onClick={() => uploadRef.current?.click()}><Upload size={16}/> Import images</button><input ref={uploadRef} hidden type="file" accept="image/*" multiple onChange={e => addFiles(e.target.files)}/></div>
        <div className="stats-row"><div className="stat"><Film size={16}/><span>{scenes.length} <small>SCENES</small></span></div><div className="stat"><Clock3 size={16}/><span>{total}s <small>EST. DURATION</small></span></div><div className="stat"><Clapperboard size={16}/><span>{ratio} <small>ASPECT RATIO</small></span></div><select value={ratio} onChange={e => setRatio(e.target.value)} aria-label="Aspect ratio"><option>16:9</option><option>9:16</option><option>1:1</option><option>4:3</option></select></div>
        <div className="section-head"><div><h2>Storyboard</h2><p>Your scenes in playback order</p></div><button className="button subtle small" onClick={addScene}><Plus size={15}/> Add scene</button></div>
        <div className="scene-grid">
          {scenes.map((scene, index) => <article key={scene.id} className={`scene-card ${selected === scene.id ? "selected" : ""}`} onClick={() => setSelected(scene.id)}>
            <div className="scene-image">{scene.image ? <img src={scene.image} alt={scene.name}/> : <div className="image-placeholder"><Images size={25}/><span>ADD IMAGE</span></div>}<span className="scene-number">{String(index + 1).padStart(2, "0")}</span><span className="scene-time">{scene.duration}s</span></div>
            <div className="scene-meta"><strong>{scene.name}</strong><span>{scene.prompt || "No motion prompt yet"}</span></div>
            <div className="scene-tools"><button onClick={e => {e.stopPropagation(); moveScene(scene.id, -1)}} title="Move earlier">↑</button><button onClick={e => {e.stopPropagation(); moveScene(scene.id, 1)}} title="Move later">↓</button><button onClick={e => {e.stopPropagation(); setScenes(current => current.filter(s => s.id !== scene.id)); if (selected === scene.id) setSelected(scenes.find(s => s.id !== scene.id)?.id ?? "")}} title="Delete scene"><Trash2 size={14}/></button></div>
          </article>)}
          <button className="add-card" onClick={addScene}><span><Plus size={22}/></span><b>Add a scene</b><small>Continue your sequence</small></button>
        </div>
        <div className="section-head timeline-head"><div><h2>Sequence timeline</h2><p>Scene order and total runtime</p></div><span className="duration-pill">{total} seconds</span></div>
        <div className="timeline">{scenes.map((scene, i) => <button key={scene.id} className={selected === scene.id ? "timeline-block chosen" : "timeline-block"} onClick={() => setSelected(scene.id)}><span>{i + 1}</span><b>{scene.name}</b><small>{scene.duration}s</small></button>)}</div>
        <div className="notice"><WandSparkles size={16}/>{notice}</div>
      </section>
      <aside className="inspector">
        <div className="inspector-title"><div><span className="eyebrow">SCENE EDITOR</span><h2>Scene details</h2></div><Settings2 size={18}/></div>
        {active ? <><div className="preview-frame">{active.image ? <img src={active.image} alt="Selected scene"/> : <div className="preview-empty"><Play size={24}/><span>Scene preview</span><small>Import an image for this scene</small></div>}</div>
          <label className="field-label">SCENE NAME<input value={active.name} onChange={e => updateActive({name:e.target.value})}/></label>
          <label className="field-label">MOTION / CAMERA PROMPT<textarea value={active.prompt} onChange={e => updateActive({prompt:e.target.value})} placeholder="Describe how the scene should move..."/></label>
          <label className="field-label">DURATION <b>{active.duration}s</b><input type="range" min="1" max="15" value={active.duration} onChange={e => updateActive({duration:Number(e.target.value)})}/></label>
          <button className="button outline full" onClick={() => uploadRef.current?.click()}><Upload size={15}/> Add more images</button>
          <button className="button primary full generate" onClick={() => setNotice("Scene animation is not connected yet. Connect a video AI provider to animate this scene.")}><WandSparkles size={16}/> Animate scene <ChevronRight size={16}/></button>
        </> : <div className="empty-inspector">Add a scene to start editing.</div>}
        <div className="provider-note"><span className="pulse"/> AI PROVIDERS NOT CONNECTED <small>Storyboard editing and local project backups work now. AI generation and video rendering still need provider integrations.</small></div>
      </aside>
    </div>
    <footer>AI VIDEO STUDIO <span>STORYBOARD WORKSPACE · MVP</span></footer>
  </main>;
}
