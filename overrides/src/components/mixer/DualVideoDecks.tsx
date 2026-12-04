import { useCallback, useEffect, useState } from "react";
import { ArrowDownToLine, Loader2, Pause, Play, Search, Volume2, VolumeX, Youtube, ListMusic, Plus, Bookmark, RotateCcw, Radio, Disc3 } from "lucide-react";
import { YouTubePlayer } from "../player/YouTubePlayer";
import { youtubeService } from "../../services";
import type { SearchResult } from "../../types";
import { usePlayerStore } from "../../stores";

type DeckId = "A" | "B";
type Playlist = { id: string; name: string; tracks: SearchResult[] };
interface VideoDeckState {
 video: SearchResult | null; isPlaying: boolean; isReady: boolean; volume: number;
 isMuted: boolean; currentTime: number; duration: number; seekTime: number | null;
 searchTerm: string; results: SearchResult[]; isSearching: boolean; error: string | null; cues: number[];
}
const createDeck = (): VideoDeckState => ({video:null,isPlaying:false,isReady:false,volume:0.85,isMuted:false,currentTime:0,duration:0,seekTime:null,searchTerm:"",results:[],isSearching:false,error:null,cues:[0,0,0,0]});
const fmt=(s:number)=>!Number.isFinite(s)||s<0?"00:00":`${String(Math.floor(s/60)).padStart(2,"0")}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function extractYouTubeId(value:string):string|null {
 const v=value.trim(); if(/^[\w-]{11}$/.test(v))return v;
 return v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/i)?.[1]??null;
}
function VideoDeck({id,deck,onChange,hasPlaylist,onSaveTrack,effectiveVolume}:{id:DeckId;deck:VideoDeckState;onChange:(u:(p:VideoDeckState)=>VideoDeckState)=>void;hasPlaylist:boolean;onSaveTrack:(v:SearchResult)=>void;effectiveVolume:number}) {
 const search=useCallback(async()=>{
  const q=deck.searchTerm.trim(); if(!q)return;
  const direct=extractYouTubeId(q);
  if(direct){onChange(p=>({...p,video:{id:direct,title:"Video YouTube",channel:"YouTube"},isPlaying:false,isReady:false,currentTime:0,duration:0,seekTime:null,error:null,results:[]}));return;}
  onChange(p=>({...p,isSearching:true,error:null,results:[]}));
  try {const method=await youtubeService.getSearchMethod();if(method==="none")throw new Error("Ricerca YouTube non configurata. Configura la chiave API o yt-dlp nelle Impostazioni.");
   const results=method==="api"?await youtubeService.apiSearch(q,12):await youtubeService.search(q,12);
   onChange(p=>({...p,results,error:results.length?null:"Nessun risultato trovato."}));
  } catch(e){onChange(p=>({...p,error:e instanceof Error?e.message:"Errore durante la ricerca YouTube."}));}
  finally{onChange(p=>({...p,isSearching:false}));}
 },[deck.searchTerm,onChange]);
 const select=(v:SearchResult)=>onChange(p=>({...p,video:v,isPlaying:false,isReady:false,currentTime:0,duration:v.duration??0,seekTime:null,error:null,results:[]}));
 const cue=(i:number)=>onChange(p=>({...p,seekTime:p.cues[i],currentTime:p.cues[i],isPlaying:true}));
 return <section className="kanta-deck min-w-0 overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
  <header className="flex items-center justify-between border-b border-slate-700 px-3 py-2">
   <div><div className="text-[9px] font-bold tracking-[.22em] text-slate-500">PLAYER INDIPENDENTE</div><h3 className={`text-lg font-black ${id==="A"?"text-red-300":"text-cyan-300"}`}>DECK {id}</h3></div>
   <span className={`rounded px-2 py-1 text-[9px] font-bold ${deck.isPlaying?"bg-emerald-500/15 text-emerald-300":"bg-slate-800 text-slate-400"}`}>{deck.isPlaying?"PLAYING":deck.video?"READY":"EMPTY"}</span>
  </header>
  <div className="relative aspect-video bg-black">
   {deck.video?<YouTubePlayer key={`${id}-${deck.video.id}`} videoId={deck.video.id} isPlaying={deck.isPlaying} volume={effectiveVolume} isMuted={deck.isMuted} seekTime={deck.seekTime} onReady={()=>onChange(p=>({...p,isReady:true,error:null}))} onTimeUpdate={(currentTime,duration)=>onChange(p=>({...p,currentTime,duration}))} onDurationChange={duration=>onChange(p=>({...p,duration}))} onEnded={()=>onChange(p=>({...p,isPlaying:false}))} onError={(_c,m)=>onChange(p=>({...p,isPlaying:false,error:m}))} onClearSeek={()=>onChange(p=>({...p,seekTime:null}))} className="absolute inset-0"/>:
    <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-600"><Youtube size={36}/><span className="text-xs">Carica un video YouTube</span></div>}
  </div>
  <div className="space-y-2 p-3">
   <div className="min-h-9"><div className="line-clamp-2 text-xs font-semibold text-white">{deck.video?.title??"Nessun video selezionato"}</div><div className="text-[10px] text-slate-500">{deck.video?.channel??"Cerca un brano o incolla un link"}</div></div>
   <form className="flex gap-1.5" onSubmit={e=>{e.preventDefault();void search();}}>
    <input value={deck.searchTerm} onChange={e=>onChange(p=>({...p,searchTerm:e.target.value}))} placeholder="Cerca su YouTube / incolla URL" className="min-w-0 flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-white" aria-label={`Ricerca Deck ${id}`}/>
    <button type="submit" disabled={deck.isSearching||!deck.searchTerm.trim()} className="rounded bg-red-700 px-3 text-white disabled:opacity-40" aria-label={`Cerca Deck ${id}`}>{deck.isSearching?<Loader2 size={15} className="animate-spin"/>:<Search size={15}/>}</button>
   </form>
   {deck.error&&<p className="rounded bg-red-950/50 p-2 text-[10px] text-red-300">{deck.error}</p>}
   {deck.results.length>0&&<div className="max-h-36 space-y-1 overflow-y-auto rounded border border-slate-800 bg-slate-950 p-1">{deck.results.map(v=><button key={v.id} onClick={()=>select(v)} className="flex w-full items-center gap-2 rounded p-1.5 text-left hover:bg-slate-800">{v.thumbnail?<img src={v.thumbnail} alt="" className="h-9 w-16 rounded object-cover"/>:<Youtube size={18}/>}<span className="min-w-0 flex-1"><span className="block line-clamp-1 text-[10px] text-white">{v.title}</span><span className="block text-[9px] text-slate-500">{v.channel}</span></span><ArrowDownToLine size={13}/></button>)}</div>}
   <div className="flex items-center gap-1.5">
    <button onClick={()=>onChange(p=>({...p,seekTime:0,currentTime:0,isPlaying:false}))} disabled={!deck.video} className="rounded border border-slate-700 px-2 py-2 text-[9px] font-bold text-slate-300 disabled:opacity-30">CUE</button>
    <button onClick={()=>onChange(p=>({...p,isPlaying:!p.isPlaying}))} disabled={!deck.video} className={`flex h-9 w-10 items-center justify-center rounded text-white disabled:opacity-30 ${id==="A"?"bg-red-700":"bg-cyan-700"}`} aria-label={deck.isPlaying?"Pausa":"Riproduci"}>{deck.isPlaying?<Pause size={17}/>:<Play size={17}/>}</button>
    <div className="min-w-0 flex-1"><div className="mb-1 flex justify-between text-[9px] text-slate-500"><span>{fmt(deck.currentTime)}</span><span>{fmt(deck.duration)}</span></div><input type="range" min="0" max={Math.max(deck.duration,0)} step=".1" value={Math.min(deck.currentTime,deck.duration||0)} disabled={!deck.video||!deck.isReady||!deck.duration} onChange={e=>onChange(p=>({...p,seekTime:Number(e.target.value),currentTime:Number(e.target.value)}))} className="w-full accent-red-400"/></div>
    <button onClick={()=>onChange(p=>({...p,isMuted:!p.isMuted}))} disabled={!deck.video} className="rounded bg-slate-800 p-2 text-slate-300 disabled:opacity-30">{deck.isMuted?<VolumeX size={15}/>:<Volume2 size={15}/>}</button>
   </div>
   <div className="flex items-center gap-2"><span className="w-12 text-[9px] text-slate-500">VOLUME</span><input type="range" min="0" max="1" step=".01" value={deck.volume} onChange={e=>onChange(p=>({...p,volume:Number(e.target.value)}))} className="flex-1 accent-red-400"/><span className="w-8 text-right text-[9px] tabular-nums text-slate-400">{Math.round(deck.volume*100)}%</span><button onClick={()=>deck.video&&onSaveTrack(deck.video)} disabled={!deck.video||!hasPlaylist} title="Salva nella playlist selezionata" className="rounded border border-slate-700 p-1.5 text-slate-300 disabled:opacity-30"><Bookmark size={13}/></button></div>
   <div className="grid grid-cols-4 gap-1">{deck.cues.map((t,i)=><button key={i} onClick={()=>cue(i)} onContextMenu={e=>{e.preventDefault();onChange(p=>({...p,cues:p.cues.map((v,j)=>j===i?p.currentTime:v)}));}} disabled={!deck.video} className="rounded border border-slate-700 bg-slate-950 py-1 text-[9px] text-slate-400 hover:border-red-500 disabled:opacity-30" title="Click: vai al cue · click destro: salva posizione">HOT CUE {i+1}<span className="block">{fmt(t)}</span></button>)}</div>
  </div>
 </section>;
}
export function DualVideoDecks() {
 const [deckA,setDeckA]=useState<VideoDeckState>(createDeck),[deckB,setDeckB]=useState<VideoDeckState>(createDeck);
 const setMainVideo=usePlayerStore(state=>state.setCurrentVideo);
 const setMainPlaying=usePlayerStore(state=>state.setIsPlaying);
 const [crossfade,setCrossfade]=useState(50),[activeOutput,setActiveOutput]=useState<DeckId>("A");
 const [playlists,setPlaylists]=useState<Playlist[]>(()=>{try{return JSON.parse(localStorage.getItem("kanta.customPlaylists")||"[]") as Playlist[]}catch{return[]}});
 const [activePlaylist,setActivePlaylist]=useState("");
 const [newName,setNewName]=useState("");
 useEffect(()=>{localStorage.setItem("kanta.customPlaylists",JSON.stringify(playlists));},[playlists]);
 const selected=playlists.find(p=>p.id===activePlaylist)??playlists[0];
 const addTrack=(v:SearchResult)=>{if(!selected)return;setPlaylists(ps=>ps.map(p=>p.id===selected.id?{...p,tracks:p.tracks.some(t=>t.id===v.id)?p.tracks:[...p.tracks,v]}:p));};
 const loadTrack=(v:SearchResult,id:DeckId)=>{const set=id==="A"?setDeckA:setDeckB;set(p=>({...p,video:v,isPlaying:false,isReady:false,currentTime:0,duration:v.duration??0,seekTime:null,error:null,results:[]}));};
 const sendToMain=(id:DeckId)=>{const v=id==="A"?deckA.video:deckB.video;if(!v)return;setMainVideo({id:v.id,title:v.title,artist:v.channel,duration:v.duration,thumbnailUrl:v.thumbnail,source:"youtube",youtubeId:v.id});setMainPlaying(true);setActiveOutput(id);};
 const volumeA=deckA.volume*(1-crossfade/100),volumeB=deckB.volume*(crossfade/100);
 return <div className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto text-slate-100">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-[9px] font-bold tracking-[.28em] text-red-300">KANTA PRO STUDIO / PERFORMANCE</div><h2 className="text-xl font-black tracking-tight text-white">DUAL DECK WORKSPACE</h2></div><div className="flex items-center gap-2 rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-[10px] text-slate-400"><span className="h-2 w-2 rounded-full bg-emerald-400"/> YOUTUBE ENGINE READY</div></div>
  <div className="grid min-h-0 grid-cols-1 items-start gap-2 2xl:grid-cols-[minmax(0,1fr)_190px_minmax(0,1fr)]">
   <VideoDeck id="A" deck={deckA} onChange={setDeckA} hasPlaylist={!!playlists.length} onSaveTrack={addTrack} effectiveVolume={volumeA}/>
   <section className="flex flex-col gap-3 rounded-lg border border-slate-700 bg-[#17191d] p-3">
    <div className="text-center"><Disc3 className="mx-auto text-red-300" size={24}/><div className="mt-1 text-[10px] font-black tracking-[.2em] text-white">CENTRAL MIXER</div><div className="text-[9px] text-slate-500">2 CHANNELS</div></div>
    <div className="rounded border border-slate-800 bg-slate-950 p-2"><div className="mb-2 flex justify-between text-[9px] font-bold"><span className="text-red-300">A · {Math.round(volumeA*100)}%</span><span className="text-cyan-300">B · {Math.round(volumeB*100)}%</span></div><input aria-label="Crossfader A B" type="range" min="0" max="100" value={crossfade} onChange={e=>setCrossfade(Number(e.target.value))} className="w-full accent-red-400"/><div className="mt-1 flex justify-between text-[8px] text-slate-500"><span>DECK A</span><span>CENTER</span><span>DECK B</span></div></div>
    <div className="grid grid-cols-2 gap-2"><div className="rounded bg-slate-950 p-2 text-center"><div className="text-[9px] text-red-300">CHANNEL A</div><div className="mt-1 text-lg font-black">{Math.round(volumeA*100)}<small className="text-[9px]">%</small></div></div><div className="rounded bg-slate-950 p-2 text-center"><div className="text-[9px] text-cyan-300">CHANNEL B</div><div className="mt-1 text-lg font-black">{Math.round(volumeB*100)}<small className="text-[9px]">%</small></div></div></div>
    <div className="space-y-1"><div className="text-[9px] font-bold tracking-wider text-slate-400">MASTER OUTPUT</div><button onClick={()=>sendToMain("A")} disabled={!deckA.video} className={`w-full rounded px-2 py-2 text-xs disabled:opacity-30 ${activeOutput==="A"?"bg-red-700 text-white":"bg-slate-800 text-slate-400"}`}>SEND DECK A TO MAIN</button><button onClick={()=>sendToMain("B")} disabled={!deckB.video} className={`w-full rounded px-2 py-2 text-xs disabled:opacity-30 ${activeOutput==="B"?"bg-cyan-700 text-white":"bg-slate-800 text-slate-400"}`}>SEND DECK B TO MAIN</button><div className="text-center text-[9px] text-slate-500">Selezione sorgente per player principale</div></div>
    <button onClick={()=>{setDeckA(p=>({...p,isPlaying:false,seekTime:0,currentTime:0}));setDeckB(p=>({...p,isPlaying:false,seekTime:0,currentTime:0}));setCrossfade(50);}} className="flex items-center justify-center gap-1 rounded border border-slate-700 py-2 text-[10px] text-slate-400 hover:bg-slate-800"><RotateCcw size={12}/> RESET MIXER</button>
    <div className="rounded border border-slate-800 bg-slate-950 p-2 text-center"><Radio size={16} className="mx-auto mb-1 text-emerald-400"/><div className="text-[9px] font-bold text-slate-300">MAIN VIDEO OUT</div><div className="text-[9px] text-slate-500">Usa il player principale e l'uscita display esterna già presenti nell'app</div></div>
   </section>
   <VideoDeck id="B" deck={deckB} onChange={setDeckB} hasPlaylist={!!playlists.length} onSaveTrack={addTrack} effectiveVolume={volumeB}/>
  </div>
  <section className="rounded-lg border border-slate-700 bg-slate-900 p-3">
   <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><ListMusic size={16} className="text-red-300"/><div><div className="text-xs font-bold text-white">PLAYLIST PERSONALIZZATE</div><div className="text-[9px] text-slate-500">Salvate localmente su questo computer</div></div></div><form className="flex gap-1.5" onSubmit={e=>{e.preventDefault();const n=newName.trim();if(!n)return;const id=crypto.randomUUID();setPlaylists(ps=>[...ps,{id,name:n,tracks:[]}]);setActivePlaylist(id);setNewName("");}}><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Nuova playlist..." className="w-36 rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-[10px] text-white"/><button className="rounded bg-red-700 px-2 text-white" title="Crea playlist"><Plus size={14}/></button></form></div>
   <div className="flex flex-wrap gap-1.5">{playlists.map(pl=><button key={pl.id} onClick={()=>setActivePlaylist(pl.id)} className={`rounded border px-2 py-1 text-[10px] ${selected?.id===pl.id?"border-red-500 bg-red-950/40 text-white":"border-slate-700 text-slate-400"}`}>{pl.name} <span className="text-slate-500">({pl.tracks.length})</span></button>)}{selected&&<button onClick={()=>setPlaylists(ps=>ps.filter(p=>p.id!==selected.id))} className="rounded border border-slate-700 px-2 py-1 text-[10px] text-slate-500">Elimina playlist</button>}</div>
   {selected?<div className="mt-2 max-h-32 space-y-1 overflow-y-auto">{selected.tracks.map((t,i)=><div key={`${t.id}-${i}`} className="flex items-center gap-2 rounded bg-slate-950 px-2 py-1.5"><span className="w-5 text-[9px] text-slate-600">{i+1}</span><span className="min-w-0 flex-1 truncate text-[10px] text-slate-200">{t.title}</span><span className="max-w-28 truncate text-[9px] text-slate-500">{t.channel}</span><button onClick={()=>loadTrack(t,"A")} className="rounded bg-red-900/70 px-2 py-1 text-[9px] text-white">LOAD A</button><button onClick={()=>loadTrack(t,"B")} className="rounded bg-cyan-900/70 px-2 py-1 text-[9px] text-white">LOAD B</button><button onClick={()=>setPlaylists(ps=>ps.map(p=>p.id===selected.id?{...p,tracks:p.tracks.filter(x=>x.id!==t.id)}:p))} className="px-1 text-slate-500">×</button></div>)}</div>:<div className="mt-2 text-[10px] text-slate-500">Crea una playlist per salvare i brani selezionati dai deck.</div>}
  </section>
 </div>;
}