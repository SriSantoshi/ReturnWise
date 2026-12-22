/** A see-through protection shield. It shows recorded dates or a preliminary check only. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ease, reducedMotion } from '../SceneCanvas';

export const SHIELD_LOOK = {
  active: { color: '#2de2c5', power: 1, pulse: 1.6, size: 1 },
  expiring: { color: '#ffb547', power: 0.95, pulse: 4.5, size: 1 },
  expired: { color: '#7b839c', power: 0.22, pulse: 0, size: 0.9 },
  void: { color: '#7b839c', power: 0.18, pulse: 0, size: 0.9 },
  excluded: { color: '#ff6b7a', power: 0.28, pulse: 0, size: 0.9 },
  scanning: { color: '#9d86ff', power: 0.8, pulse: 3, size: 1 },
  idle: { color: '#5c7cff', power: 0.4, pulse: 0.8, size: 0.95 },
};

// Glows at the edges and stays clear in the middle, so the product remains visible.
const vertex = `varying vec3 n; varying vec3 v;
void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix*normal); v = -p.xyz; gl_Position = projectionMatrix*p; }`;
const fragment = `uniform vec3 color; uniform float power; varying vec3 n; varying vec3 v;
void main(){ float rim = pow(1.0 - abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(color, (rim*0.95 + 0.05)*power);
#include <colorspace_fragment>
}`;

export default function Shield({ state = 'active', radius = 1.45 }) {
  const look = SHIELD_LOOK[state] || SHIELD_LOOK.idle;
  const group = useRef(), lattice = useRef(), scan = useRef();
  const uniforms = useMemo(() => ({ color: { value: new THREE.Color('#2de2c5') }, power: { value: 0 } }), []);
  const goal = useMemo(() => new THREE.Color(look.color), [look.color]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const wave = reducedMotion() || !look.pulse ? 0 : Math.sin(t * look.pulse);
    uniforms.color.value.lerp(goal, reducedMotion() ? 1 : Math.min(1, delta * 4));
    uniforms.power.value = ease(uniforms.power.value, look.power * (1 + wave * 0.18), delta, 4);
    group.current.scale.setScalar(ease(group.current.scale.x, look.size * (1 + wave * 0.012), delta, 4));
    lattice.current.color.copy(uniforms.color.value);
    lattice.current.opacity = uniforms.power.value * 0.22;
    if (scan.current) { scan.current.position.y = Math.sin(t * 2) * radius * 0.85; scan.current.scale.setScalar(Math.max(0.2, Math.cos(Math.asin(Math.sin(t * 2) * 0.85)))); }
    if (!reducedMotion() && look.pulse) group.current.rotation.y += delta * 0.2;
  });

  return (
    <group ref={group}>
      <mesh><sphereGeometry args={[radius, 48, 48]} /><shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh><icosahedronGeometry args={[radius * 1.015, 2]} /><meshBasicMaterial ref={lattice} wireframe transparent depthWrite={false} /></mesh>
      {state === 'scanning' && <mesh ref={scan} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius, 0.025, 8, 64]} /><meshBasicMaterial color="#d8ccff" /></mesh>}
    </group>
  );
}

/** A glowing floor ring, optionally partial to show how much time is left. */
export function Ring({ radius = 1.6, fraction = 1, color = '#4c7dff', y = -1.25 }) {
  return (
    <group position={[0, y, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
      <mesh><torusGeometry args={[radius, 0.015, 8, 96]} /><meshBasicMaterial color="#2a3456" /></mesh>
      {fraction > 0 && <mesh><torusGeometry args={[radius, 0.045, 10, 96, Math.PI * 2 * Math.min(1, fraction)]} /><meshBasicMaterial color={color} /></mesh>}
    </group>
  );
}
