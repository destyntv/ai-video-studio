import { useMemo, useRef, useState } from "react";
import { Film, Images, Plus, Upload, WandSparkles, Play, Clock3, Layers3, Settings2, Download, Trash2, ChevronRight, Clapperboard } from "lucide-react";

type Scene = { id: string; name: string; prompt: string; duration: number; image: string };
const starter: Scene[] = [
  { id: "1", name: "Opening scene", prompt: "Establishing shot, slow cinematic push-in", duration: 4, image: "" },
  { id: "2", name: "Main moment", prompt: "Subject moves naturally, subtle camera tracking", duration: 5, image: "" },
  { id: "3", name: "Closing scene", prompt: "Wide final shot, gentle fade out", duration: 4, image: "" }
];

export default function App() {
  const [scenes, setScenes] = useState<Scene[]>(starter);
  const [selected, setSelected] = useState("1");
  const [project, setProject] = useState("Untitled story");
  const [ratio, setRatio] = useState("16:9");
  const [notice, setNotice] = useState("Your storyboard is ready. Add images to begin.");
  const uploadRef = useRef<HTMLInputElement>(null);
  const active = scenes.find(s => s.id === selected) ?? scenes[0];
  const total = useMemo(() => scenes.reduce((sum, scene) => sum + scene.duration, 0), [scenes]);

  function addScene() {
    const id = crypto.randomUUID();
    setScenes(current => [...current, { id, name: `Scene ${current.length + 1}`, prompt: "", duration: 4, image: "" }]);
    setSelected(id);
    setNotice("New scene added.");
  }
  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const added = Array.from(files).filter(file => file.type.startsWith("image/")).map((file, index) => ({
      id: crypto.randomUUID(), name: file.name.replace(/\.[^.]+$/, "") || `Scene ${index + 1}`,
      prompt: "", duration: 4, image: URL.createObjectURL(file)
    }));
    if (!added.length) { setNotice("Please choose image files."); return; }
    setScenes(current => [...current, ...added]);
    setSelected(added[0].id);
    setNotice(`${added.length} image(s) added to your storyboard.`);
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

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Clapperboard size={20}/></div><span>AI VIDEO <b>STUDIO</b></span></div>
      <div className="project-name"><span>PROJECT</span><input value={project} onChange={e => setProject(e.target.value)} aria-label="Project name"/></div>
      <div className="top-actions"><span className="save-state"><i/> Local draft</span><button className="button subtle" onClick={() => setNotice("Export will be enabled after the render pipeline is connected.")}><Download size={16}/> Export</button></div>
    </header>
    <div className="workspace">
      <aside className="sidebar">
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active"><Layers3 size={17}/> Storyboard</button>
        <button className="nav-item" onClick={() => setNotice("AI generation providers will be connected in a later setup step.")}><WandSparkles size={17}/> AI generation <span className="soon">SOON</span></button>
        <button className="nav-item" onClick={() => setNotice("Media library will be added with project storage.")}><Images size={17}/> Media library</button>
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
          <button className="button outline full" onClick={() => uploadRef.current?.click()}><Upload size={15}/> Replace / add images</button>
          <button className="button primary full generate" onClick={() => setNotice("Scene animation is not connected yet. Choose a video AI provider in the next integration step.")}><WandSparkles size={16}/> Animate scene <ChevronRight size={16}/></button>
        </> : <div className="empty-inspector">Add a scene to start editing.</div>}
        <div className="provider-note"><span className="pulse"/> AI PROVIDERS NOT CONNECTED <small>We’ll add provider integrations after the storyboard workflow is ready.</small></div>
      </aside>
    </div>
    <footer>AI VIDEO STUDIO <span>STORYBOARD WORKSPACE · MVP</span></footer>
  </main>;
}