import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, Dispatch, MutableRefObject, SetStateAction } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';

const PROFILE_COUNT = 48;
const LATHE_SEGMENTS = 96;
const WHEEL_SPEED = 0.75;
const CLAY_BASE_Y = 0.115;
const MIN_RADIUS = 0.16;
const MAX_RADIUS = 1.05;
const MIN_HEIGHT = 0.58;
const MAX_HEIGHT = 1.85;
const HISTORY_LIMIT = 50;
const WALL_THICKNESS = 0.075;
const PAINT_CANVAS_WIDTH = 2048;
const PAINT_CANVAS_HEIGHT = 1024;

type ClayState = {
  outerRadii: number[];
  height: number;
  holeDepth: number;
  holeMouth: number;
  color: string;
};

type SculptMode = 'sculpt' | 'hole';
type DragState = {
  pointerId: number;
  mode: SculptMode;
  lastX: number;
  lastY: number;
};
type PaintUV = { x: number; y: number };
type PaintSurface = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
};
type PaintDrag = { pointerId: number; lastUV: PaintUV };

const CLAY_COLORS = [
  { id: 'wet', label: '젖은 흙', color: '#985F3D' },
  { id: 'onggi', label: '옹기 갈색', color: '#70452D' },
  { id: 'fired', label: '구운 흙', color: '#B47D52' },
  { id: 'dark', label: '검은 옹기', color: '#403027' },
] as const;

// Ten colors available for decorating the finished pottery.
const PAINT_COLORS = [
  { id: 'white', label: '백색', color: '#F7F1E6' },
  { id: 'ivory', label: '아이보리', color: '#E8D4A8' },
  { id: 'yellow', label: '황색', color: '#E9B949' },
  { id: 'orange', label: '주황', color: '#D97936' },
  { id: 'red', label: '주홍', color: '#B94335' },
  { id: 'pink', label: '분홍', color: '#D98A91' },
  { id: 'green', label: '초록', color: '#577C55' },
  { id: 'teal', label: '청록', color: '#3F8C83' },
  { id: 'blue', label: '청색', color: '#426A9A' },
  { id: 'black', label: '먹색', color: '#302B29' },
] as const;

function createInitialRadii(): number[] {
  return Array.from({ length: PROFILE_COUNT }, (_, index) => {
    const t = index / (PROFILE_COUNT - 1);
    const bulge = Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.82);
    return THREE.MathUtils.clamp(0.22 + 0.36 * bulge, MIN_RADIUS, MAX_RADIUS);
  });
}

function createInitialClay(): ClayState {
  return {
    outerRadii: createInitialRadii(),
    height: 0.88,
    holeDepth: 0,
    holeMouth: 0.17,
    color: CLAY_COLORS[0].color,
  };
}

function cloneClay(state: ClayState): ClayState {
  return {
    outerRadii: [...state.outerRadii],
    height: state.height,
    holeDepth: state.holeDepth,
    holeMouth: state.holeMouth,
    color: state.color,
  };
}

function smoothRadii(radii: number[]): number[] {
  let next = [...radii];
  for (let pass = 0; pass < 2; pass += 1) {
    const previous = [...next];
    for (let i = 1; i < PROFILE_COUNT - 1; i += 1) {
      next[i] =
        (previous[i - 1] ?? MIN_RADIUS) * 0.22 +
        (previous[i] ?? MIN_RADIUS) * 0.56 +
        (previous[i + 1] ?? MIN_RADIUS) * 0.22;
    }
  }
  return next.map((radius) => THREE.MathUtils.clamp(radius, MIN_RADIUS, MAX_RADIUS));
}

function applyBrush(radii: number[], centerIndex: number, delta: number, brushRadius = 5): number[] {
  const next = [...radii];
  for (let i = 0; i < PROFILE_COUNT; i += 1) {
    const distance = Math.abs(i - centerIndex);
    if (distance > brushRadius) continue;
    const sigma = brushRadius * 0.52;
    const falloff = Math.exp(-(distance * distance) / (2 * sigma * sigma));
    next[i] = THREE.MathUtils.clamp((next[i] ?? MIN_RADIUS) + delta * falloff, MIN_RADIUS, MAX_RADIUS);
  }
  return smoothRadii(next);
}

function buildLathePoints(state: ClayState): THREE.Vector2[] {
  const { outerRadii, height, holeDepth, holeMouth } = state;
  const bottomY = 0;
  const topY = bottomY + height;
  const points: THREE.Vector2[] = [new THREE.Vector2(0.001, bottomY)];

  for (let i = 0; i < PROFILE_COUNT; i += 1) {
    const t = i / (PROFILE_COUNT - 1);
    const radius = Math.max(MIN_RADIUS, outerRadii[i] ?? MIN_RADIUS);
    points.push(new THREE.Vector2(radius, bottomY + t * height));
  }

  if (holeDepth <= 0.025) {
    points.push(new THREE.Vector2(0.001, topY));
    return points;
  }

  const topOuterRadius = Math.max(0.30, outerRadii[PROFILE_COUNT - 1] ?? 0.3);
  const mouth = THREE.MathUtils.clamp(holeMouth, 0.09, Math.max(0.10, topOuterRadius - WALL_THICKNESS));
  const holeBottomY = bottomY + height * (1 - THREE.MathUtils.clamp(holeDepth, 0, 0.86));
  points.push(new THREE.Vector2(mouth, topY));

  for (let i = PROFILE_COUNT - 1; i >= 0; i -= 1) {
    const t = i / (PROFILE_COUNT - 1);
    const y = bottomY + t * height;
    if (y < holeBottomY) break;
    const depthT = THREE.MathUtils.clamp((y - holeBottomY) / Math.max(0.001, topY - holeBottomY), 0, 1);
    const innerRadius = Math.max(0.035, mouth * (0.72 + 0.28 * depthT));
    points.push(new THREE.Vector2(innerRadius, y));
  }
  points.push(new THREE.Vector2(0.001, holeBottomY));
  return points;
}

function makeClayGeometry(state: ClayState): THREE.LatheGeometry {
  const geometry = new THREE.LatheGeometry(buildLathePoints(state), LATHE_SEGMENTS);
  geometry.computeVertexNormals();
  return geometry;
}

function isOuterSurface(event: ThreeEvent<PointerEvent>): boolean {
  if (!event.face?.normal) return true;
  const localPoint = event.object.worldToLocal(event.point.clone());
  const radial = new THREE.Vector3(localPoint.x, 0, localPoint.z);
  if (radial.lengthSq() < 0.0001) return false;
  radial.normalize();
  return event.face.normal.clone().normalize().dot(radial) > 0.15;
}

function ClayMesh({
  state,
  finished,
  paintTexture,
  onSculptStart,
  onSculptMove,
  onSculptEnd,
  onPaintStart,
  onPaintMove,
  onPaintEnd,
}: {
  state: ClayState;
  finished: boolean;
  paintTexture: THREE.CanvasTexture | null;
  onSculptStart: (event: ThreeEvent<PointerEvent>) => void;
  onSculptMove: (event: ThreeEvent<PointerEvent>) => void;
  onSculptEnd: () => void;
  onPaintStart: (event: ThreeEvent<PointerEvent>) => boolean;
  onPaintMove: (event: ThreeEvent<PointerEvent>) => void;
  onPaintEnd: () => void;
}) {
  const geometry = useMemo(() => makeClayGeometry(state), [state]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group position={[0, CLAY_BASE_Y, 0]}>
      <mesh
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerDown={(event) => {
          if (finished) {
            if (!isOuterSurface(event) || !onPaintStart(event)) return;
            event.stopPropagation();
            event.nativeEvent.stopImmediatePropagation();
            const target = event.target as unknown as { setPointerCapture?: (pointerId: number) => void };
            target.setPointerCapture?.(event.pointerId);
            return;
          }

          event.stopPropagation();
          event.nativeEvent.stopImmediatePropagation();
          const target = event.target as unknown as { setPointerCapture?: (pointerId: number) => void };
          target.setPointerCapture?.(event.pointerId);
          onSculptStart(event);
        }}
        onPointerMove={(event) => {
          if (finished) {
            onPaintMove(event);
            return;
          }
          event.stopPropagation();
          onSculptMove(event);
        }}
        onPointerUp={(event) => {
          event.stopPropagation();
          const target = event.target as unknown as { releasePointerCapture?: (pointerId: number) => void };
          target.releasePointerCapture?.(event.pointerId);
          if (finished) onPaintEnd();
          else onSculptEnd();
        }}
        onPointerCancel={() => (finished ? onPaintEnd() : onSculptEnd())}
      >
        <meshStandardMaterial
          color={state.color}
          roughness={0.84}
          metalness={0.01}
        />
      </mesh>
      {paintTexture ? (
        <mesh geometry={geometry} raycast={() => null} renderOrder={2}>
          <meshBasicMaterial
            map={paintTexture}
            transparent
            alphaTest={0.01}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function WheelMarks() {
  const marks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => {
        const angle = (index / 16) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.72, 0.106, Math.sin(angle) * 0.72]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.035, 0.009, 0.13]} />
            <meshStandardMaterial color="#d4c4b0" roughness={0.65} />
          </mesh>
        );
      }),
    [],
  );
  return <group>{marks}</group>;
}

function RotatingWheel({
  state,
  spinning,
  finished,
  paintTexture,
  onSculptStart,
  onSculptMove,
  onSculptEnd,
  onPaintStart,
  onPaintMove,
  onPaintEnd,
}: {
  state: ClayState;
  spinning: boolean;
  finished: boolean;
  paintTexture: THREE.CanvasTexture | null;
  onSculptStart: (event: ThreeEvent<PointerEvent>) => void;
  onSculptMove: (event: ThreeEvent<PointerEvent>) => void;
  onSculptEnd: () => void;
  onPaintStart: (event: ThreeEvent<PointerEvent>) => boolean;
  onPaintMove: (event: ThreeEvent<PointerEvent>) => void;
  onPaintEnd: () => void;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (wheelRef.current && spinning && !finished) {
      wheelRef.current.rotation.y += delta * WHEEL_SPEED;
    }
  });

  return (
    <>
      {/* A simple wheel pedestal only: no arches, braces or rods around the vessel. */}
      <mesh position={[0, -0.105, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.55, 0.20, 64]} />
        <meshStandardMaterial color="#51443a" roughness={0.72} />
      </mesh>
      <mesh position={[0, -0.225, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.07, 64]} />
        <meshStandardMaterial color="#766454" roughness={0.7} />
      </mesh>

      <group ref={wheelRef}>
        <mesh position={[0, 0.052, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.105, 96]} />
          <meshStandardMaterial color="#887967" roughness={0.48} metalness={0.06} />
        </mesh>
        <WheelMarks />
        <ClayMesh
          state={state}
          finished={finished}
          paintTexture={paintTexture}
          onSculptStart={onSculptStart}
          onSculptMove={onSculptMove}
          onSculptEnd={onSculptEnd}
          onPaintStart={onPaintStart}
          onPaintMove={onPaintMove}
          onPaintEnd={onPaintEnd}
        />
      </group>
    </>
  );
}

function PotteryScene({
  state,
  setState,
  finished,
  spinning,
  sculpting,
  painting,
  setSculpting,
  setPainting,
  commitHistory,
  paintTexture,
  paintSurfaceRef,
  paintColor,
  brushSize,
}: {
  state: ClayState;
  setState: Dispatch<SetStateAction<ClayState>>;
  finished: boolean;
  spinning: boolean;
  sculpting: boolean;
  painting: boolean;
  setSculpting: (value: boolean) => void;
  setPainting: (value: boolean) => void;
  commitHistory: (next: ClayState) => void;
  paintTexture: THREE.CanvasTexture | null;
  paintSurfaceRef: MutableRefObject<PaintSurface | null>;
  paintColor: string;
  brushSize: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const paintDragRef = useRef<PaintDrag | null>(null);
  const draftRef = useRef<ClayState>(state);
  const changedRef = useRef(false);

  useEffect(() => {
    draftRef.current = state;
  }, [state]);

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.enabled = !sculpting && !painting;
  }, [sculpting, painting]);

  const endSculpt = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setSculpting(false);
    if (controlsRef.current) controlsRef.current.enabled = true;
    if (changedRef.current) {
      commitHistory(cloneClay(draftRef.current));
      changedRef.current = false;
    }
  }, [commitHistory, setSculpting]);

  const endPaint = useCallback(() => {
    if (!paintDragRef.current) return;
    paintDragRef.current = null;
    setPainting(false);
    if (controlsRef.current) controlsRef.current.enabled = true;
  }, [setPainting]);

  useEffect(() => {
    const handlePointerEnd = () => {
      endSculpt();
      endPaint();
    };
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [endSculpt, endPaint]);

  const startSculpt = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      const localPoint = event.object.worldToLocal(event.point.clone());
      const radial = Math.hypot(localPoint.x, localPoint.z);
      const nearTop = localPoint.y > draftRef.current.height * 0.76;
      const nearCenter = radial < Math.max(0.22, draftRef.current.holeMouth * 1.45);
      const mode: SculptMode = nearTop && nearCenter ? 'hole' : 'sculpt';
      dragRef.current = {
        pointerId: event.pointerId,
        mode,
        lastX: event.nativeEvent.clientX,
        lastY: event.nativeEvent.clientY,
      };
      changedRef.current = false;
      setSculpting(true);
      if (controlsRef.current) controlsRef.current.enabled = false;
    },
    [setSculpting],
  );

  const moveSculpt = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      const clientX = event.nativeEvent.clientX;
      const clientY = event.nativeEvent.clientY;
      const dx = clientX - drag.lastX;
      const dy = clientY - drag.lastY;
      drag.lastX = clientX;
      drag.lastY = clientY;
      if (Math.abs(dx) + Math.abs(dy) < 0.5) return;

      const draft = cloneClay(draftRef.current);
      const localPoint = event.object.worldToLocal(event.point.clone());
      const yFraction = THREE.MathUtils.clamp(localPoint.y / Math.max(0.1, draft.height), 0, 1);

      if (drag.mode === 'hole') {
        draft.holeDepth = THREE.MathUtils.clamp(draft.holeDepth + dy * 0.0028, 0, 0.86);
        const topIndex = PROFILE_COUNT - 1;
        const requiredTopRadius = draft.holeMouth + WALL_THICKNESS + 0.10;
        draft.outerRadii[topIndex] = Math.max(draft.outerRadii[topIndex] ?? 0.3, requiredTopRadius);
        draft.outerRadii = smoothRadii(draft.outerRadii);
        const topRadius = draft.outerRadii[topIndex] ?? 0.45;
        draft.holeMouth = THREE.MathUtils.clamp(
          draft.holeMouth + dx * 0.0014,
          0.09,
          Math.max(0.10, topRadius - WALL_THICKNESS),
        );
      } else {
        const profileIndex = Math.round(yFraction * (PROFILE_COUNT - 1));
        const radialDelta = THREE.MathUtils.clamp(dx * 0.0019, -0.055, 0.055);
        if (Math.abs(radialDelta) > 0.0001) {
          draft.outerRadii = applyBrush(draft.outerRadii, profileIndex, radialDelta, 5);
        }
        if (yFraction > 0.58 && Math.abs(dy) > 0.5) {
          draft.height = THREE.MathUtils.clamp(draft.height - dy * 0.0015, MIN_HEIGHT, MAX_HEIGHT);
        }
      }

      draftRef.current = draft;
      changedRef.current = true;
      setState(draft);
    },
    [setState],
  );

  const drawDotOrLine = useCallback(
    (from: PaintUV | null, to: PaintUV) => {
      const surface = paintSurfaceRef.current;
      if (!surface) return;
      const { context, canvas, texture } = surface;
      const width = canvas.width;
      const height = canvas.height;
      const x1 = THREE.MathUtils.clamp(to.x, 0, 1) * width;
      const y1 = (1 - THREE.MathUtils.clamp(to.y, 0, 1)) * height;

      context.save();
      context.strokeStyle = paintColor;
      context.fillStyle = paintColor;
      context.lineWidth = brushSize;
      context.lineCap = 'round';
      context.lineJoin = 'round';

      if (!from) {
        context.beginPath();
        context.arc(x1, y1, brushSize / 2, 0, Math.PI * 2);
        context.fill();
      } else {
        let x0 = THREE.MathUtils.clamp(from.x, 0, 1) * width;
        let xEnd = x1;
        const y0 = (1 - THREE.MathUtils.clamp(from.y, 0, 1)) * height;
        const difference = to.x - from.x;
        const crossesSeam = Math.abs(difference) > 0.5;

        if (crossesSeam && difference > 0) x0 += width;
        if (crossesSeam && difference < 0) xEnd += width;

        const drawSegment = (offset: number) => {
          context.beginPath();
          context.moveTo(x0 + offset, y0);
          context.lineTo(xEnd + offset, y1);
          context.stroke();
        };

        drawSegment(0);
        if (crossesSeam) drawSegment(-width);
      }

      context.restore();
      texture.needsUpdate = true;
    },
    [brushSize, paintColor, paintSurfaceRef],
  );

  const startPaint = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (!event.uv || !paintSurfaceRef.current) return false;
      const uv = { x: event.uv.x, y: event.uv.y };
      paintDragRef.current = { pointerId: event.pointerId, lastUV: uv };
      setPainting(true);
      if (controlsRef.current) controlsRef.current.enabled = false;
      drawDotOrLine(null, uv);
      return true;
    },
    [drawDotOrLine, paintSurfaceRef, setPainting],
  );

  const movePaint = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      const drag = paintDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId || !event.uv) return;
      event.stopPropagation();
      const uv = { x: event.uv.x, y: event.uv.y };
      drawDotOrLine(drag.lastUV, uv);
      drag.lastUV = uv;
    },
    [drawDotOrLine],
  );

  return (
    <>
      <color attach="background" args={['#e9dfd2']} />
      <ambientLight intensity={0.82} />
      <directionalLight position={[4, 7, 5]} intensity={1.65} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 4, -3]} intensity={0.55} />
      <spotLight position={[-3, 5, 2]} intensity={18} angle={0.48} penumbra={0.9} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.275, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#c9b9a7" roughness={0.94} />
      </mesh>

      <RotatingWheel
        state={state}
        spinning={spinning}
        finished={finished}
        paintTexture={paintTexture}
        onSculptStart={startSculpt}
        onSculptMove={moveSculpt}
        onSculptEnd={endSculpt}
        onPaintStart={startPaint}
        onPaintMove={movePaint}
        onPaintEnd={endPaint}
      />

      <ContactShadows position={[0, -0.265, 0]} opacity={0.30} scale={4.8} blur={2.2} />
      <Environment preset="warehouse" />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={!sculpting && !painting}
        enableRotate
        enableZoom
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.78}
        zoomSpeed={0.8}
        minDistance={2.2}
        maxDistance={7.8}
        minPolarAngle={0.08}
        maxPolarAngle={Math.PI - 0.08}
        target={[0, 0.68, 0]}
      />
    </>
  );
}

const buttonStyle: CSSProperties = {
  border: 'none',
  borderRadius: 12,
  padding: '11px 16px',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
};

export default function PotteryGame({ onClose }: { onClose?: () => void }) {
  const [state, setState] = useState<ClayState>(() => createInitialClay());
  const [history, setHistory] = useState<ClayState[]>(() => [createInitialClay()]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const historyIndexRef = useRef(0);
  const [finished, setFinished] = useState(false);
  const [spinning, setSpinning] = useState(true);
  const [sculpting, setSculpting] = useState(false);
  const [painting, setPainting] = useState(false);
  const [paintColor, setPaintColor] = useState<string>(PAINT_COLORS[0].color);
  const [brushSize, setBrushSize] = useState(16);
  const [paintTexture, setPaintTexture] = useState<THREE.CanvasTexture | null>(null);
  const paintSurfaceRef = useRef<PaintSurface | null>(null);

  // Create the transparent UV drawing canvas only in the browser (safe for SSR).
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = PAINT_CANVAS_WIDTH;
    canvas.height = PAINT_CANVAS_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;

    paintSurfaceRef.current = { canvas, context, texture };
    setPaintTexture(texture);

    return () => {
      texture.dispose();
      paintSurfaceRef.current = null;
    };
  }, []);

  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  const commitHistory = useCallback((next: ClayState) => {
    const index = historyIndexRef.current;
    setHistory((previous) => {
      const merged = [...previous.slice(0, index + 1), cloneClay(next)].slice(-HISTORY_LIMIT);
      const nextIndex = merged.length - 1;
      historyIndexRef.current = nextIndex;
      setHistoryIndex(nextIndex);
      return merged;
    });
  }, []);

  const clearPainting = useCallback(() => {
    const surface = paintSurfaceRef.current;
    if (!surface) return;
    surface.context.clearRect(0, 0, surface.canvas.width, surface.canvas.height);
    surface.texture.needsUpdate = true;
  }, []);

  const resetGame = () => {
    const initial = createInitialClay();
    setState(initial);
    setHistory([cloneClay(initial)]);
    setHistoryIndex(0);
    historyIndexRef.current = 0;
    setFinished(false);
    setSpinning(true);
    setSculpting(false);
    setPainting(false);
    setPaintColor(PAINT_COLORS[0].color);
    setBrushSize(16);
    clearPainting();
  };

  const undo = () => {
    if (historyIndex <= 0 || finished) return;
    const nextIndex = historyIndex - 1;
    const snapshot = history[nextIndex];
    if (!snapshot) return;
    setHistoryIndex(nextIndex);
    historyIndexRef.current = nextIndex;
    setState(cloneClay(snapshot));
  };

  const redo = () => {
    if (historyIndex >= history.length - 1 || finished) return;
    const nextIndex = historyIndex + 1;
    const snapshot = history[nextIndex];
    if (!snapshot) return;
    setHistoryIndex(nextIndex);
    historyIndexRef.current = nextIndex;
    setState(cloneClay(snapshot));
  };

  const changeClayColor = (color: string) => {
    if (finished) return;
    const next = { ...cloneClay(state), color };
    setState(next);
    commitHistory(next);
  };

  const complete = () => {
    setFinished(true);
    setSpinning(false);
    setSculpting(false);
    setPainting(false);
  };

  const hint = finished
    ? '색상을 선택한 뒤 도자기 바깥면을 드래그해 그림을 그려보세요. 빈 공간을 드래그하면 도자기를 회전할 수 있습니다.'
    : '점토를 좌우로 드래그해 빚으세요. 윗면 중앙을 아래로 드래그하면 구멍이 생깁니다. 점토 바깥은 카메라 조작 영역입니다.';

  return (
    <div
      style={{
        width: '100%',
        minHeight: 620,
        background: '#f7f3ed',
        borderRadius: 20,
        overflow: 'hidden',
        color: '#34271f',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ padding: '20px 20px 8px', textAlign: 'center' }}>
        <div style={{ fontSize: 23, fontWeight: 800 }}>{finished ? '나만의 옹기 꾸미기' : '나만의 옹기 만들기'}</div>
        <p style={{ color: '#806f60', margin: '6px 0 0', fontSize: 14, lineHeight: 1.6 }}>{hint}</p>
      </div>

      <div style={{ width: '100%', height: 460, touchAction: 'none' }}>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0.35, 2.05, 4.55], fov: 38 }}
          gl={{ antialias: true, alpha: false }}
        >
          <PotteryScene
            state={state}
            setState={setState}
            finished={finished}
            spinning={spinning}
            sculpting={sculpting}
            painting={painting}
            setSculpting={setSculpting}
            setPainting={setPainting}
            commitHistory={commitHistory}
            paintTexture={paintTexture}
            paintSurfaceRef={paintSurfaceRef}
            paintColor={paintColor}
            brushSize={brushSize}
          />
        </Canvas>
      </div>

      {!finished ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 11, padding: '14px 16px 4px' }}>
            {CLAY_COLORS.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                aria-label={swatch.label}
                title={swatch.label}
                onClick={() => changeClayColor(swatch.color)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: state.color === swatch.color ? '3px solid #543820' : '2px solid #d7c7b4',
                  background: swatch.color,
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
          <div style={{ textAlign: 'center', color: '#806f60', fontSize: 12, padding: '3px 12px 0' }}>
            흙 색상 선택
          </div>
        </>
      ) : (
        <div style={{ padding: '13px 18px 4px' }}>
          <div style={{ textAlign: 'center', fontWeight: 800, fontSize: 15, marginBottom: 10 }}>그림 색상 선택 (10가지)</div>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 9 }}>
            {PAINT_COLORS.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                aria-label={`${swatch.label} 붓 색상`}
                title={swatch.label}
                onClick={() => setPaintColor(swatch.color)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: paintColor === swatch.color ? '3px solid #543820' : '2px solid #d7c7b4',
                  background: swatch.color,
                  cursor: 'pointer',
                  boxShadow: paintColor === swatch.color ? '0 0 0 2px #fff inset' : 'none',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
            <label htmlFor="pottery-brush-size" style={{ fontSize: 13, color: '#806f60' }}>붓 굵기</label>
            <input
              id="pottery-brush-size"
              type="range"
              min={5}
              max={34}
              value={brushSize}
              onChange={(event) => setBrushSize(Number(event.target.value))}
              style={{ width: 150, accentColor: '#79523b' }}
            />
            <span style={{ fontSize: 12, color: '#806f60', minWidth: 34 }}>{brushSize}px</span>
            <button
              type="button"
              onClick={clearPainting}
              style={{ ...buttonStyle, padding: '7px 11px', fontSize: 12, background: '#e5d8c8', color: '#4a382c' }}
            >
              그림 지우기
            </button>
          </div>
          <p style={{ margin: '8px 0 0', textAlign: 'center', color: '#806f60', fontSize: 12 }}>
            도자기 바깥면을 누른 채 드래그해 그림을 그리세요. 빈 공간 드래그는 카메라 조작입니다.
          </p>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, padding: '16px 16px 22px' }}>
        <button type="button" onClick={resetGame} style={{ ...buttonStyle, background: '#e5d8c8', color: '#4a382c' }}>
          다시 만들기
        </button>
        {!finished ? (
          <>
            <button
              type="button"
              onClick={undo}
              disabled={historyIndex <= 0}
              style={{ ...buttonStyle, background: '#efe6da', color: '#4a382c', opacity: historyIndex <= 0 ? 0.45 : 1 }}
            >
              실행 취소
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              style={{ ...buttonStyle, background: '#efe6da', color: '#4a382c', opacity: historyIndex >= history.length - 1 ? 0.45 : 1 }}
            >
              다시 실행
            </button>
            <button type="button" onClick={complete} style={{ ...buttonStyle, background: '#79523b', color: 'white' }}>
              완성하고 색칠하기
            </button>
          </>
        ) : null}
        {onClose ? (
          <button type="button" onClick={onClose} style={{ ...buttonStyle, background: '#d9cdc0', color: '#4a382c' }}>
            게임 닫기
          </button>
        ) : null}
      </div>

      {finished ? (
        <div style={{ margin: '0 16px 20px', padding: 16, borderRadius: 14, background: '#eee4d8', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>나만의 옹기 완성</div>
          <p style={{ fontSize: 14, color: '#806f60', margin: '6px 0 0' }}>
            물레가 멈췄습니다. 색상을 골라 옹기 표면을 꾸미고, 빈 공간을 드래그해 3D로 감상해 보세요.
          </p>
        </div>
      ) : null}
    </div>
  );
}
