import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { ZoomIn, ZoomOut, Undo2, List, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';
import { buildingPreview, buildings, facilityDirectory, facilitySource } from '@/data/museum';
const Scene=lazy(()=>import('./BuildingScene'));
class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
 override state={failed:false}; static getDerivedStateFromError(){return {failed:true};}
 override render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export function BuildingPreview(){
 const {tt,t}=useLang();const [palette,setPalette]=useState<{surface:string;edge:string;background:string}>();const [ready,setReady]=useState(false);const [action,setAction]=useState({id:0,kind:'reset'});
 const [facilitiesOpen,setFacilitiesOpen]=useState(false);
 useEffect(()=>{const css=getComputedStyle(document.documentElement);const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;const ctx=canvas.getContext('2d');if(!ctx)return;const resolve=(token:string)=>{ctx.fillStyle=css.getPropertyValue(token).trim();ctx.fillRect(0,0,1,1);const [r,g,b]=ctx.getImageData(0,0,1,1).data;return `rgb(${r},${g},${b})`;};setPalette({surface:resolve('--model-surface'),edge:resolve('--model-edge'),background:resolve('--model-background')});},[]);
 const fallback=<img src={buildingPreview.image} alt={t(buildingPreview.alt)} className="building-reference"/>;
 const command=(kind:string)=>setAction(a=>({id:a.id+1,kind}));
 const tools=[{kind:'in',Icon:ZoomIn,label:tt('확대','Zoom in')},{kind:'out',Icon:ZoomOut,label:tt('축소','Zoom out')},{kind:'reset',Icon:Undo2,label:tt('시점 초기화','Reset view')}];
 return <div className="building-preview mt-5" data-scene-ready={ready?'true':undefined}>
  <div className="building-viewport" aria-label={tt('박물관 건물 입체 미리보기','3D museum building preview')}>
   {palette?<SceneBoundary fallback={fallback}><Suspense fallback={fallback}><Scene palette={palette} action={action} onReady={()=>setReady(true)}/></Suspense></SceneBoundary>:fallback}
  </div>
  <div className="building-tools" role="group" aria-label={tt('건물 보기 조작','Building view controls')}>
   <Button variant={facilitiesOpen?'secondary':'ghost'} className="facility-toggle" onClick={()=>setFacilitiesOpen(v=>!v)} aria-expanded={facilitiesOpen} aria-controls="building-facilities"><List/>{tt('시설 안내','Facilities')}{facilitiesOpen?<ChevronUp/>:<ChevronDown/>}</Button>
   {tools.map(({kind,Icon,label})=><Button key={kind} variant="ghost" size="icon" onClick={()=>command(kind)} aria-label={label} title={label}><Icon/></Button>)}
  </div>
  {facilitiesOpen&&<div id="building-facilities" className="facility-disclosure"><section className="facility-directory" aria-label={tt('관별 시설 번호 안내','Numbered facilities by building')}>
   {facilityDirectory.map(({building,floors})=><div key={building} className="facility-building"><h3>{t(buildings[building])}</h3>{floors.map(({floor,rooms})=><div className="facility-floor" key={floor}><h4>{tt(`${floor}층`,`${floor}F`)}</h4><ol>{rooms.map(room=><li key={room.number}><span className={`facility-number ${building==='onggi'?'facility-blue':'facility-warm'}`}>{room.number}</span><span>{t(room.name)}</span></li>)}</ol></div>)}</div>)}
  </section>
  <a className="facility-source" href={facilitySource} target="_blank" rel="noreferrer">{tt('박물관 공식 시설 안내','Official museum facility guide')} ↗</a>
  </div>}
 </div>;
}