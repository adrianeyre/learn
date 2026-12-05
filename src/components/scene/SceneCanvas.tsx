import { useEffect, useImperativeHandle, useRef } from 'react';
import type { RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { NeutralToneMapping, PMREMGenerator, Vector3 } from 'three';
import type { Scene, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { SceneDefinition, SceneStepState } from '../../lib/scene/types';
import { orbit } from '../../lib/scene/orbit';
import type { Vec3 } from '../../lib/scene/orbit';

/**
 * The WebGL part of a Scene, loaded lazily by SceneClip. Contains everything
 * that imports Three.js so pages without a Scene never download it.
 */

export interface SceneApi {
  rotate(rotateLeft: number, rotateUp: number): void;
  zoom(factor: number): void;
  reset(): void;
}

export interface SceneCanvasProps {
  scene: SceneDefinition;
  stepId: string | null;
  state: SceneStepState;
  reducedMotion: boolean;
  apiRef: RefObject<SceneApi | null>;
  /** Hotspot id → HTML button wrapper positioned over the canvas. */
  hotspotRefs: RefObject<Map<string, HTMLElement>>;
  onHotspotActivate(id: string): void;
  label: string;
}

const toVec3 = (v: Vector3): Vec3 => [v.x, v.y, v.z];

function Rig({
  state,
  reducedMotion,
  apiRef,
  hotspotRefs,
  scene,
}: Omit<SceneCanvasProps, 'onHotspotActivate' | 'stepId' | 'label'>) {
  const { camera, gl, invalidate, size } = useThree();
  const controls = useRef<OrbitControls | null>(null);
  const goal = useRef<{ position: Vector3; target: Vector3 } | null>(null);
  const projected = useRef(new Vector3());

  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enablePan = false;
    c.enableDamping = !reducedMotion;
    c.minDistance = 2;
    c.maxDistance = 30;
    c.maxPolarAngle = Math.PI / 2 + 0.35;
    // Stop any Step animation as soon as the Learner takes control.
    const stop = () => {
      goal.current = null;
    };
    c.addEventListener('start', stop);
    c.addEventListener('change', () => invalidate());
    controls.current = c;
    return () => {
      c.removeEventListener('start', stop);
      c.dispose();
      controls.current = null;
    };
  }, [camera, gl, invalidate, reducedMotion]);

  // Animate (or jump) to the current Step's camera.
  useEffect(() => {
    const position = new Vector3(...state.camera.position);
    const target = new Vector3(...state.camera.target);
    if (reducedMotion || !controls.current) {
      camera.position.copy(position);
      controls.current?.target.copy(target);
      camera.lookAt(target);
      controls.current?.update();
      goal.current = null;
    } else {
      goal.current = { position, target };
    }
    invalidate();
  }, [state, reducedMotion, camera, invalidate]);

  useImperativeHandle(
    apiRef,
    () => ({
      rotate(rotateLeft, rotateUp) {
        const c = controls.current;
        if (!c) return;
        goal.current = null;
        camera.position.set(...orbit(toVec3(camera.position), toVec3(c.target), { rotateLeft, rotateUp }));
        c.update();
        invalidate();
      },
      zoom(factor) {
        const c = controls.current;
        if (!c) return;
        goal.current = null;
        camera.position.set(...orbit(toVec3(camera.position), toVec3(c.target), { zoom: factor }));
        c.update();
        invalidate();
      },
      reset() {
        const position = new Vector3(...state.camera.position);
        const target = new Vector3(...state.camera.target);
        if (reducedMotion) {
          camera.position.copy(position);
          controls.current?.target.copy(target);
          controls.current?.update();
        } else {
          goal.current = { position, target };
        }
        invalidate();
      },
    }),
    [camera, invalidate, reducedMotion, state],
  );

  useFrame((_, delta) => {
    const c = controls.current;
    if (c && goal.current) {
      const t = 1 - Math.exp(-delta * 4);
      camera.position.lerp(goal.current.position, t);
      c.target.lerp(goal.current.target, t);
      if (camera.position.distanceTo(goal.current.position) < 0.01 && c.target.distanceTo(goal.current.target) < 0.01) {
        camera.position.copy(goal.current.position);
        c.target.copy(goal.current.target);
        goal.current = null;
      }
    }
    c?.update();

    // Keep each Hotspot's HTML button over its point in the Scene.
    for (const hotspot of scene.hotspots) {
      const el = hotspotRefs.current?.get(hotspot.id);
      if (!el) continue;
      const p = projected.current.set(...hotspot.position).project(camera);
      const visible = p.z > -1 && p.z < 1 && Math.abs(p.x) <= 1.05 && Math.abs(p.y) <= 1.05;
      const x = ((p.x + 1) / 2) * size.width;
      const y = ((1 - p.y) / 2) * size.height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      el.style.visibility = visible ? 'visible' : 'hidden';
    }
  });

  return null;
}

/**
 * Soft studio reflections and fill light from a procedural room (no download),
 * so the bevelled blocks catch highlights along their edges. The texture goes
 * with the renderer, which loses its context when the clip unmounts.
 */
function addStudioEnvironment(gl: WebGLRenderer, scene: Scene) {
  const pmrem = new PMREMGenerator(gl);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.45;
  room.dispose();
  pmrem.dispose();
}

function HotspotMarkers({ scene, onActivate }: { scene: SceneDefinition; onActivate(id: string): void }) {
  return (
    <>
      {scene.hotspots.map((h) => (
        <mesh
          key={h.id}
          position={[...h.position]}
          onClick={(event) => {
            event.stopPropagation();
            onActivate(h.id);
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshStandardMaterial color="#ffffff" emissive="#7c5cff" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </>
  );
}

export default function SceneCanvas(props: SceneCanvasProps) {
  const { scene, stepId, state, reducedMotion, onHotspotActivate, label } = props;
  const Model = scene.Model;
  const highlight = new Set(state.highlight ?? []);
  return (
    <Canvas
      camera={{ position: [...state.camera.position], fov: 45, near: 0.1, far: 200 }}
      // Rendered above the screen's pixel density on standard displays (supersampled), capped for phones.
      dpr={[1.5, 2.5]}
      shadows="percentage"
      frameloop="always"
      aria-label={label}
      role="img"
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl, scene }) => {
        addStudioEnvironment(gl, scene);
        // Neutral keeps the palette's colours true instead of ACES's washed-out look.
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Rig
        scene={scene}
        state={state}
        reducedMotion={reducedMotion}
        apiRef={props.apiRef}
        hotspotRefs={props.hotspotRefs}
      />
      <Model stepId={stepId} highlight={highlight} reducedMotion={reducedMotion} />
      <HotspotMarkers scene={scene} onActivate={onHotspotActivate} />
    </Canvas>
  );
}
