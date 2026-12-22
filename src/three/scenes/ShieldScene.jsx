import SceneCanvas from '../SceneCanvas';
import ProductModel from '../parts/ProductModel';
import Spin from '../parts/Spin';
import Shield, { Ring, SHIELD_LOOK } from '../parts/Shield';

export default function ShieldScene({ active, art, hue, state = 'active', fraction = 1 }) {
  return (
    <SceneCanvas active={active} position={[0, 1.1, 5.6]} target={[0, -0.05, 0]}>
      <Spin drag speed={0.4}><ProductModel art={art} hue={hue} /></Spin>
      <Shield state={state} />
      <Ring fraction={fraction} color={SHIELD_LOOK[state].color} y={-1.55} radius={1.35} />
    </SceneCanvas>
  );
}
