import SceneCanvas from '../SceneCanvas';
import ProductModel from '../parts/ProductModel';
import Spin from '../parts/Spin';
import { Ring } from '../parts/Shield';

export default function ShowcaseScene({ active, art, hue, onOpen }) {
  return (
    <SceneCanvas active={active} position={[0, 0.9, 4.6]} target={[0, -0.1, 0]} fov={36}>
      <Spin key={art + hue} drag speed={0.5}>
        <group onDoubleClick={onOpen}><ProductModel art={art} hue={hue} /></group>
      </Spin>
      <Ring radius={1.15} y={-1.15} color={`hsl(${hue}, 80%, 65%)`} />
    </SceneCanvas>
  );
}
