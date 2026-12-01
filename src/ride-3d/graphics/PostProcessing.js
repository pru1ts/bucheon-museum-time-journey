import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { setParticleViewport } from './ParticleSystem.js';

const presets = {
  low: { pixelRatio: 0.8, shadowSize: 0, particleScale: 0.36, bloom: 0 },
  medium: { pixelRatio: 1.25, shadowSize: 1024, particleScale: 0.68, bloom: 0.25 },
  high: { pixelRatio: 1.75, shadowSize: 2048, particleScale: 1, bloom: 0.34 },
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
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    if (quality.bloom && renderer.extensions.has('EXT_color_buffer_float')) {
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
    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
    }
  }

  render(glowVisible) {
    if (this._disposed) return;
    if (!this.composer || !glowVisible) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    this.composer.render();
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
