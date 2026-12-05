import { Activity, AudioLines, Camera, Disc3, Image, SlidersHorizontal, Type, Video } from "lucide-react";
import { ControlRoom } from "./ControlRoom";
import { LibraryBrowser, type LibraryBrowserRef } from "../library";
import type { RefObject } from "react";
import type { LibraryVideo } from "../../stores";

type WaveColor = "blue" | "cyan";
function WaveformStrip({ label, color }: { label: string; color: WaveColor }) {
  // Deterministic visual beat guide; not decoded audio data.
  const bars = Array.from({ length: 180 }, (_, i) => 12 + ((i * 37 + (color === "blue" ? 19 : 43)) % 78));
  return <div className="kps-wave-row">
    <span className={`kps-wave-label ${color}`}>{label}</span>
    <div className={`kps-waveform ${color}`} aria-label={`${label} waveform overview`}>
      {bars.map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}
      <span className="kps-playhead" />
    </div>
  </div>;
}
interface Props {
  libraryRef: RefObject<LibraryBrowserRef>;
  onPlay: (video: LibraryVideo) => void;
  onAddToQueue: (video: LibraryVideo) => void;
  onPlayNext: (video: LibraryVideo) => void;
}
export function PerformanceConsole({ libraryRef, onPlay, onAddToQueue, onPlayNext }: Props) {
  return <main className="kps-performance-console">
    <div className="kps-modebar">
      <div className="kps-mode-tabs"><span className="active">PERFORMANCE</span><span>FX</span><span>CFX</span><span>SAMPLER</span><span>MIXER</span><span>REC</span><span className="video-active"><Video size={12}/> VIDEO</span></div>
      <div className="kps-mode-meta"><span><Activity size={13}/> AUDIO ENGINE</span><span className="kps-ready-dot"/> READY <span className="kps-divider"/> <span>2 DECK HORIZONTAL</span></div>
    </div>
    <section className="kps-wave-area"><WaveformStrip label="A" color="blue"/><WaveformStrip label="B" color="cyan"/></section>
    <section className="kps-decks-area"><ControlRoom/></section>
    <section className="kps-media-console">
      <div className="kps-media-tools">
        <div className="kps-tool-title"><SlidersHorizontal size={14}/> VIDEO & VISUAL EFFECTS</div>
        <div className="kps-tool-chips"><span><Disc3 size={12}/> TOUCH FX</span><span><Activity size={12}/> TRANSITION FX</span><span><Type size={12}/> TEXT</span><span><Image size={12}/> IMAGE</span><span><Camera size={12}/> CAMERA</span></div>
      </div>
      <div className="kps-library-heading"><div><AudioLines size={15}/> COLLECTION / LIBRARY</div><span>LOCAL MEDIA · VIDEO · PLAYLISTS</span></div>
      <div className="kps-library-browser"><LibraryBrowser ref={libraryRef} onPlay={onPlay} onAddToQueue={onAddToQueue} onPlayNext={onPlayNext}/></div>
    </section>
  </main>;
}
