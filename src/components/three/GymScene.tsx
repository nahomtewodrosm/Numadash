"use client";

import { Suspense, useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from "@react-three/drei";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { Dumbbell } from "@/components/three/Dumbbell";

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0.15, mobile ? 9.4 : 7.2);
    camera.updateProjectionMatrix();
  }, [camera, mobile]);

  return null;
}

function Scene({ mobile }: { mobile: boolean }) {
  const effects = useMemo(
    () => (
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.85}
          luminanceThreshold={0.32}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(0.0007, 0.0007)}
          radialModulation={false}
          modulationOffset={0}
        />
        <Noise opacity={0.032} blendFunction={BlendFunction.OVERLAY} />
        <Vignette eskil={false} offset={0.22} darkness={0.82} />
      </EffectComposer>
    ),
    [],
  );

  return (
    <>
      <CameraRig mobile={mobile} />
      <fog attach="fog" args={["#050505", 10, 24]} />

      <ambientLight intensity={0.28} />
      <spotLight
        position={[5, 6, 6]}
        angle={0.55}
        penumbra={0.95}
        intensity={220}
        color="#fffdf4"
      />
      <spotLight
        position={[-6, 2, 2]}
        angle={0.6}
        penumbra={1}
        intensity={160}
        color="#c8ff00"
      />
      <pointLight
        position={[0, -1.5, 4]}
        intensity={28}
        color="#8ea8ff"
      />

      <Suspense fallback={null}>
        <Dumbbell />

        <mesh position={[0.2, 0, -2.8]}>
          <torusGeometry args={[2.55, 0.012, 16, 220]} />
          <meshBasicMaterial color="#c8ff00" toneMapped={false} />
        </mesh>
        <mesh position={[0.2, 0, -3.3]} rotation={[0.24, 0.32, 0.12]}>
          <torusGeometry args={[2.95, 0.007, 12, 200]} />
          <meshBasicMaterial color="#9fdc34" toneMapped={false} transparent opacity={0.5} />
        </mesh>

      </Suspense>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <planeGeometry args={[54, 54]} />
        {mobile ? (
          <meshStandardMaterial
            color="#070706"
            roughness={0.35}
            metalness={0.7}
          />
        ) : (
          <MeshReflectorMaterial
            resolution={512}
            blur={[300, 90]}
            mixBlur={1}
            mixStrength={22}
            roughness={0.9}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color="#080807"
            metalness={0.65}
          />
        )}
      </mesh>

      <ContactShadows
        position={[0, -2.13, 0]}
        opacity={0.62}
        scale={13}
        blur={2.8}
        far={4.5}
        color="#000000"
      />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={4}
          color="#ffffff"
          position={[0, 5, -7]}
          scale={[9, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#c8ff00"
          position={[-6, 1, 2]}
          scale={[3, 8, 1]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#8fb4ff"
          position={[6, 0, 2]}
          scale={[3, 6, 1]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer
          form="ring"
          intensity={2}
          color="#d8ff7a"
          position={[2, 4, 3]}
          scale={3}
        />
      </Environment>

      {!mobile ? effects : null}
    </>
  );
}

export function GymScene() {
  const mobile = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 767px)").matches;
  }, []);

  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.85]}
      camera={{ position: [0, 0.15, mobile ? 9.4 : 7.2], fov: 37 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      className="!absolute inset-0"
    >
      <Scene mobile={mobile} />
    </Canvas>
  );
}
