/**
 * The only 3D file that normal pages import. It does not import Three.js itself, so the
 * 3D libraries download only when a scene is first scrolled into view.
 */
import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import ProductArt from '../components/ProductArt';

const SCENES = {
  hero: lazy(() => import('./scenes/HeroScene')),
  journey: lazy(() => import('./scenes/JourneyScene')),
  showcase: lazy(() => import('./scenes/ShowcaseScene')),
  return: lazy(() => import('./scenes/ReturnScene')),
  refund: lazy(() => import('./scenes/RefundScene')),
  shield: lazy(() => import('./scenes/ShieldScene')),
  assist: lazy(() => import('./scenes/AssistScene')),
  vault: lazy(() => import('./scenes/VaultScene')),
  scanner: lazy(() => import('./scenes/ScannerScene')),
  workshop: lazy(() => import('./scenes/WorkshopScene')),
};

let webgl;
export function hasWebGL() {
  if (webgl === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webgl = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { webgl = false; }
  }
  return webgl;
}

/** If a scene crashes or fails to download, show the fallback instead of a blank page. */
class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const Static = ({ art, hue, note }) => (
  <div className="s3d-static"><ProductArt art={art} hue={hue} alt="" />{note && <span>{note}</span>}</div>
);

export default function Stage3D({ scene, label, className = '', fallback, art = 'backpack', hue = 225, ...props }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setActive(e.isIntersecting); if (e.isIntersecting) setSeen(true); }, { rootMargin: '80px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const Scene = SCENES[scene];
  const still = fallback ?? <Static art={art} hue={hue} note="3D view isn’t available on this device." />;
  return (
    <div ref={ref} className={`s3d ${className}`} role="img" aria-label={label}>
      {!hasWebGL() ? still : seen && (
        <Safe fallback={still}>
          <Suspense fallback={fallback ?? <div className="s3d-loading"><i />Loading 3D view</div>}>
            <Scene active={active} art={art} hue={hue} {...props} />
          </Suspense>
        </Safe>
      )}
    </div>
  );
}
