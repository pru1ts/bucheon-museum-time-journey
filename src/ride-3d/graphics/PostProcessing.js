import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { setParticleViewport } from './ParticleSystem.js';
import { isRidePerfEnabled, ridePerfAdd, ridePerfContext } from './RidePerf.js';

const presets = {
  // bloomScale: fraction of full framebuffer used for UnrealBloom mip chain.
  low: { pixelRatio: 0.8, shadowSize: 0, particleScale: 0.36, bloom: 0, bloomScale: 0 },
  medium: { pixelRatio: 1.25, shadowSize: 1024, particleScale: 0.68, bloom: 0.25, bloomScale: 0.45 },
  high: { pixelRatio: 1.75, shadowSize: 2048, particleScale: 1, bloom: 0.34, bloomScale: 0.75 },
};

export function graphicsQuality(requested) {
  const constrained = navigator.maxTouchPoints > 0 || navigator.hardwareConcurrency <= 4 ||
    (navigator.deviceMemory && navigator.deviceMemory < 5);
  const name = Object.hasOwn(presets, requested) ? requested : constrained ? 'low' : 'medium';
  return { name, ...presets[name] };
}

export class PostProcessing {
  constructor(renderer, scene, camera, quality) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.quality = quality;
    this._disposed = false;
    this.composer = null;
    this.bloom = null;
    this._bloomScale = quality.bloomScale > 0 ? quality.bloomScale : 0;
    this._lastW = 1;
    this._lastH = 1;
    this._lastPr = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    // Low (bloom: 0) never builds a composer — portal/kiln glow is material-driven only.
    if (quality.bloom > 0 && renderer.extensions.has('EXT_color_buffer_float')) {
      this.composer = new EffectComposer(renderer);
      this.composer.addPass(new RenderPass(scene, camera));
      // Restrict glow to the HDR cores of fire and the portal.
      this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), quality.bloom, 0.25, 1.13);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }
  }

  resize(width, height) {
    if (this._disposed) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.quality.pixelRatio);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    setParticleViewport(height, pixelRatio);
    this._lastW = width;
    this._lastH = height;
    this._lastPr = pixelRatio;
    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
      this._resizeBloom(width, height, pixelRatio);
    }
  }

  _resizeBloom(width, height, pixelRatio) {
    if (!this.bloom || !(this._bloomScale > 0)) return;
    // EffectComposer already sized bloom to full effective res — shrink the mip chain.
    const bw = Math.max(32, Math.floor(width * pixelRatio * this._bloomScale));
    const bh = Math.max(32, Math.floor(height * pixelRatio * this._bloomScale));
    this.bloom.setSize(bw, bh);
  }

  render(glowVisible) {
    if (this._disposed) return;
    const timed = isRidePerfEnabled();
    const useComposer = !!(this.composer && glowVisible && this.quality.bloom > 0);
    const shadowPending = !!(
      this.renderer.shadowMap?.enabled && this.renderer.shadowMap.needsUpdate
    );

    const t0 = timed ? performance.now() : 0;
    if (!useComposer) {
      this.renderer.render(this.scene, this.camera);
      if (timed) {
        const sceneMs = performance.now() - t0;
        ridePerfAdd('PostProcessing.scene', sceneMs);
        ridePerfAdd('PostProcessing.render', sceneMs);
        if (shadowPending) ridePerfAdd('PostProcessing.shadowMap', sceneMs);
      }
    } else {
      this.composer.render();
      if (timed) {
        const composerMs = performance.now() - t0;
        ridePerfAdd('PostProcessing.composer', composerMs);
        ridePerfAdd('PostProcessing.render', composerMs);
        // Bloom mip work dominates when composer is active; scene pass is included.
        ridePerfAdd('PostProcessing.bloom', composerMs);
        if (shadowPending) ridePerfAdd('PostProcessing.shadowMap', composerMs);
      }
    }
    if (timed) {
      ridePerfContext({ glow: useComposer });
    }
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    const composer = this.composer;
    this.composer = null;
    this.bloom = null;
    if (!composer) return;
    try {
      for (const pass of composer.passes ?? []) {
        try {
          pass.dispose?.();
        } catch {
          /* already disposed */
        }
      }
    } catch {
      /* ignore pass walk errors */
    }
    try {
      composer.dispose?.();
    } catch {
      /* ignore composer dispose errors */
    }
  }
}
