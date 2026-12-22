/** A payment token. Its motion follows the refund record: waiting, moving, failed or done. */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import { coinFace, useCanvasTexture } from '../parts/textures';

const LOOK = {
  pending: { coin: '#5b6ab8', ring: '#8b94c0', speed: 0.25, symbol: '₹' },
  processing: { coin: '#7b5cf0', ring: '#b09bff', speed: 1.6, symbol: '₹' },
  approved: { coin: '#2f6be0', ring: '#7fa2ff', speed: 2.6, symbol: '₹' },
  failed: { coin: '#b13a4a', ring: '#ff6b7a', speed: 0, symbol: '!' },
  completed: { coin: '#0f9c84', ring: '#2de2c5', speed: 0.4, symbol: '✓' },
};

function Token({ state, pick }) {
  const look = LOOK[state];
  const coin = useRef(), arrows = useRef(), flip = useRef(0);
  const face = useCanvasTexture(256, 256, coinFace(look.symbol, look.coin), [state]);
  useEffect(() => { flip.current = reducedMotion() ? 0 : Math.PI * 2; }, [pick, state]); // a flip for each selection
  useFrame(({ clock }, delta) => {
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    flip.current = ease(flip.current, 0, delta, 3);
    coin.current.rotation.y = flip.current + Math.sin(t * 1.2) * 0.45;
    coin.current.position.x = state === 'failed' && !reducedMotion() ? Math.sin(t * 22) * 0.04 * Math.max(0, Math.sin(t * 2)) : 0;
    coin.current.position.y = Math.sin(t * 1.5) * 0.07;
    arrows.current.rotation.z -= delta * (reducedMotion() ? 0 : look.speed);
  });
  return (
    <>
      <group ref={coin}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.95, 0.95, 0.2, 64]} /><meshStandardMaterial color={look.coin} metalness={0.7} roughness={0.25} /></mesh>
        <mesh><torusGeometry args={[0.95, 0.09, 16, 64]} /><meshStandardMaterial color="#ffd988" metalness={0.8} roughness={0.25} /></mesh>
        {[1, -1].map((s) => <mesh key={s} position={[0, 0, s * 0.105]} rotation={[0, s < 0 ? Math.PI : 0, 0]}><circleGeometry args={[0.82, 48]} /><meshBasicMaterial map={face} toneMapped={false} /></mesh>)}
      </group>
      <group ref={arrows}>
        {[0, Math.PI].map((a) => (
          <group key={a} rotation={[0, 0, a]}>
            <mesh rotation={[0, 0, 0.25]}><torusGeometry args={[1.45, 0.05, 10, 64, state === 'completed' ? Math.PI : Math.PI * 0.75]} /><meshBasicMaterial color={look.ring} /></mesh>
            {state !== 'completed' && <mesh position={[1.45 * Math.cos(0.25), 1.45 * Math.sin(0.25), 0]} rotation={[0, 0, Math.PI + 0.25]}><coneGeometry args={[0.16, 0.34, 18]} /><meshBasicMaterial color={look.ring} side={THREE.DoubleSide} /></mesh>}
          </group>
        ))}
      </group>
    </>
  );
}

export default function RefundScene({ active, state = 'pending', pick }) {
  return <SceneCanvas active={active} position={[0, 0.4, 5.2]} target={[0, 0, 0]}><Token state={state} pick={pick} /></SceneCanvas>;
}
