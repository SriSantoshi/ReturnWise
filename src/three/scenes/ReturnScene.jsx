/**
 * The packaging sequence. The page sets `stage`; GSAP moves a few numbers toward that
 * stage in order, and every frame reads those numbers to position the objects.
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import SceneCanvas, { ease, reducedMotion } from '../SceneCanvas';
import CardboardBox, { BOX } from '../parts/CardboardBox';
import ProductModel from '../parts/ProductModel';
import { paper, useCanvasTexture } from '../parts/textures';

// Order matters: flaps open, wrap appears, product drops, flaps close, tape, label, travel.
const STEPS = ['open', 'wrap', 'drop', 'close', 'tape', 'label', 'travel'];
const TARGETS = {
  idle:     { open: 0.3, wrap: 0, drop: 0, close: 0, tape: 0, label: 0, travel: 0 },
  opened:   { open: 1, wrap: 0, drop: 0, close: 0, tape: 0, label: 0, travel: 0 },
  packed:   { open: 1, wrap: 1, drop: 1, close: 0, tape: 0, label: 0, travel: 0 },
  sealed:   { open: 1, wrap: 1, drop: 1, close: 1, tape: 1, label: 0, travel: 0 },
  labelled: { open: 1, wrap: 1, drop: 1, close: 1, tape: 1, label: 1, travel: 0 },
  tracking: { open: 1, wrap: 1, drop: 1, close: 1, tape: 1, label: 1, travel: 1 },
};
const STOPS = [-3, -1.5, 0, 1.5, 3];

const bubbles = Array.from({ length: 40 }, (_, i) => [-0.95 + (i % 8) * 0.27, 0.13 + (i % 3) * 0.035, -0.62 + Math.floor(i / 8) * 0.31]);
const crumple = [[-0.85, 0.42, 0.5], [0.85, 0.45, -0.45], [0.8, 0.38, 0.52], [-0.8, 0.4, -0.5]];

function Packing({ stage, art, hue, progress, labelLines, onSettled }) {
  const motion = useRef({ ...TARGETS[stage] });
  const parcel = useRef(), item = useRef(), wrap = useRef(), tape = useRef(), sticker = useRef(), route = useRef(), along = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  const texture = useCanvasTexture(512, 360, paper('Return label', labelLines, 'PRACTICE ONLY. NOT A COURIER LABEL'), [labelLines.join('|')]);

  useEffect(() => {
    const goal = TARGETS[stage];
    const backwards = STEPS.some((k) => goal[k] < motion.current[k]);
    const timeline = gsap.timeline({ onComplete: () => onSettled?.(stage) });
    (backwards ? [...STEPS].reverse() : STEPS).forEach((key) => {
      if (motion.current[key] === goal[key]) return;
      timeline.to(motion.current, { [key]: goal[key], duration: reducedMotion() ? 0.01 : backwards ? 0.22 : key === 'drop' || key === 'travel' ? 1.3 : 0.7, ease: 'power2.inOut', onUpdate: invalidate });
    });
    if (!timeline.getChildren().length) onSettled?.(stage);
    return () => timeline.kill();
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ clock }, delta) => {
    const m = motion.current;
    const idle = reducedMotion() ? 0 : Math.sin(clock.elapsedTime * 1.4);
    // Product: hovers beside the box, then arcs up and settles inside, lying flat.
    const k = m.drop;
    item.current.position.set(THREE.MathUtils.lerp(-2.7, 0, k), THREE.MathUtils.lerp(1.55 + idle * 0.07, 0.55, k) + Math.sin(k * Math.PI) * 1.5, THREE.MathUtils.lerp(0.5, 0, k));
    item.current.rotation.set(-Math.PI / 2 * k, (1 - k) * (0.5 + idle * 0.25), 0);
    item.current.scale.setScalar(THREE.MathUtils.lerp(0.95, 0.7, k));
    item.current.visible = m.close < 0.98;
    wrap.current.visible = m.wrap > 0.01 && m.close < 0.98;
    wrap.current.children.forEach((b, i) => b.scale.setScalar(Math.max(0, Math.min(1, m.wrap * 2 - i / b.parent.children.length))));
    tape.current.visible = m.tape > 0.01;
    tape.current.scale.x = Math.max(0.001, m.tape);
    tape.current.position.x = -BOX.w / 2 * (1 - m.tape);
    sticker.current.visible = m.label > 0.01;
    sticker.current.position.z = BOX.d / 2 + 0.045 + (1 - m.label) * 1.2;
    sticker.current.rotation.z = (1 - m.label) * 0.5;
    // Travel: the sealed parcel shrinks onto the route and sits at the recorded status.
    along.current = ease(along.current, progress, delta, 2);
    const x = THREE.MathUtils.lerp(STOPS[0], STOPS[4], along.current);
    parcel.current.position.set(x * m.travel, THREE.MathUtils.lerp(-0.6, -0.85, m.travel) + Math.abs(idle) * 0.04 * m.travel, m.travel * 0.9);
    parcel.current.scale.setScalar(THREE.MathUtils.lerp(1, 0.38, m.travel));
    parcel.current.rotation.y = -0.35 * (1 - m.travel) + (stage === 'idle' ? idle * 0.06 : 0);
    route.current.visible = m.travel > 0.02;
    route.current.scale.x = Math.max(0.001, m.travel);
  });

  return (
    <>
      <group ref={parcel}>
        <CardboardBox motion={motion}>
          <group ref={wrap}>
            {bubbles.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.13, 14, 14]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.42} roughness={0.1} /></mesh>)}
            {crumple.map((p, i) => <mesh key={`c${i}`} position={p} rotation={[i, i * 2, i]}><icosahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color="#d9c6a5" roughness={1} flatShading /></mesh>)}
          </group>
          <group ref={tape}>
            <mesh position={[0, BOX.h + 0.065, 0]}><boxGeometry args={[BOX.w + 0.02, 0.014, 0.3]} /><meshStandardMaterial color="#7d6bff" emissive="#4c3fd0" emissiveIntensity={0.5} /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * (BOX.w / 2 + 0.04), BOX.h - 0.14, 0]}><boxGeometry args={[0.014, 0.42, 0.3]} /><meshStandardMaterial color="#7d6bff" /></mesh>)}
          </group>
          <mesh ref={sticker} position={[0, 0.6, BOX.d / 2]}><planeGeometry args={[1.35, 0.95]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
        </CardboardBox>
      </group>
      <group ref={item}><ProductModel art={art} hue={hue} /></group>
      <group ref={route} position={[0, -0.92, 0.9]}>
        <mesh><boxGeometry args={[6.4, 0.05, 0.34]} /><meshStandardMaterial color="#1b2650" /></mesh>
        {STOPS.map((x, i) => (
          <mesh key={x} position={[x, 0.05, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.06, 24]} />
            <meshBasicMaterial color={i / 4 <= progress + 0.01 && stage === 'tracking' ? '#2de2c5' : '#4a5680'} />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function ReturnScene({ active, ...props }) {
  return (
    <SceneCanvas active={active} position={[0, 2.6, 6.6]} target={[0, 0.15, 0]} parallax={0.6}>
      <Packing {...props} />
    </SceneCanvas>
  );
}
