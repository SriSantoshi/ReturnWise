/** A parcel whose surroundings change with the selected stage of its life. */
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import CardboardBox from '../parts/CardboardBox';
import ProductModel from '../parts/ProductModel';
import Shield, { Ring } from '../parts/Shield';

const NODES = [-3.2, -1.6, 0, 1.6, 3.2];

function World({ stage, art, hue, done, windowLeft, shieldState, onStage }) {
  const [hover, setHover] = useState(false);
  const motion = useRef({ open: 0, close: 0 });
  const box = useRef(), product = useRef(), tool = useRef(), clock3d = useRef();

  useFrame(({ clock }, delta) => {
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    const openness = [0, 0.95, 0.65, 0.95, 0.95][stage];
    motion.current.open = ease(motion.current.open, Math.min(1, openness + (hover ? 0.15 : 0)), delta, 4);
    box.current.rotation.y = ease(box.current.rotation.y, -0.45 + Math.sin(t * 0.5) * 0.18 + (hover ? 0.35 : 0), delta, 3);
    box.current.position.y = -0.85 + Math.sin(t * 1.3) * 0.07;
    const out = stage >= 2;
    product.current.position.y = ease(product.current.position.y, out ? 1.05 : stage === 1 ? 0.15 : -0.3, delta, 3);
    product.current.scale.setScalar(ease(product.current.scale.x, stage === 0 ? 0.01 : out ? 0.82 : 0.65, delta, 4));
    product.current.rotation.y = t * 0.6;
    tool.current.visible = stage === 4;
    tool.current.position.set(Math.cos(t * 1.6) * 1.25, 0.9, Math.sin(t * 1.6) * 0.9);
    tool.current.rotation.z = -0.7 + Math.sin(t * 8) * 0.3;
    clock3d.current.visible = stage === 2;
    clock3d.current.rotation.y = Math.sin(t) * 0.15;
  });

  return (
    <>
      <group ref={box} scale={0.82} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)} onClick={() => onStage((stage + 1) % 5)}>
        <CardboardBox motion={motion}>
          <mesh position={[0, 0.6, 0.94]}><planeGeometry args={[0.9, 0.5]} /><meshBasicMaterial color="#f3f1ea" /></mesh>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[-0.26 + i * 0.085, 0.53, 0.945]}><planeGeometry args={[i % 3 ? 0.025 : 0.05, 0.18]} /><meshBasicMaterial color="#151a2b" /></mesh>)}
        </CardboardBox>
      </group>
      <group ref={product} position={[0, -0.3, 0]} scale={0.01}><ProductModel art={art} hue={hue} /></group>
      {stage === 3 && <group position={[0, 1.05, 0]}><Shield state={shieldState} radius={1.05} /></group>}
      <group ref={clock3d} position={[0, 1.05, -0.2]}><Ring radius={1.15} fraction={windowLeft} color="#ffb547" y={0} /><group rotation={[Math.PI / 2, 0, 0]} /></group>
      <group ref={tool}>
        <mesh><boxGeometry args={[0.11, 0.65, 0.09]} /><meshStandardMaterial color="#cfd6e8" metalness={0.8} roughness={0.25} /></mesh>
        <mesh position={[0, 0.4, 0]}><torusGeometry args={[0.13, 0.055, 10, 24, Math.PI * 1.5]} /><meshStandardMaterial color="#cfd6e8" metalness={0.8} roughness={0.25} /></mesh>
      </group>
      <group position={[0, -1.25, 1.1]}>
        <mesh><boxGeometry args={[6.4, 0.025, 0.05]} /><meshBasicMaterial color="#26305a" /></mesh>
        {NODES.map((x, i) => (
          <mesh key={x} position={[x, 0, 0]} scale={i === stage ? 1.5 : 1} onClick={() => onStage(i)} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
            <sphereGeometry args={[0.13, 20, 20]} />
            <meshStandardMaterial color={i === stage ? '#8b6cff' : i < done ? '#2de2c5' : '#3a4470'} emissive={i === stage ? '#8b6cff' : '#000000'} emissiveIntensity={0.9} />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function JourneyScene({ active, ...props }) {
  return (
    <SceneCanvas active={active} position={[0, 1.7, 6.6]} target={[0, 0.1, 0]} parallax={0.5}>
      <World {...props} />
    </SceneCanvas>
  );
}
