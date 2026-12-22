/** Mock barcode scanner: idle → scanning → found → adding. No camera is used. */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import ProductModel from '../parts/ProductModel';
import Spin from '../parts/Spin';

function Scanner({ state, art, hue }) {
  const laser = useRef(), ring = useRef(), item = useRef();
  useFrame(({ clock }, delta) => {
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    const scanning = state === 'scanning';
    laser.current.visible = scanning || state === 'idle';
    laser.current.position.y = Math.sin(t * (scanning ? 6 : 1.4)) * 0.9;
    ring.current.rotation.z += delta * (reducedMotion() ? 0 : scanning ? 3 : 0.4);
    const adding = state === 'adding';
    item.current.position.x = ease(item.current.position.x, adding ? 3.4 : 0, delta, 3);
    item.current.position.y = ease(item.current.position.y, adding ? -1.6 : 0, delta, 3);
    item.current.scale.setScalar(ease(item.current.scale.x, adding ? 0.15 : state === 'found' ? 1 : 0.001, delta, 6));
  });
  const found = state === 'found' || state === 'adding';
  return (
    <>
      <group ref={ring}><mesh><torusGeometry args={[1.35, 0.035, 10, 80, Math.PI * 1.75]} /><meshBasicMaterial color={found ? '#2de2c5' : '#8b6cff'} /></mesh></group>
      {!found && Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[-0.72 + i * 0.09, 0, 0]}><boxGeometry args={[i % 3 ? 0.028 : 0.055, 0.8, 0.03]} /><meshStandardMaterial color="#eef1ff" /></mesh>)}
      <group ref={laser}><mesh position={[0, 0, 0.15]}><boxGeometry args={[2.1, 0.03, 0.03]} /><meshBasicMaterial color="#ff5d73" /></mesh></group>
      <group ref={item} scale={0.001}><Spin speed={1}><ProductModel art={art} hue={hue} /></Spin></group>
    </>
  );
}

export default function ScannerScene({ active, ...props }) {
  return <SceneCanvas active={active} position={[0, 0.3, 4.6]} target={[0, 0, 0]}><Scanner {...props} /></SceneCanvas>;
}
