/** Procedural product models (no downloaded files). Each is about 1.6 units and centred. */
import { RoundedBox } from '@react-three/drei';

const Metal = () => <meshStandardMaterial color="#cfd6e8" metalness={0.75} roughness={0.28} />;
const Dark = () => <meshStandardMaterial color="#111728" metalness={0.4} roughness={0.35} />;
const Paint = ({ hue, light = 55, glow = 0 }) => <meshStandardMaterial color={`hsl(${hue}, 70%, ${light}%)`} emissive={`hsl(${hue}, 80%, 45%)`} emissiveIntensity={glow} metalness={0.25} roughness={0.4} />;

const B = ({ size, at, radius = 0.05, rot, children }) => <RoundedBox args={size} position={at} rotation={rot} radius={radius} smoothness={3}>{children}</RoundedBox>;
const Cyl = ({ r, r2 = r, h, at, rot, children }) => <mesh position={at} rotation={rot}><cylinderGeometry args={[r, r2, h, 36]} />{children}</mesh>;
const Ring = ({ r, tube, at, rot, arc = Math.PI * 2, children }) => <mesh position={at} rotation={rot}><torusGeometry args={[r, tube, 14, 48, arc]} />{children}</mesh>;
const front = [Math.PI / 2, 0, 0];

const MODELS = {
  phone: (hue) => <>
    <B size={[0.78, 1.6, 0.1]} radius={0.045}><Metal /></B>
    <B size={[0.71, 1.52, 0.02]} at={[0, 0, 0.055]} radius={0.008}><Paint hue={hue} light={32} glow={0.45} /></B>
    <B size={[0.24, 0.07, 0.015]} at={[0, 0.66, 0.072]} radius={0.007}><Dark /></B>
    <B size={[0.34, 0.34, 0.04]} at={[-0.16, 0.54, -0.065]} radius={0.018}><Dark /></B>
  </>,
  laptop: (hue) => <group position={[0, -0.05, 0]}>
    <B size={[1.7, 0.08, 1.1]} at={[0, -0.45, 0.15]} radius={0.035}><Metal /></B>
    <B size={[1.5, 0.01, 0.55]} at={[0, -0.4, 0]} radius={0.004}><Dark /></B>
    <group position={[0, -0.42, -0.4]} rotation={[-0.22, 0, 0]}>
      <B size={[1.7, 1.06, 0.06]} at={[0, 0.54, 0]} radius={0.028}><Metal /></B>
      <B size={[1.58, 0.94, 0.01]} at={[0, 0.54, 0.035]} radius={0.004}><Paint hue={hue} light={34} glow={0.5} /></B>
    </group>
  </group>,
  headphones: (hue) => <group position={[0, -0.12, 0]}>
    <Ring r={0.66} tube={0.08} at={[0, 0.1, 0]} arc={Math.PI}><Metal /></Ring>
    {[-1, 1].map((s) => <group key={s} position={[s * 0.66, -0.14, 0]}>
      <Cyl r={0.33} h={0.3} rot={[0, 0, Math.PI / 2]}><Paint hue={hue} /></Cyl>
      <Ring r={0.23} tube={0.09} at={[-s * 0.17, 0, 0]} rot={[0, Math.PI / 2, 0]}><Dark /></Ring>
    </group>)}
  </group>,
  buds: (hue) => <>
    <B size={[1.2, 0.7, 0.55]} at={[0, -0.35, 0]} radius={0.26}><Paint hue={hue} /></B>
    {[-0.3, 0.3].map((x) => <group key={x} position={[x, 0.3, 0]}>
      <mesh><sphereGeometry args={[0.2, 24, 24]} /><Paint hue={hue} light={70} /></mesh>
      <Cyl r={0.065} h={0.5} at={[0, -0.26, 0]}><Metal /></Cyl>
    </group>)}
  </>,
  watch: (hue) => <>
    <B size={[0.55, 1.75, 0.08]} radius={0.035}><Paint hue={hue} /></B>
    <B size={[0.9, 0.95, 0.24]} at={[0, 0, 0.05]} radius={0.11}><Metal /></B>
    <B size={[0.74, 0.79, 0.02]} at={[0, 0, 0.175]} radius={0.008}><Dark /></B>
    <Ring r={0.25} tube={0.035} at={[0, 0, 0.19]} arc={Math.PI * 1.6}><Paint hue={hue} light={60} glow={1} /></Ring>
    <Cyl r={0.07} h={0.14} at={[0.5, 0.1, 0.05]} rot={[0, 0, Math.PI / 2]}><Metal /></Cyl>
  </>,
  washer: (hue) => <>
    <B size={[1.3, 1.6, 1]} radius={0.08}><Metal /></B>
    <B size={[1.18, 0.26, 0.02]} at={[0, 0.6, 0.5]} radius={0.008}><Dark /></B>
    <Cyl r={0.08} h={0.08} at={[0.35, 0.6, 0.53]} rot={front}><Metal /></Cyl>
    <Ring r={0.42} tube={0.08} at={[0, -0.12, 0.52]}><Dark /></Ring>
    <Cyl r={0.36} h={0.04} at={[0, -0.12, 0.5]} rot={front}><Paint hue={hue} light={40} glow={0.35} /></Cyl>
  </>,
  fryer: (hue) => <>
    <Cyl r={0.56} r2={0.68} h={1.35} at={[0, -0.08, 0]}><Dark /></Cyl>
    <mesh position={[0, 0.59, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.56, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><Paint hue={hue} /></mesh>
    <B size={[0.85, 0.5, 0.2]} at={[0, -0.3, 0.6]} radius={0.08}><Dark /></B>
    <B size={[0.38, 0.13, 0.16]} at={[0, -0.22, 0.76]} radius={0.06}><Metal /></B>
    <Ring r={0.13} tube={0.025} at={[0, 0.35, 0.6]}><Paint hue={hue} glow={1} /></Ring>
  </>,
  fan: (hue) => <>
    <Cyl r={0.5} r2={0.55} h={0.12} at={[0, -0.78, 0]}><Paint hue={hue} /></Cyl>
    <B size={[0.55, 1.45, 0.45]} at={[0, 0.03, 0]} radius={0.22}><Metal /></B>
    {Array.from({ length: 10 }, (_, i) => <B key={i} size={[0.36, 0.04, 0.03]} at={[0, -0.45 + i * 0.11, 0.23]} radius={0.012}><Paint hue={hue} glow={0.6} /></B>)}
  </>,
  jacket: (hue) => <>
    <B size={[0.95, 1.3, 0.3]} at={[0, -0.1, 0]} radius={0.12}><Paint hue={hue} /></B>
    {[-1, 1].map((s) => <B key={s} size={[0.3, 1.1, 0.24]} at={[s * 0.66, -0.06, 0]} rot={[0, 0, s * 0.3]} radius={0.11}><Paint hue={hue} light={48} /></B>)}
    <Ring r={0.25} tube={0.09} at={[0, 0.58, 0]} rot={front}><Dark /></Ring>
    <B size={[0.04, 1.2, 0.02]} at={[0, -0.12, 0.16]} radius={0.008}><Metal /></B>
  </>,
  backpack: (hue) => <>
    <Ring r={0.24} tube={0.05} at={[0, 0.62, 0]} arc={Math.PI}><Metal /></Ring>
    <B size={[1.05, 1.4, 0.55]} at={[0, -0.08, 0]} radius={0.25}><Paint hue={hue} /></B>
    <B size={[0.78, 0.6, 0.2]} at={[0, -0.36, 0.3]} radius={0.09}><Paint hue={hue} light={30} /></B>
    <B size={[0.55, 0.04, 0.03]} at={[0, -0.22, 0.41]} radius={0.012}><Metal /></B>
  </>,
  keyboard: (hue) => <group rotation={[0.9, 0, 0]}>
    <B size={[1.8, 0.14, 0.75]} radius={0.06}><Dark /></B>
    {Array.from({ length: 36 }, (_, i) => <B key={i} size={[0.11, 0.08, 0.12]} at={[-0.75 + (i % 12) * 0.136, 0.1, -0.22 + Math.floor(i / 12) * 0.18]} radius={0.02}>{i % 7 ? <Metal /> : <Paint hue={hue} glow={0.5} />}</B>)}
  </group>,
};

export default function ProductModel({ art, hue = 220, ...props }) {
  return <group {...props}>{(MODELS[art] || MODELS.backpack)(hue)}</group>;
}
