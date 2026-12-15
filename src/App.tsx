import { useEffect, useRef, useState } from "react";
import { Activity, AudioLines, Camera, ChevronDown, CircleHelp, Eye, FolderOpen, ImagePlus, Layers3, Mic, Monitor, Play, Plus, Save, Settings2, Sparkles, Trash2, Upload, WandSparkles } from "lucide-react";

type Layer = { id: string; name: string; url: string; visible: boolean; opacity: number };
const uid = () => crypto.randomUUID();

function CharacterStage({ layers, playing }: { layers: Layer[]; playing: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const images = useRef(new Map<string, HTMLImageElement>());
  useEffect(() => {
    layers.forEach(layer => {
      if (!images.current.has(layer.id)) {
        const image = new Image();
        image.onload = () => images.current.set(layer.id, image);
        image.src = layer.url;
      }
    });
  }, [layers]);
  useEffect(() => {
    let frame = 0;
    let raf = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth * devicePixelRatio;
      const h = canvas.clientHeight * devicePixelRatio;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.clearRect(0, 0, w, h);
      const t = frame / 60;
      const bob = playing ? Math.sin(t * 1.7) * 5 * devicePixelRatio : 0;
      const visible = layers.filter(l => l.visible);
      const loaded = visible.filter(l => images.current.has(l.id));
      if (!loaded.length) {
        ctx.save(); ctx.translate(w / 2, h / 2 + bob);
        ctx.fillStyle = "#242630"; ctx.beginPath(); ctx.ellipse(0, 80, 100, 125, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d7b9a0"; ctx.beginPath(); ctx.ellipse(0, -20, 76, 92, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#25232c"; ctx.beginPath(); ctx.ellipse(-27, -25, 7, 11, 0, 0, Math.PI * 2); ctx.ellipse(27, -25, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#9b5c61"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 4, 12, .2, Math.PI - .2); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#858897"; ctx.font = "12px Inter, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("Import transparent PNG layers to begin", w / 2, h - 28);
      } else {
        loaded.forEach(layer => {
          const img = images.current.get(layer.id)!;
          const scale = Math.min(w * .72 / img.width, h * .84 / img.height);
          const dw = img.width * scale, dh = img.height * scale;
          ctx.globalAlpha = layer.opacity;
          ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2 + bob, dw, dh);
        });
        ctx.globalAlpha = 1;
      }
      frame++;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [layers, playing]);
  return <canvas ref={canvasRef} className="character-canvas" />;
}

export default function App() {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [playing, setPlaying] = useState(true);
  const [activeTab, setActiveTab] = useState("Character");
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [projectName, setProjectName] = useState("Untitled Character");
  const fileRef = useRef<HTMLInputElement>(null);
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).filter(f => f.type.startsWith("image/")).map(file => ({
      id: uid(), name: file.name, url: URL.createObjectURL(file), visible: true, opacity: 1
    }));
    setLayers(current => [...current, ...next]);
  };
  const updateLayer = (id: string, patch: Partial<Layer>) => setLayers(items => items.map(l => l.id === id ? { ...l, ...patch } : l));
  const removeLayer = (id: string) => setLayers(items => {
    const target = items.find(l => l.id === id);
    if (target) URL.revokeObjectURL(target.url);
    return items.filter(l => l.id !== id);
  });
  const exportProject = () => {
    const data = { format: "offic8-2d-project", version: 1, name: projectName, layers: layers.map(({ name, visible, opacity }) => ({ name, visible, opacity })) };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "character-project.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">8</div><div><strong>OFFIC8 <span>2D</span></strong><small>CHARACTER STUDIO</small></div></div>
      <div className="project-title"><input value={projectName} onChange={e => setProjectName(e.target.value)} aria-label="Project name" /><span className="saved-dot" /> <small>LOCAL PROJECT</small></div>
      <div className="top-actions"><button className="icon-btn" title="Help"><CircleHelp size={17}/></button><button className="icon-btn" title="Settings"><Settings2 size={17}/></button><button className="save-btn" onClick={exportProject}><Save size={15}/> Export Project</button></div>
    </header>
    <div className="workspace">
      <aside className="sidebar left">
        <div className="side-heading"><span>WORKSPACE</span><ChevronDown size={14}/></div>
        {["Character", "Expressions", "Motion", "Face Tracking", "Audio & Lip Sync"].map((tab, i) => <button key={tab} className={activeTab === tab ? "nav-item active" : "nav-item"} onClick={() => setActiveTab(tab)}>{[<Layers3/>,<Eye/>,<Activity/>,<Camera/>,<AudioLines/>][i]}{tab}</button>)}
        <div className="sidebar-bottom"><div className="engine-status"><span className="status-dot"/> LOCAL ENGINE <b>READY</b></div><small>OFFIC8 2D · PREVIEW BUILD</small></div>
      </aside>
      <main className="stage-column">
        <div className="stage-toolbar"><div><span className="live-dot"/> LIVE PREVIEW <span className="muted">/ {activeTab.toUpperCase()}</span></div><div className="stage-tools"><button className="tool-btn" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : <><Play size={13}/> Play</>}</button><button className="tool-btn"><Monitor size={14}/> Stage</button></div></div>
        <div className="stage-wrap"><div className="stage-grid"/><div className="stage-label">CHARACTER VIEWPORT <span>WEBGL / CANVAS</span></div><CharacterStage layers={layers} playing={playing}/><div className="stage-hint">Drag assets into the workspace · Transparent PNG recommended</div></div>
        <div className="transport"><button className="round-play" onClick={() => setPlaying(!playing)}>{playing ? "Ⅱ" : "▶"}</button><div className="timeline"><div className="timeline-track"><span/></div><div className="timeline-labels"><span>00:00</span><span>IDLE LOOP</span><span>00:05</span></div></div><span className="fps">60 FPS TARGET</span></div>
      </main>
      <aside className="sidebar right">
        <div className="panel-tabs"><button className="selected">Layers</button><button>Properties</button></div>
        <div className="panel-section"><div className="section-title">CHARACTER ASSETS <span>{layers.length} LAYERS</span></div>
          <button className="upload-zone" onClick={() => fileRef.current?.click()}><ImagePlus size={21}/><b>Import character layers</b><small>PNG, WebP, JPG · multiple files</small><span><Upload size={13}/> Browse files</span></button>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={e => addFiles(e.target.files)}/>
          <div className="layer-list">{layers.length === 0 ? <div className="empty-layers">Your imported layers will appear here.</div> : layers.map((layer, i) => <div className="layer-row" key={layer.id}><span className="layer-index">{String(i + 1).padStart(2, "0")}</span><button className={layer.visible ? "visibility on" : "visibility"} onClick={() => updateLayer(layer.id, { visible: !layer.visible })}><Eye size={14}/></button><span className="layer-name">{layer.name}</span><button className="remove-layer" onClick={() => removeLayer(layer.id)} title="Remove layer"><Trash2 size={13}/></button></div>)}</div>
        </div>
        <div className="panel-section controls"><div className="section-title">LIVE INPUTS <span>OPTIONAL</span></div>
          <button className={cameraOn ? "input-card enabled" : "input-card"} onClick={() => setCameraOn(!cameraOn)}><Camera size={17}/><span><b>Face tracking</b><small>{cameraOn ? "Camera toggle selected" : "MediaPipe integration pending"}</small></span><i>{cameraOn ? "ON" : "OFF"}</i></button>
          <button className={micOn ? "input-card enabled" : "input-card"} onClick={() => setMicOn(!micOn)}><Mic size={17}/><span><b>Audio lip sync</b><small>{micOn ? "Microphone toggle selected" : "Audio analysis pending"}</small></span><i>{micOn ? "ON" : "OFF"}</i></button>
        </div>
        <div className="panel-footer"><Sparkles size={14}/> Built for local-first character workflows</div>
      </aside>
    </div>
    <footer className="statusbar"><span><span className="status-dot"/> OFFLINE-READY WORKSPACE</span><span>NO CLOUD REQUIRED FOR CORE EDITING</span><span>v0.1.0 · PREVIEW</span></footer>
  </div>;
}