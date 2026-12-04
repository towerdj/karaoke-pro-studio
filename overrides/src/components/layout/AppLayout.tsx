import { ReactNode, useMemo } from "react";
import { platform } from "@tauri-apps/plugin-os";
import { AudioWaveform, SlidersHorizontal, Video, Settings2 } from "lucide-react";

interface AppLayoutProps { children: ReactNode; }

export function AppLayout({ children }: AppLayoutProps) {
  const isMacOS = useMemo(() => { try { return platform() === "macos"; } catch { return false; } }, []);
  return (
    <div className="kanta-shell h-screen flex flex-col overflow-hidden">
      {isMacOS && <div data-tauri-drag-region className="kanta-titlebar-drag" />}
      <header className="kanta-topbar shrink-0" data-tauri-drag-region>
        <div className="kanta-brand-lockup">
          <div className="kanta-brand-mark"><AudioWaveform size={19} strokeWidth={2.6} /></div>
          <div className="min-w-0">
            <div className="kanta-brand-name">KANTA <span>PRO</span> STUDIO</div>
            <div className="kanta-brand-subtitle">LIVE PERFORMANCE SYSTEM</div>
          </div>
        </div>
        <div className="kanta-topbar-center">
          <span className="kanta-live-dot" /><span>ENGINE READY</span><span className="kanta-topbar-divider" />
          <span className="kanta-topbar-mode"><Radio size={13} /> DUAL DECK WORKSPACE</span>
        </div>
        <div className="kanta-topbar-right">
          <div className="kanta-status-chip"><Wifi size={13} /> ONLINE</div>
          <div className="kanta-status-chip"><Headphones size={13} /> AUDIO</div>
          <span className="kanta-version-tag">0.11.0</span>
        </div>
      </header>
      <main data-tauri-drag-region className="kanta-shell-content flex-1 min-h-0">{children}</main>
      <footer className="kanta-statusbar shrink-0">
        <span><i className="kanta-status-indicator" /> SYSTEM OPERATIONAL</span>
        <span>YOUTUBE ENGINE <b>READY</b></span><span>DUAL VIDEO <b>ENABLED</b></span>
        <span className="kanta-statusbar-version">KANTA PRO STUDIO · BUILD 0.11.0</span>
      </footer>
    </div>
  );
}
