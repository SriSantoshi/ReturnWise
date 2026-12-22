/** A floating invoice with a scan light. Raising `deposit` files it into the vault. */
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import { paper, useCanvasTexture } from '../parts/textures';

function Vault({ lines, deposit }) {
  const doc = useRef(), laser = useRef(), door = useRef(), wheel = useRef(), flight = useRef(1);
  const texture = useCanvasTexture(420, 560, paper('Invoice', lines, 'SAMPLE PREVIEW'), [lines.join('|')]);
  useEffect(() => { if (deposit && !reducedMotion()) flight.current = 0; }, [deposit]);
  useFrame(({ clock }, delta) => {
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    flight.current = Math.min(1, flight.current + delta / 2.2);
    const f = flight.current;
    const go = f < 1 ? Math.min(1, f / 0.65) : 0;          // fly in, then a fresh sheet returns
    const smooth = go * go * (3 - 2 * go);
    doc.current.position.set(-1.5 + smooth * 3.1, Math.sin(t * 1.3) * 0.08 * (1 - smooth) + Math.sin(smooth * Math.PI) * 0.6, smooth * 0.2);
    doc.current.scale.setScalar(f > 0.65 && f < 1 ? 0.001 : 1 - smooth * 0.8);
    doc.current.rotation.y = 0.28 + Math.sin(t * 0.6) * 0.1 + smooth * 2.5;
    laser.current.position.y = Math.sin(t * 1.8) * 1.05;
    laser.current.visible = go === 0;
    const open = f < 1 && f > 0.05 && f < 0.75 ? 1 : 0;
    door.current.rotation.y = ease(door.current.rotation.y, -open * 1.9, delta, 7);
    wheel.current.rotation.z = ease(wheel.current.rotation.z, open ? 0 : f < 1 ? 6 : 0, delta, 3);
  });
  const metal = <meshStandardMaterial color="#3a4675" metalness={0.75} roughness={0.3} />;
  return (
    <>
      <group ref={doc}>
        <mesh><boxGeometry args={[1.7, 2.27, 0.03]} /><meshStandardMaterial color="#e9e8e2" /></mesh>
        <mesh position={[0, 0, 0.018]}><planeGeometry args={[1.7, 2.27]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
        <group ref={laser}>
          <mesh position={[0, 0, 0.06]}><boxGeometry args={[1.95, 0.025, 0.02]} /><meshBasicMaterial color="#2de2c5" /></mesh>
          <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.85, 0.3]} /><meshBasicMaterial color="#2de2c5" transparent opacity={0.18} depthWrite={false} /></mesh>
        </group>
      </group>
      <group position={[1.6, 0, -0.3]} rotation={[0, -0.3, 0]}>
        <RoundedBox args={[1.9, 2, 0.9]} radius={0.12}>{metal}</RoundedBox>
        <mesh position={[0, 0, 0.455]}><circleGeometry args={[0.68, 48]} /><meshBasicMaterial color="#070a14" /></mesh>
        <group ref={door} position={[-0.7, 0, 0.5]}>
          <group position={[0.7, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.7, 0.7, 0.12, 48]} />{metal}</mesh>
            <group ref={wheel} position={[0, 0, 0.11]}>
              <mesh><torusGeometry args={[0.28, 0.045, 12, 40]} /><meshStandardMaterial color="#aeb9e8" metalness={0.8} roughness={0.2} /></mesh>
              {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]}><boxGeometry args={[0.6, 0.05, 0.05]} /><meshStandardMaterial color="#aeb9e8" metalness={0.8} roughness={0.2} /></mesh>)}
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export default function VaultScene({ active, lines, deposit }) {
  return <SceneCanvas active={active} position={[0, 0.4, 5.6]} target={[0, 0, 0]}><Vault lines={lines} deposit={deposit} /></SceneCanvas>;
}
