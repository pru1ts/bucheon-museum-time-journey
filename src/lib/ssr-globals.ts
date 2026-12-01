/**
 * Browser packages sometimes assume a Worker/Window `self` global.
 * Apply this before any SSR route modules evaluate.
 */
if (typeof (globalThis as { self?: unknown }).self === "undefined") {
  (globalThis as { self: typeof globalThis }).self = globalThis;
}
