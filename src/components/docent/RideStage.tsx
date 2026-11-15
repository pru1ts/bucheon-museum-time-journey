import type { ReactNode } from 'react';
import { GameSlot } from './GameSlot';

/** Presentation boundary only; the attraction still integrates through GameSlot. */
export function RideStage({ onComplete, children }: { onComplete: () => void; children?: ReactNode }) {
  return <section className="ride-stage"><GameSlot onComplete={onComplete}>{children}</GameSlot></section>;
}