import { useEffect, useState } from 'react';
import type { Group } from 'three';
import type { Vec3 } from '../../lib/scene/orbit';
import { loadGlb } from '../../lib/scene/glb';
import { modelLoading } from '../../lib/scene/model-loading';

/**
 * A GLB model inside a Scene, for the rare cases where realism helps (ADR
 * 0005). It loads lazily once the Scene is showing; until then a wireframe
 * box stands in and the Scene shows "Loading 3D model…". Keep each file in
 * `public/models/` and under 2 MB: the build fails otherwise.
 */
export interface GlbModelProps {
  /** Path in `public/`, e.g. `/models/server-rack.glb`. */
  url: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  /** Size of the stand-in box shown while loading. */
  placeholderSize?: Vec3;
}

export default function GlbModel({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  placeholderSize = [1, 1, 1],
}: GlbModelProps) {
  const [model, setModel] = useState<Group | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let finished = false;
    const finish = () => {
      if (!finished) modelLoading.done();
      finished = true;
    };
    modelLoading.start();
    loadGlb(url, controller.signal)
      .then((group) => {
        if (!controller.signal.aborted) setModel(group);
      })
      .catch(() => {
        // Leave the stand-in box: the Step text still explains everything.
      })
      .finally(finish);
    return () => {
      controller.abort();
      finish();
    };
  }, [url]);

  if (!model) {
    return (
      <mesh position={[...position]}>
        <boxGeometry args={[...placeholderSize]} />
        <meshBasicMaterial color="#8f88a8" wireframe />
      </mesh>
    );
  }
  return <primitive object={model} position={[...position]} rotation={[...rotation]} scale={scale} />;
}
