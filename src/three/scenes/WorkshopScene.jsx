/** A small repair bench. Tools work while a repair is in progress and rest once it is done. */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import ProductModel from '../parts/ProductModel';

const Steel = () => <meshStandardMaterial color="#cfd6e8" metalness={0.8} roughness={0.25} />;

function Bench({ art, hue, status, pick }) {
  const tool = useRef(), lid = useRef(), item = useRef(), burst = useRef(0);
  useEffect(() => { burst.current = 2.5; }, [pick]); // selecting a record plays its repair once
  useFrame(({ clock }, delta) => {
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    burst.current = Math.max(0, burst.current - delta);
    const working = !reducedMotion() && (status === 'In progress' || burst.current > 0);
    tool.current.position.set(ease(tool.current.position.x, working ? 0.45 : -1.6, delta), ease(tool.current.position.y, working ? 0.75 : -0.35, delta), 0.75);
    tool.current.rotation.z = working ? 0.8 + Math.sin(t * 11) * 0.3 : 1.57;
    lid.current.rotation.x = ease(lid.current.rotation.x, working ? -1.9 : -0.35, delta, 4);
    item.current.rotation.y = -0.3 + Math.sin(t * 0.7) * 0.35 + (working ? Math.sin(t * 22) * 0.025 : 0);
  });
  return (
    <>
      <RoundedBox args={[4.6, 0.2, 2]} position={[0, -0.95, 0]} radius={0.08}><meshStandardMaterial color="#2a355e" metalness={0.4} roughness={0.5} /></RoundedBox>
      <group ref={item} position={[0.7, 0, 0]}><ProductModel art={art} hue={hue} /></group>
      <group position={[-1.3, -0.55, -0.2]} rotation={[0, 0.35, 0]}>
        <RoundedBox args={[1.3, 0.6, 0.7]} radius={0.07}><meshStandardMaterial color="#c2475a" roughness={0.45} metalness={0.3} /></RoundedBox>
        <group ref={lid} position={[0, 0.31, -0.35]}>
          <RoundedBox args={[1.32, 0.14, 0.72]} position={[0, 0.07, 0.35]} radius={0.05}><meshStandardMaterial color="#e05b6e" roughness={0.4} /></RoundedBox>
          <mesh position={[0, 0.17, 0.35]}><torusGeometry args={[0.2, 0.035, 10, 30, Math.PI]} /><Steel /></mesh>
        </group>
      </group>
      <group ref={tool} position={[-1.6, -0.35, 0.75]}>
        <mesh><boxGeometry args={[0.11, 0.8, 0.08]} /><Steel /></mesh>
        <mesh position={[0, 0.48, 0]} rotation={[0, 0, -Math.PI / 4]}><torusGeometry args={[0.13, 0.055, 10, 24, Math.PI * 1.5]} /><Steel /></mesh>
      </group>
      {status === 'Completed' && (
        <group position={[1.75, 0.8, 0.3]}>
          <mesh><sphereGeometry args={[0.27, 24, 24]} /><meshBasicMaterial color="#2de2c5" /></mesh>
          <mesh position={[-0.07, -0.02, 0.27]} rotation={[0, 0, 0.8]}><boxGeometry args={[0.05, 0.15, 0.03]} /><meshBasicMaterial color="#04211c" /></mesh>
          <mesh position={[0.05, 0.02, 0.27]} rotation={[0, 0, -0.65]}><boxGeometry args={[0.05, 0.26, 0.03]} /><meshBasicMaterial color="#04211c" /></mesh>
        </group>
      )}
    </>
  );
}

export default function WorkshopScene({ active, ...props }) {
  return <SceneCanvas active={active} position={[0, 1.3, 5.6]} target={[0, -0.15, 0]}><Bench {...props} /></SceneCanvas>;
}
