import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { reducedMotion } from '../SceneCanvas';

/** Turns its children slowly. With `drag`, the user can spin them by dragging sideways. */
export default function Spin({ children, speed = 0.35, drag = false, ...props }) {
  const ref = useRef();
  const last = useRef(null);
  const el = useThree((s) => s.gl.domElement);
  useEffect(() => {
    if (!drag) return undefined;
    el.style.cursor = 'grab';
    const down = (e) => { last.current = e.clientX; el.setPointerCapture(e.pointerId); };
    const move = (e) => { if (last.current === null) return; ref.current.rotation.y += (e.clientX - last.current) * 0.012; last.current = e.clientX; };
    const up = () => { last.current = null; };
    const events = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
    events.forEach(([n, f]) => el.addEventListener(n, f));
    return () => events.forEach(([n, f]) => el.removeEventListener(n, f));
  }, [drag, el]);
  useFrame((_, delta) => { if (last.current === null && !reducedMotion()) ref.current.rotation.y += delta * speed; });
  return <group ref={ref} {...props}>{children}</group>;
}
