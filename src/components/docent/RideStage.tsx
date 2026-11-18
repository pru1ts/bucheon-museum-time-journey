import { GameSlot } from './GameSlot';
import { TimeRide } from './TimeRide';
// Visual frame for the attraction; game logic stays behind GameSlot.
export function RideStage({onComplete}:{onComplete:()=>void}){return <div className="ride-stage"><GameSlot onComplete={onComplete}><TimeRide onComplete={onComplete}/></GameSlot></div>;}
