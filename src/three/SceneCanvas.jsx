import { Canvas, useFrame } from '@react-three/fiber';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smoothly moves `current` toward `target`. Jumps straight there when motion is reduced. */
export const ease = (current, target, delta, speed = 5) =>
  reducedMotion() ? target : current + (target - current) * (1 - Math.exp(-speed * delta));

/** Camera that drifts a little with the pointer. */
function Rig({ position, target, parallax }) {
  useFrame(({ camera, pointer, size }, delta) => {
    // Pull the camera back on narrow screens so nothing is cut off.
    const zoom = Math.max(1, 1.25 / (size.width / size.height));
    const sway = reducedMotion() ? 0 : parallax;
    camera.position.x = ease(camera.position.x, position[0] * zoom + pointer.x * sway, delta, 3);
    camera.position.y = ease(camera.position.y, position[1] * zoom + pointer.y * sway * 0.6, delta, 3);
    camera.position.z = ease(camera.position.z, position[2] * zoom, delta, 3);
    camera.lookAt(...target);
  });
  return null;
}

/** Shared canvas, lights and camera. It stops rendering while off screen. */
export default function SceneCanvas({ active, children, position = [0, 1.6, 6], target = [0, 0, 0], fov = 38, parallax = 0.35 }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.6]} camera={{ position, fov }} gl={{ alpha: true, antialias: true }} style={{ touchAction: 'pan-y' }}>
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#c9d4ff', '#1a1030', 0.8]} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <pointLight position={[-4, 2, 2]} color="#8b6cff" intensity={22} />
      <pointLight position={[4, -1, -2]} color="#2de2c5" intensity={16} />
      <Rig position={position} target={target} parallax={parallax} />
      {children}
    </Canvas>
  );
}
