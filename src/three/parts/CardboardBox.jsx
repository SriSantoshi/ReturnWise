/**
 * A shipping box with four hinged flaps. `motion` is a ref: { open: 0..1, close: 0..1 }.
 * Reading a ref each frame animates the flaps without re-rendering React.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export const BOX = { w: 2.4, h: 1.2, d: 1.8 };
const Card = ({ shade = '#b9824a' }) => <meshStandardMaterial color={shade} roughness={0.9} />;
const Panel = ({ size, at, shade }) => <mesh position={at}><boxGeometry args={size} /><Card shade={shade} /></mesh>;

export default function CardboardBox({ motion, children, ...props }) {
  const { w, h, d } = BOX;
  const flaps = useRef([]);
  useFrame(() => {
    const open = motion.current.open * (1 - (motion.current.close || 0));
    const long = open * 2.25;                                  // front and back
    const short = Math.max(0, (open - 0.2) / 0.8) * 2.1;       // sides close first
    const [f, b, l, r] = flaps.current;
    f.rotation.x = long; b.rotation.x = -long; l.rotation.z = short; r.rotation.z = -short;
  });
  const flap = (i) => (node) => { flaps.current[i] = node; };
  return (
    <group {...props}>
      <Panel size={[w, 0.06, d]} at={[0, 0.03, 0]} shade="#8d5f33" />
      <Panel size={[w, h, 0.06]} at={[0, h / 2, d / 2]} shade="#c28b51" />
      <Panel size={[w, h, 0.06]} at={[0, h / 2, -d / 2]} shade="#a9743f" />
      <Panel size={[0.06, h, d]} at={[-w / 2, h / 2, 0]} shade="#96663a" />
      <Panel size={[0.06, h, d]} at={[w / 2, h / 2, 0]} shade="#96663a" />
      <group ref={flap(0)} position={[0, h + 0.03, d / 2]}><Panel size={[w, 0.035, d / 2]} at={[0, 0, -d / 4]} shade="#c9935a" /></group>
      <group ref={flap(1)} position={[0, h + 0.03, -d / 2]}><Panel size={[w, 0.035, d / 2]} at={[0, 0, d / 4]} shade="#c9935a" /></group>
      <group ref={flap(2)} position={[-w / 2, h - 0.02, 0]}><Panel size={[w * 0.28, 0.03, d - 0.08]} at={[w * 0.14, 0, 0]} shade="#b07a44" /></group>
      <group ref={flap(3)} position={[w / 2, h - 0.02, 0]}><Panel size={[w * 0.28, 0.03, d - 0.08]} at={[-w * 0.14, 0, 0]} shade="#b07a44" /></group>
      {children}
    </group>
  );
}
