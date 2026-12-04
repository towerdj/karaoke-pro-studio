import { useMemo, useState, type DragEvent } from "react";
import { SETTINGS_KEYS, useSettingsStore } from "../../stores";

type BrandingProfile = { id:string; venueName:string; eventName:string; logoDataUrl:string; eventLogoDataUrl?:string; visible?:boolean };
type Pos={x:number;y:number};
const readPos=(key:string, fallback:Pos):Pos=>{try{return JSON.parse(localStorage.getItem(key)||"null")??fallback}catch{return fallback}};
export function VenueBrandingOverlay() {
 const rawProfiles=useSettingsStore(s=>s.getSetting(SETTINGS_KEYS.BRANDING_PROFILES));
 const activeId=useSettingsStore(s=>s.getSetting(SETTINGS_KEYS.ACTIVE_BRANDING_PROFILE));
 const profile=useMemo<BrandingProfile|null>(()=>{try{const p=JSON.parse(rawProfiles||"[]") as BrandingProfile[];return Array.isArray(p)?p.find(x=>x.id===activeId)||p[0]||null:null}catch{return null}},[rawProfiles,activeId]);
 const [venuePos,setVenuePos]=useState<Pos>(()=>readPos("kanta.branding.venue",{x:24,y:24}));
 const [eventPos,setEventPos]=useState<Pos>(()=>readPos("kanta.branding.event",{x:150,y:24}));
 if(!profile||profile.visible===false||(!profile.logoDataUrl&&!profile.eventLogoDataUrl&&!profile.venueName&&!profile.eventName))return null;
 const move=(kind:"venue"|"event",e:DragEvent<HTMLDivElement>)=>{
  const bounds=e.currentTarget.parentElement?.getBoundingClientRect();if(!bounds)return;
  const pos={x:Math.max(0,Math.min(bounds.width-60,e.clientX-bounds.left-30)),y:Math.max(0,Math.min(bounds.height-60,e.clientY-bounds.top-30))};
  if(kind==="venue"){setVenuePos(pos);localStorage.setItem("kanta.branding.venue",JSON.stringify(pos))}
  else{setEventPos(pos);localStorage.setItem("kanta.branding.event",JSON.stringify(pos))}
 };
 const item=(kind:"venue"|"event",src:string|undefined,label:string,pos:Pos)=><div draggable onDragEnd={e=>move(kind,e)} title={`Trascina per spostare ${label}`} className="absolute pointer-events-auto cursor-move select-none rounded-lg border border-white/15 bg-black/60 p-2 shadow-xl backdrop-blur-sm" style={{left:pos.x,top:pos.y}}><div className="flex items-center gap-2">{src&&<img src={src} alt={label} className="h-14 w-14 object-contain"/>}<span className="max-w-40 text-xs font-semibold text-white">{label}</span></div></div>;
 return <div className="absolute inset-0 z-[15] pointer-events-none" aria-label="Loghi sovrapponibili e trascinabili">
  {(profile.logoDataUrl||profile.venueName)&&item("venue",profile.logoDataUrl,profile.venueName||"Logo locale",venuePos)}
  {(profile.eventLogoDataUrl||profile.eventName)&&item("event",profile.eventLogoDataUrl,profile.eventName||"Logo evento",eventPos)}
 </div>;
}