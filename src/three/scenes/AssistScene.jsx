/** The assistant orb beside the selected product. It stirs when the user types. */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import ProductModel from '../parts/ProductModel';
import Shield from '../parts/Shield';
import Spin from '../parts/Spin';

function Orb({ typed, busy }) {
  const mesh = useRef(), material = useRef(), rings = useRef();
  const energy = useRef(0), last = useRef(typed);
  useFrame((_, delta) => {
    if (typed !== last.current) { last.current = typed; energy.current = 1; }
    energy.current = ease(energy.current, busy ? 0.9 : 0, delta, 2);
    const still = reducedMotion();
    material.current.distort = still ? 0 : 0.22 + energy.current * 0.35;
    material.current.speed = still ? 0 : 1.5 + energy.current * 4;
    mesh.current.scale.setScalar(1 + energy.current * 0.09);
    if (!still) rings.current.rotation.z += delta * (0.3 + energy.current * 2);
  });
  return (
    <group position={[-1.55, 0, 0]}>
      <mesh ref={mesh}><icosahedronGeometry args={[0.78, 24]} /><MeshDistortMaterial ref={material} color="#7c63ff" emissive="#3926b8" emissiveIntensity={0.9} roughness={0.15} metalness={0.3} /></mesh>
      <group ref={rings} rotation={[1.2, 0.2, 0]}>
        {[1.08, 1.24].map((r, i) => <mesh key={r} rotation={[i * 0.5, 0, i * 2]}><torusGeometry args={[r, 0.012, 8, 80, Math.PI * 1.6]} /><meshBasicMaterial color={i ? '#2de2c5' : '#8fa8ff'} /></mesh>)}
      </group>
    </group>
  );
}

export default function AssistScene({ active, art, hue, typed, busy, shield = 'idle', hasProduct }) {
  return (
    <SceneCanvas active={active} position={[0, 0.5, 5]} target={[0, 0, 0]}>
      <Orb typed={typed} busy={busy} />
      {hasProduct && <group position={[1.55, 0, 0]}>
        <Spin speed={0.5} scale={0.82}><ProductModel art={art} hue={hue} /></Spin>
        <Shield state={shield} radius={1.12} />
      </group>}
    </SceneCanvas>
  );
}
