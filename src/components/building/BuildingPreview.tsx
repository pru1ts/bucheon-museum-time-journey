import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { RotateCcw, RotateCw, ZoomIn, ZoomOut, Image, Box, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';
import { buildingPreview } from '@/data/museum';
const Scene=lazy(()=>import('./BuildingScene'));
class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
 override state={failed:false}; static getDerivedStateFromError(){return {failed:true};}
 override render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export function BuildingPreview(){
 const {tt,t}=useLang();const [palette,setPalette]=useState<{surface:string;edge:string;background:string}>();const [original,setOriginal]=useState(false);const [ready,setReady]=useState(false);const [action,setAction]=useState({id:0,kind:'reset'});
 useEffect(()=>{const css=getComputedStyle(document.documentElement);const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;const ctx=canvas.getContext('2d');if(!ctx)return;const resolve=(token:string)=>{ctx.fillStyle=css.getPropertyValue(token).trim();ctx.fillRect(0,0,1,1);const [r,g,b]=ctx.getImageData(0,0,1,1).data;return `rgb(${r},${g},${b})`;};setPalette({surface:resolve('--model-surface'),edge:resolve('--model-edge'),background:resolve('--model-background')});},[]);
 const fallback=<img src={buildingPreview.image} alt={t(buildingPreview.alt)} className="building-reference"/>;
 const command=(kind:string)=>setAction(a=>({id:a.id+1,kind}));
 const tools=[{kind:'left',Icon:RotateCcw,label:tt('왼쪽 회전','Rotate left')},{kind:'right',Icon:RotateCw,label:tt('오른쪽 회전','Rotate right')},{kind:'in',Icon:ZoomIn,label:tt('확대','Zoom in')},{kind:'out',Icon:ZoomOut,label:tt('축소','Zoom out')},{kind:'reset',Icon:Undo2,label:tt('시점 초기화','Reset view')}];
 return <div className="building-preview mt-5" data-scene-ready={ready&&!original?'true':undefined}>
  <div className="building-viewport" aria-label={tt('박물관 건물 입체 미리보기','3D museum building preview')}>
   {original?fallback:palette?<SceneBoundary fallback={fallback}><Suspense fallback={fallback}><Scene palette={palette} action={action} onReady={()=>setReady(true)}/></Suspense></SceneBoundary>:fallback}
   <span className="building-label">{original?tt('원본 도면','Original drawing'):tt('3D 개략 모형','3D schematic')}</span>
  </div>
  <div className="building-tools" role="group" aria-label={tt('건물 보기 조작','Building view controls')}>
   {tools.map(({kind,Icon,label})=><Button key={kind} variant="ghost" size="icon" disabled={original} onClick={()=>command(kind)} aria-label={label} title={label}><Icon/></Button>)}
   <Button variant="outline" size="icon" onClick={()=>setOriginal(v=>!v)} aria-pressed={original} aria-label={original?tt('입체 모형 보기','Show 3D model'):tt('원본 도면 보기','Show original drawing')} title={original?tt('입체 모형 보기','Show 3D model'):tt('원본 도면 보기','Show original drawing')}>{original?<Box/>:<Image/>}</Button>
  </div><p className="building-note">{t(buildingPreview.note)}</p>
 </div>;
}