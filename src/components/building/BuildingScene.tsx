import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Edges, OrbitControls } from '@react-three/drei';
import { buildingMarkers } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { Shape, ExtrudeGeometry, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsType } from 'three-stdlib';

type Palette = { surface: string; edge: string; background: string };
type Point = [number, number];
// Approximate traced massing from the supplied axonometric drawing, not measured architecture.
function outline(points: Point[]) {
 const shape = new Shape(); points.forEach(([x,z],i)=>i===0?shape.moveTo(x,z):shape.lineTo(x,z)); shape.closePath(); return shape;
}
function slab(): Shape {
 const s=new Shape(); s.moveTo(-5,-1.7); s.bezierCurveTo(-7,-1.6,-7,1.6,-5,2.2); s.lineTo(-1,2.5); s.lineTo(0,3.4); s.bezierCurveTo(3.6,3.8,5.5,2.1,5.7,1.1); s.lineTo(6.7,.9); s.bezierCurveTo(8.4,.2,8.2,-2.7,6.2,-3.4); s.lineTo(4.6,-3.9); s.lineTo(3.7,-2.1); s.lineTo(1.5,-1.8); s.lineTo(.6,-2.6); s.lineTo(-2,-2.7); s.closePath(); return s;
}
function curvedWall() {
 const s=new Shape(); s.moveTo(-1.4,2.9); s.bezierCurveTo(1.5,4.1,4.9,2.5,5.2,1.1); s.lineTo(4.98,1.04); s.bezierCurveTo(4.65,2.35,1.55,3.84,-1.35,2.69); s.closePath(); return s;
}
function Volume({shape,height,y,palette}:{shape:Shape;height:number;y:number;palette:Palette}) {
 const geometry=useMemo(()=>new ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:36}),[shape,height]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} rotation={[-Math.PI/2,0,0]} position={[0,y,0]}><meshBasicMaterial transparent opacity={0} depthWrite={false}/><Edges threshold={1} color={palette.edge}/></mesh>;
}
function Model({palette}:{palette:Palette}) {
 const shapes=useMemo(()=>({base:slab(),wall:curvedWall(),ramp:outline([[-5.1,5.3],[-3.8,5.3],[-.8,2.9],[-1.8,2.6]]),left:outline([[-5.6,-1.3],[-3,-1.3],[-3,.1],[-5.6,.1]]),middle:outline([[-2.7,-1.9],[-1.2,-1.9],[-1.2,-.3],[-2.7,-.3]]),roof:outline([[-.6,-2.3],[1.7,-2.3],[1.7,-.8],[-.6,-.8]]),right:outline([[3.8,-3.2],[5.3,-3.2],[5.3,-1.8],[3.8,-1.8]])}),[]);
 return <group position={[-.6,0,0]}>
  <Volume shape={shapes.base} height={.16} y={0} palette={palette}/>
  <Volume shape={shapes.base} height={.12} y={1.65} palette={palette}/>
  <Volume shape={shapes.wall} height={1.5} y={.17} palette={palette}/>
  <Volume shape={shapes.ramp} height={.17} y={.5} palette={palette}/>
  <Volume shape={shapes.left} height={.28} y={1.77} palette={palette}/>
  <Volume shape={shapes.middle} height={.38} y={1.77} palette={palette}/>
  <Volume shape={shapes.roof} height={.48} y={1.77} palette={palette}/>
  <Volume shape={shapes.right} height={.4} y={1.77} palette={palette}/>
  {Array.from({length:24},(_,i)=><mesh key={i} position={[-4.6+i*.055,.87,1.88]}><boxGeometry args={[.025,1.55,.04]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/><Edges color={palette.edge}/></mesh>)}
  {[-5.4,-2.7,-.5,1.9,4.3,6.6].map(x=><mesh key={x} position={[x,.86,-.6]}><boxGeometry args={[.1,1.6,.1]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/><Edges color={palette.edge}/></mesh>)}
  <mesh position={[-3.5,.85,.7]}><boxGeometry args={[3,1.5,.13]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/><Edges color={palette.edge}/></mesh>
  <mesh position={[3.2,.85,-1.7]}><boxGeometry args={[3.2,1.5,.13]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/><Edges color={palette.edge}/></mesh>
 </group>;
}
function Markers(){
 const {t,lang}=useLang();const {gl,camera,size}=useThree();const nodes=useRef<HTMLSpanElement[]>([]);const point=useMemo(()=>new Vector3(),[]);
 useEffect(()=>{const parent=gl.domElement.parentElement;if(!parent)return;const layer=document.createElement('div');layer.className='building-marker-layer';parent.appendChild(layer);nodes.current=buildingMarkers.map(m=>{const node=document.createElement('span');node.className=`building-marker marker-${m.kind}`;node.textContent=t(m.label);if(m.kind==='toilet'||m.kind==='lift'){const human='<circle cx="5" cy="3" r="2"/><path d="M2 6h6v6H7v7H5v-7H4v7H2z"/>';node.innerHTML=m.kind==='toilet'?`<svg viewBox="0 0 30 20" fill="currentColor">${human}<g transform="translate(10)">${human}</g><g transform="translate(20)"><circle cx="5" cy="3" r="2"/><path d="M4 6h2v5h4v2H4z"/><path d="M3 10a4 4 0 1 0 6 5" fill="none" stroke="currentColor" stroke-width="1.5"/></g></svg>`:`<svg viewBox="0 0 30 25" fill="currentColor"><path d="M10 0l-3 4h2v3h2V4h2zM20 7l-3-4h2V0h2v3h2z"/><g transform="translate(0 6)">${human}<g transform="translate(10)">${human}</g><g transform="translate(20)">${human}</g></g></svg>`;node.title=t(m.label);}layer.appendChild(node);return node;});return ()=>{layer.remove();nodes.current=[];};},[gl,lang]);
 useFrame(()=>{buildingMarkers.forEach((m,i)=>{const node=nodes.current[i];if(!node)return;point.set(m.position[0]-.6,m.position[1],m.position[2]).project(camera);node.style.transform=`translate(-50%,-50%) translate(${(point.x*.5+.5)*size.width}px,${(-point.y*.5+.5)*size.height}px)`;node.style.visibility=point.z<1?'visible':'hidden';});});
 return null;
}
function Rig({action,onReady}:{action:{id:number;kind:string};onReady:()=>void}) {
 const controls=useRef<OrbitControlsType>(null); const ready=useRef(false);
 useFrame(()=>{if(!ready.current){ready.current=true;onReady();}});
 useEffect(()=>{const c=controls.current;if(!c)return;if(action.kind==='reset')c.reset();else if(action.kind==='left'||action.kind==='right'){const angle=c.getAzimuthalAngle()+(action.kind==='left'?.4:-.4);c.setAzimuthalAngle(angle);c.update();}else if(action.kind==='in'||action.kind==='out'){c.object.position.sub(c.target).multiplyScalar(action.kind==='in'?.85:1.18).add(c.target);c.update();}},[action]);
 return <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={10} maxDistance={28} minPolarAngle={.25} maxPolarAngle={Math.PI/2.1} target={[0,.8,0]}/>;
}
export default function BuildingScene({palette,action,onReady}:{palette:Palette;action:{id:number;kind:string};onReady:()=>void}) {
 return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[9,9,13],fov:38}} gl={{antialias:true,alpha:false}}><color attach="background" args={[palette.background]}/><Model palette={palette}/><Markers/><Rig action={action} onReady={onReady}/></Canvas>;
}