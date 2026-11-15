import { GameSlot } from './GameSlot';
// Visual frame for the attraction; game logic stays behind GameSlot.
export function RideStage({onComplete}:{onComplete:()=>void}){return <div className="ride-stage"><GameSlot onComplete={onComplete}/></div>;}
