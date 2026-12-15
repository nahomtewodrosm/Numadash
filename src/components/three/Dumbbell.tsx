"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

function ChromeMaterial({ tint = "#e8e8e1" }: { tint?: string }) {
  return (
    <meshStandardMaterial
      color={tint}
      metalness={1}
      roughness={0.13}
      envMapIntensity={2.2}
    />
  );
}

function DarkSteelMaterial() {
  return (
    <meshStandardMaterial
      color="#121211"
      metalness={0.92}
      roughness={0.34}
      envMapIntensity={1.4}
    />
  );
}

function AcidMaterial() {
  return (
    <meshStandardMaterial
      color="#c8ff00"
      emissive="#9dcc00"
      emissiveIntensity={2.6}
      metalness={0.55}
      roughness={0.24}
    />
  );
}

function Plate({
  x,
  radius,
  thickness,
  accent = false,
}: {
  x: number;
  radius: number;
  thickness: number;
  accent?: boolean;
}) {
  return (
    <group position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, thickness, 72]} />
        {accent ? <AcidMaterial /> : <ChromeMaterial />}
      </mesh>
      <mesh position={[0, thickness / 2 + 0.001, 0]}>
        <torusGeometry args={[radius * 0.78, 0.009, 10, 80]} />
        <meshStandardMaterial
          color="#0b0b0a"
          metalness={0.9}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, -thickness / 2 - 0.001, 0]}>
        <torusGeometry args={[radius * 0.78, 0.009, 10, 80]} />
        <meshStandardMaterial
          color="#0b0b0a"
          metalness={0.9}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

export function Dumbbell() {
  const group = useRef<THREE.Group>(null);
  const scroll = useRef(0);
  const reduceMotion = useReducedMotion();
  const { pointer } = useThree();

  useEffect(() => {
    const update = () => {
      scroll.current = Math.min(1, window.scrollY / window.innerHeight);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const targetY =
      -0.42 + scroll.current * Math.PI * 1.65 + pointer.x * 0.28;
    const targetX = 0.16 + pointer.y * 0.16 + scroll.current * 0.32;
    const lerp = reduceMotion ? 1 : 1 - Math.exp(-delta * 3.2);

    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      targetY,
      lerp,
    );
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      targetX,
      lerp,
    );
    group.current.rotation.z = THREE.MathUtils.lerp(
      group.current.rotation.z,
      0,
      lerp,
    );
    group.current.position.y = reduceMotion
      ? 0
      : Math.sin(t * 0.7) * 0.12 + scroll.current * 0.7;
    group.current.position.z = reduceMotion
      ? 0
      : Math.sin(t * 0.45) * 0.08;
  });

  return (
    <group ref={group} position={[0, 0, 0]} scale={1.18}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.115, 0.115, 2.25, 48]} />
        <ChromeMaterial />
      </mesh>

      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.138, 0.138, 0.96, 48]} />
        <meshStandardMaterial
          color="#141412"
          metalness={0.12}
          roughness={0.92}
        />
      </mesh>

      {[-0.54, -0.44, -0.34, -0.24, 0.24, 0.34, 0.44, 0.54].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.132, 0.007, 8, 40]} />
          <ChromeMaterial tint="#bdbdb5" />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 40]} />
            <DarkSteelMaterial />
          </mesh>
          <Plate x={side * 0.82} radius={0.94} thickness={0.23} />
          <Plate x={side * 1.06} radius={0.8} thickness={0.19} />
          <Plate x={side * 1.25} radius={0.62} thickness={0.17} />
          <Plate
            x={side * 1.4}
            radius={0.3}
            thickness={0.14}
            accent
          />
          <mesh
            position={[side * 1.13, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <torusGeometry args={[0.69, 0.013, 10, 90]} />
            <AcidMaterial />
          </mesh>
          <mesh
            position={[side * 0.84, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <torusGeometry args={[0.86, 0.008, 8, 80]} />
            <meshStandardMaterial
              color="#0a0a09"
              metalness={0.9}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
