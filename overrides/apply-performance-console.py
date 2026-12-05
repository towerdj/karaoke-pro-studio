from pathlib import Path

app = Path("src/App.tsx")
css = Path("src/index.css")
source = app.read_text()
replacements = [
    ('import { ControlRoom } from "./components/mixer/ControlRoom";', 'import { PerformanceConsole } from "./components/mixer/PerformanceConsole";'),
    ('const [mainTab, setMainTab] = useState<MainTab>("search");', 'const [mainTab, setMainTab] = useState<MainTab>("mixer");'),
    ('<div data-tauri-drag-region className="kanta-workspace h-full grid grid-cols-1 lg:grid-cols-5 gap-4">', '<div data-tauri-drag-region className={`kanta-workspace h-full grid grid-cols-1 ${mainTab === "mixer" ? "lg:grid-cols-1" : "lg:grid-cols-5"} gap-4`}>'),
    ('<div className="kanta-main-column lg:col-span-3 flex flex-col gap-4 min-h-0">', '<div className={`kanta-main-column ${mainTab === "mixer" ? "lg:col-span-1" : "lg:col-span-3"} flex flex-col gap-4 min-h-0`}>'),
    ('<div className="flex items-center gap-3">', '<div className={`flex items-center gap-3 ${mainTab === "mixer" ? "hidden" : ""}`}>'),
    ('<PlayerControls />', '<div className={mainTab === "mixer" ? "hidden" : ""}><PlayerControls /></div>'),
    ('<div className="flex shrink-0" role="tablist">', '<div className={`flex shrink-0 ${mainTab === "mixer" ? "hidden" : ""}`} role="tablist">'),
    ('<ControlRoom />', '<PerformanceConsole libraryRef={libraryBrowserRef} onPlay={handleLocalPlay} onAddToQueue={handleLocalAddToQueue} onPlayNext={handleLocalPlayNext} />'),
    ('<div className="kanta-side-column lg:col-span-2 flex flex-col gap-4 min-h-0">', '<div className={`kanta-side-column lg:col-span-2 flex flex-col gap-4 min-h-0 ${mainTab === "mixer" ? "hidden" : ""}`}>'),
]
for old, new in replacements:
    if old not in source:
        raise SystemExit(f"Expected App.tsx anchor missing: {old}")
    source = source.replace(old, new, 1)
app.write_text(source)
styles = """
/* Single-screen Performance Video console, based on the supplied 2-deck reference. */
.kps-performance-console{height:100%;min-height:0;display:grid;grid-template-rows:34px 86px minmax(390px,1fr) minmax(220px,34%);gap:7px;overflow:hidden;color:#e8e9ec}
.kps-modebar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 10px;background:#24262a;border:1px solid #383b42;border-radius:4px;min-width:0}
.kps-mode-tabs,.kps-mode-meta{display:flex;align-items:center;gap:5px;min-width:0;height:100%;font-size:9px;font-weight:800;letter-spacing:.04em;color:#9da1aa}
.kps-mode-tabs span{display:flex;align-items:center;gap:5px;padding:7px 9px;border-radius:2px;white-space:nowrap;background:#303238}
.kps-mode-tabs span.active{color:#fff;background:#111317}.kps-mode-tabs span.video-active{color:#fff;background:#6546c8}
.kps-mode-meta{gap:9px;font-size:8px}.kps-ready-dot{width:7px;height:7px;border-radius:50%;background:#20b56b;box-shadow:0 0 7px #20b56b88}.kps-divider{height:15px;width:1px;background:#4a4d54}
.kps-wave-area{display:flex;flex-direction:column;justify-content:space-around;gap:5px;padding:6px 9px;background:#101114;border:1px solid #292c32;border-radius:4px;overflow:hidden}
.kps-wave-row{height:31px;display:flex;align-items:center;gap:8px;min-width:0}.kps-wave-label{width:17px;font-size:10px;font-weight:900}.kps-wave-label.blue{color:#4ba9ef}.kps-wave-label.cyan{color:#30c7df}
.kps-waveform{height:100%;flex:1;display:flex;align-items:center;gap:1px;position:relative;overflow:hidden;background:repeating-linear-gradient(90deg,transparent 0,transparent 47px,#ffffff12 48px,#ffffff12 49px)}
.kps-waveform i{display:block;flex:1;min-width:1px;border-radius:1px;opacity:.82}.kps-waveform.blue i{background:linear-gradient(180deg,#b6d9ff,#287bc8 52%,#9acbff)}.kps-waveform.cyan i{background:linear-gradient(180deg,#c0f6ff,#169bbd 52%,#9cecff)}
.kps-playhead{position:absolute;left:48%;top:0;bottom:0;width:1px;background:#f04c54;box-shadow:0 0 5px #f04c54}
.kps-decks-area{min-height:0;overflow:hidden;border:1px solid #343840;border-radius:4px;background:#191b1f;padding:5px}.kps-decks-area>div{height:100%!important;overflow-y:auto!important;gap:7px!important}.kps-decks-area .kanta-deck{border-radius:4px!important;box-shadow:none!important}.kps-decks-area .kanta-deck header{padding:5px 9px!important}.kps-decks-area .kanta-deck .aspect-video{max-height:150px}.kps-decks-area .kanta-deck>div:last-child{padding:7px!important;gap:5px!important}.kps-decks-area section{padding:8px!important}
.kps-media-console{min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#202226;border:1px solid #3a3d44;border-radius:4px}
.kps-media-tools{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-bottom:1px solid #3a3d44}.kps-tool-title,.kps-library-heading>div{display:flex;align-items:center;gap:7px;font-size:9px;font-weight:900;letter-spacing:.08em;color:#e5e7eb}.kps-tool-chips{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.kps-tool-chips span{display:flex;align-items:center;gap:5px;padding:5px 7px;background:#30343b;border:1px solid #454a53;border-radius:3px;color:#b9bec7;font-size:8px;font-weight:800}
.kps-library-heading{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:#191b1f;border-bottom:1px solid #353941}.kps-library-heading>span{font-size:8px;color:#858b96;letter-spacing:.08em}.kps-library-browser{min-height:0;flex:1;overflow:auto;padding:6px}.kps-library-browser>div{height:100%;min-height:170px}
.kanta-shell-content{padding:7px!important}.kanta-workspace{gap:0!important}.kanta-main-column{gap:0!important}.kps-decks-area .kanta-deck .text-lg{font-size:13px}
@media(max-width:1100px){.kps-performance-console{grid-template-rows:34px 72px minmax(360px,1fr) minmax(200px,32%)}.kps-mode-meta{display:none}.kps-media-tools{align-items:flex-start;flex-direction:column}.kps-decks-area .grid{grid-template-columns:1fr!important}}
@media(max-height:850px){.kps-performance-console{grid-template-rows:30px 65px minmax(330px,1fr) minmax(170px,30%)}.kps-decks-area .kanta-deck .aspect-video{max-height:105px}}
"""
current_css = css.read_text()
if ".kps-performance-console" not in current_css:
    css.write_text(current_css + "\n" + styles)
