import { Canvas, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as T from "three";
import { prototype } from "./model";
import { studio } from "./textures";
import type { Part, Pose } from "./parts";

interface Props {
  pose: Pose;
  inspect: (part: Part) => void;
  fail: () => void;
  ready: () => void;
}

function Product({ pose, inspect, fail, ready }: Props) {
  const { gl, scene, invalidate, size } = useThree();
  const model = useMemo(prototype, []);
  const group = useRef<T.Group>(null);
  useLayoutEffect(() => {
    const env = studio(gl);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.7;
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", fail);
    ready();
    return () => {
      canvas.removeEventListener("webglcontextlost", fail);
      scene.environment = null;
      env.dispose();
      model.dispose();
    };
  }, [gl, scene, model, fail, ready]);

  useLayoutEffect(() => {
    function render() {
      model.pose(pose.progress, pose.reduced);
      const target = group.current;
      if (!target) return;
      target.rotation.set(pose.x, pose.y, 0, "YXZ");
      target.scale.setScalar(pose.zoom * Math.min(1.23, (1.05 * size.width) / size.height));
      invalidate();
    }
    pose.draw = render;
    render();
    return () => {
      pose.draw = () => {};
    };
  }, [pose, invalidate, model, size.width, size.height]);

  return (
    <group
      ref={group}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 5) return;
        const selected = e.object.userData.part || e.object.parent?.userData.part;
        if (selected) inspect(selected);
      }}
    >
      <primitive object={model.root} />
    </group>
  );
}

export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, matchMedia("(max-width:700px)").matches ? 1.25 : 1.8]}
      camera={{ position: [0, 0, 390], near: 5, far: 1000, fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: T.ACESFilmicToneMapping,
        toneMappingExposure: 0.83,
        powerPreference: "low-power",
      }}
    >
      <hemisphereLight intensity={0.51} color="#ffffff" groundColor="#a7abb3" />
      <directionalLight intensity={1.2} position={[-3, 5, 5]} />
      <directionalLight intensity={1.1} position={[4, 1, -4]} />
      <Product {...props} />
    </Canvas>
  );
}
