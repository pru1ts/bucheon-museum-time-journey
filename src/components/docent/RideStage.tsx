import { GameSlot } from './GameSlot';
import { GraphicsTimeRide } from './GraphicsTimeRide';
// Visual frame for the attraction; game logic stays behind GameSlot.
// GraphicsTimeRide = feature/graphics-upgrade Three.js rail ride.
// TimeRide.tsx is kept as the prior 2D implementation (not deleted).
export function RideStage({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="ride-stage">
      <GameSlot onComplete={onComplete}>
        <GraphicsTimeRide onComplete={onComplete} />
      </GameSlot>
    </div>
  );
}
