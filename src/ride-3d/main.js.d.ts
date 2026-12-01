export function mountTimeRide(
  root: HTMLElement,
  options?: {
    debug?: boolean;
    kiosk?: boolean;
    quality?: string;
    embedded?: boolean;
    preview?: boolean;
    previewSeconds?: number;
    /** Freeze on a scenic opening pose; drag/arrow to look around. */
    lookPreview?: boolean;
    /** Seconds into stop 0 for the frozen pose (default 2.5). */
    lookPreviewElapsed?: number;
  },
): () => void;
