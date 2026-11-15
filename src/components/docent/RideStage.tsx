import { GameSlot } from './GameSlot';
export function RideStage({onComplete}:{onComplete:()=>void}){return <section className="spot-theme-hall"><GameSlot onComplete={onComplete}/></section>;}
