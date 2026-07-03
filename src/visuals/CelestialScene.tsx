import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { EffectsTier, ExperienceStage } from "../content/types";

interface SceneProps {
  stage: ExperienceStage;
  tier: EffectsTier;
  accent?: string;
}

function StarRiver({
  stage,
  tier,
  accent,
}: {
  stage: ExperienceStage;
  tier: EffectsTier;
  accent: string;
}) {
  return (
    <group position={[1.15, 0, -1]} rotation={[0, 0, -0.08]}>
      <FlowingStarLayer
        stage={stage}
        count={tier === "cinematic" ? 1050 : 380}
        seed={217}
        color={accent}
        speed={0.34}
        size={tier === "cinematic" ? 0.033 : 0.027}
        opacity={0.34}
        bandWidth={3.2}
        waveHeight={0.42}
        z={-2.5}
      />
      <FlowingStarLayer
        stage={stage}
        count={tier === "cinematic" ? 720 : 260}
        seed={913}
        color="#efdca6"
        speed={0.58}
        size={tier === "cinematic" ? 0.045 : 0.034}
        opacity={0.5}
        bandWidth={1.75}
        waveHeight={0.62}
        z={-1.1}
      />
      {tier === "cinematic" && (
        <FlowingStarLayer
          stage={stage}
          count={280}
          seed={1531}
          color="#fff3c9"
          speed={0.9}
          size={0.062}
          opacity={0.66}
          bandWidth={0.86}
          waveHeight={0.78}
          z={0.35}
        />
      )}
    </group>
  );
}

interface FlowingStarLayerProps {
  stage: ExperienceStage;
  count: number;
  seed: number;
  color: string;
  speed: number;
  size: number;
  opacity: number;
  bandWidth: number;
  waveHeight: number;
  z: number;
}

function FlowingStarLayer({
  stage,
  count,
  seed: initialSeed,
  color,
  speed,
  size,
  opacity,
  bandWidth,
  waveHeight,
  z,
}: FlowingStarLayerProps) {
  const points = useRef<THREE.Points>(null);
  const geometry = useRef<THREE.BufferGeometry>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const starData = useMemo(() => {
    const values = new Float32Array(count * 3);
    const laneOffsets = new Float32Array(count);
    const phases = new Float32Array(count);
    const velocities = new Float32Array(count);
    let seed = initialSeed;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      const x = random() * 20 - 10;
      laneOffsets[index] = (random() - 0.5) * bandWidth;
      phases[index] = random() * Math.PI * 2;
      velocities[index] = speed * (0.72 + random() * 0.62);
      values[offset] = x;
      values[offset + 1] =
        laneOffsets[index] + Math.sin(x * 0.34 + phases[index]) * waveHeight;
      values[offset + 2] = (random() - 0.5) * 2.4;
    }
    return { values, laneOffsets, phases, velocities };
  }, [bandWidth, count, initialSeed, speed, waveHeight]);

  useFrame((_, delta) => {
    if (!points.current || !geometry.current || !material.current) return;
    const stageSpeed =
      stage === "hero"
        ? 1
        : stage === "divination"
          ? 2.8
          : stage === "result"
            ? 0.62
            : 0.2;
    const positions = geometry.current.attributes.position
      .array as Float32Array;

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      let x =
        positions[offset] + starData.velocities[index] * stageSpeed * delta;
      if (x > 10) x -= 20;
      positions[offset] = x;
      positions[offset + 1] =
        starData.laneOffsets[index] +
        Math.sin(x * 0.34 + starData.phases[index]) * waveHeight;
    }

    geometry.current.attributes.position.needsUpdate = true;
    points.current.rotation.z = Math.sin(Date.now() * 0.000035) * 0.025;
    material.current.opacity = THREE.MathUtils.lerp(
      material.current.opacity,
      stage === "question" || stage === "identity" ? opacity * 0.38 : opacity,
      Math.min(1, delta * 2.5),
    );
  });

  return (
    <points ref={points} position={[0, 0, z]} rotation={[0, -0.08, 0]}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute
          attach="attributes-position"
          args={[starData.values, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function GateRings({ stage }: { stage: ExperienceStage }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    const target = stage === "divination" ? 1.5 : stage === "result" ? 0.65 : 0.16;
    group.current.rotation.z += delta * target;
    group.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.18) * 0.08 - 0.1;
  });

  return (
    <group ref={group} position={[2.9, 0.1, -1.5]} rotation={[0, -0.3, 0]}>
      {[2.2, 2.75, 3.35].map((radius, index) => (
        <mesh
          key={radius}
          rotation={[Math.PI / 2 + index * 0.08, index * 0.12, 0]}
        >
          <torusGeometry args={[radius, 0.008 + index * 0.004, 8, 160]} />
          <meshBasicMaterial
            color={index === 1 ? "#e6d39c" : "#b68b42"}
            transparent
            opacity={0.18 - index * 0.035}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

export function CelestialScene({
  stage,
  tier,
  accent = "#d9bd78",
}: SceneProps) {
  if (tier === "static") return null;
  return (
    <div className="celestial-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 58 }}
        dpr={tier === "cinematic" ? [1, 1.5] : 1}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        }}
      >
        <StarRiver stage={stage} tier={tier} accent={accent} />
        <GateRings stage={stage} />
      </Canvas>
    </div>
  );
}
