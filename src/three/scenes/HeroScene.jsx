/** Landing hero: delivery, then return, then warranty, around one open parcel. */
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import CardboardBox from '../parts/CardboardBox';
import ProductModel from '../parts/ProductModel';
import Shield from '../parts/Shield';
import { paper, useCanvasTexture } from '../parts/textures';

function Story() {
  const [out, setOut] = useState(true);
  const motion = useRef({ open: 0, close: 0 });
  const phone = useRef(), world = useRef();
  const invoice = useCanvasTexture(360, 460, paper('Tax invoice', ['Halo X5   ₹54,999', 'Delivery   ₹0', 'Total   ₹54,999'], 'SAMPLE'), []);
  const label = useCanvasTexture(420, 300, paper('Return label', ['Pickup to seller', 'Practice label'], 'SAMPLE'), []);
  useFrame(({ clock, pointer }, delta) => {
    const t = reducedMotion() ? 0 : clock.elapsedTime;
    motion.current.open = ease(motion.current.open, out ? 1 : 0.15, delta, 2);
    phone.current.position.y = ease(phone.current.position.y, out ? 1.15 + Math.sin(t) * 0.1 : -0.4, delta, 2);
    phone.current.rotation.y = t * 0.45;
    world.current.rotation.y = ease(world.current.rotation.y, reducedMotion() ? 0 : pointer.x * 0.22, delta, 2);
  });
  const float = { speed: reducedMotion() ? 0 : 1.6, rotationIntensity: 0.35, floatIntensity: 0.6 };
  return (
    <group ref={world}>
      <group position={[0, -1.25, 0]} rotation={[0, -0.5, 0]} scale={0.95} onClick={() => setOut(!out)}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
        <CardboardBox motion={motion} />
      </group>
      <group ref={phone} position={[0, -0.4, 0]}><ProductModel art="phone" hue={245} /><Shield state="active" radius={1.12} /></group>
      <Float {...float}><mesh position={[-2.2, 0.9, -0.3]} rotation={[0, 0.45, 0.14]}><planeGeometry args={[1.15, 1.47]} /><meshBasicMaterial map={invoice} side={2} toneMapped={false} /></mesh></Float>
      <Float {...float}><mesh position={[2.15, -0.1, 0.5]} rotation={[0, -0.45, -0.12]}><planeGeometry args={[1.35, 0.96]} /><meshBasicMaterial map={label} side={2} toneMapped={false} /></mesh></Float>
      {[[2.1, 1.7, -0.8, 'headphones', 172], [-2.1, -0.9, 0.3, 'watch', 190]].map(([x, y, z, art, hue]) => <Float key={art} {...float}><group position={[x, y, z]} scale={0.55} rotation={[0.2, -0.5, 0.1]}><ProductModel art={art} hue={hue} /></group></Float>)}
      {[[-1.5, 2.1, -1.5], [2.7, -1.3, -1.2]].map((p, i) => <Float key={i} {...float}><group position={p} scale={0.24} rotation={[0.4, i + 0.6, 0.2]}><CardboardBox motion={{ current: { open: 0, close: 0 } }} /></group></Float>)}
    </group>
  );
}

export default function HeroScene({ active }) {
  return <SceneCanvas active={active} position={[0, 0.9, 7.4]} target={[0, 0.15, 0]} parallax={0.8}><Story /></SceneCanvas>;
}
