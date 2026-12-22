import { useId } from 'react';

/** Studio-lit vector product renders. Swap for real photos by setting `image` on a purchase. */
export default function ProductArt({ art, hue = 220, image, alt = '' }) {
  const id = useId().replace(/:/g, '');
  if (image) return <img className="product-art" src={image} alt={alt} />;
  const a = `url(#a${id})`, b = `url(#b${id})`, m = `url(#m${id})`, s = `url(#s${id})`;
  return (
    <svg className="product-art" viewBox="0 0 200 180" role="img" aria-label={alt}>
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 85% 78%)`} /><stop offset=".45" stopColor={`hsl(${hue} 70% 52%)`} /><stop offset="1" stopColor={`hsl(${hue + 25} 65% 22%)`} />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 30% 30%)`} /><stop offset="1" stopColor="#0a0d18" />
        </linearGradient>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d96ab" /><stop offset=".3" stopColor="#f4f6fb" /><stop offset=".65" stopColor="#aab2c6" /><stop offset="1" stopColor="#5a6278" />
        </linearGradient>
        <radialGradient id={`s${id}`}><stop offset="0" stopColor="#000" stopOpacity=".65" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="100" cy="164" rx="70" ry="11" fill={s} />
      {art === 'phone' && <g transform="rotate(-9 100 90)">
        <rect x="66" y="16" width="70" height="142" rx="16" fill={m} />
        <rect x="69" y="19" width="64" height="136" rx="13" fill={b} />
        <path d="M69 120c22-40 46-20 64-62v84a13 13 0 0 1-13 13H82a13 13 0 0 1-13-13z" fill={a} opacity=".9" />
        <rect x="88" y="24" width="26" height="7" rx="3.5" fill="#000" />
        <path d="M74 24l24 0L69 90V32z" fill="#fff" opacity=".09" />
      </g>}
      {art === 'laptop' && <g>
        <rect x="42" y="32" width="116" height="82" rx="8" fill={m} />
        <rect x="47" y="37" width="106" height="72" rx="4" fill={b} />
        <path d="M47 92c30-34 58 6 106-40v53a4 4 0 0 1-4 4H51a4 4 0 0 1-4-4z" fill={a} />
        <path d="M24 122l18-8h116l18 8-4 10H28z" fill={m} /><rect x="24" y="122" width="152" height="8" rx="4" fill={m} />
        <rect x="84" y="122" width="32" height="3.5" rx="1.7" fill="#4b5268" />
      </g>}
      {art === 'headphones' && <g>
        <path d="M46 108V86a54 54 0 0 1 108 0v22" fill="none" stroke={m} strokeWidth="11" strokeLinecap="round" />
        <path d="M52 76a50 50 0 0 1 96 0" fill="none" stroke={a} strokeWidth="6" strokeLinecap="round" />
        {[0, 1].map((i) => <g key={i} transform={i ? 'translate(200 0) scale(-1 1)' : undefined}>
          <rect x="34" y="90" width="34" height="62" rx="16" fill={a} /><rect x="62" y="96" width="14" height="50" rx="7" fill="#151a2b" />
          <ellipse cx="46" cy="112" rx="5" ry="14" fill="#fff" opacity=".22" />
        </g>)}
      </g>}
      {art === 'buds' && <g>
        <rect x="48" y="80" width="104" height="72" rx="34" fill={a} /><path d="M48 112h104" stroke="#000" strokeOpacity=".25" strokeWidth="2" /><circle cx="100" cy="130" r="3" fill="#fff" />
        {[72, 128].map((x) => <g key={x}><rect x={x - 6} y="44" width="12" height="44" rx="6" fill={m} /><circle cx={x} cy="44" r="17" fill={a} /><circle cx={x - 5} cy="38" r="5" fill="#fff" opacity=".4" /></g>)}
      </g>}
      {art === 'watch' && <g transform="rotate(12 100 90)">
        <rect x="76" y="8" width="48" height="52" rx="12" fill={a} /><rect x="76" y="118" width="48" height="50" rx="12" fill={a} />
        <rect x="60" y="46" width="80" height="84" rx="24" fill={m} /><rect x="66" y="52" width="68" height="72" rx="19" fill="#080a12" />
        <circle cx="100" cy="88" r="25" fill="none" stroke="#252c44" strokeWidth="6" /><path d="M100 63a25 25 0 1 1-24 32" fill="none" stroke={a} strokeWidth="6" strokeLinecap="round" />
        <path d="M100 74v15l10 6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><rect x="140" y="72" width="7" height="22" rx="3" fill={m} />
      </g>}
      {art === 'washer' && <g>
        <rect x="46" y="20" width="108" height="140" rx="12" fill={m} /><rect x="46" y="20" width="108" height="30" rx="12" fill="#1b2136" />
        <rect x="56" y="30" width="40" height="10" rx="3" fill={a} /><circle cx="134" cy="35" r="8" fill={m} />
        <circle cx="100" cy="104" r="42" fill="#232a42" /><circle cx="100" cy="104" r="33" fill={b} />
        <path d="M68 108q16-12 32 0t32 0a33 33 0 0 1-64 0z" fill={a} opacity=".85" /><path d="M76 90a28 28 0 0 1 26-14" stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>}
      {art === 'fryer' && <g>
        <path d="M54 56q0-34 46-34t46 34l6 80q1 22-22 22H70q-23 0-22-22z" fill={b} />
        <path d="M54 56q0-34 46-34t46 34l1 12H53z" fill={a} />
        <rect x="56" y="92" width="88" height="52" rx="12" fill="#121729" /><rect x="80" y="104" width="40" height="15" rx="7" fill={m} />
        <circle cx="100" cy="48" r="12" fill="#0b0e19" /><circle cx="100" cy="48" r="7" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
        <path d="M63 60q2-28 27-32" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>}
      {art === 'fan' && <g>
        <rect x="78" y="14" width="44" height="126" rx="22" fill={m} /><rect x="85" y="36" width="30" height="94" rx="14" fill="#151a2c" />
        {Array.from({ length: 11 }, (_, i) => <rect key={i} x="87" y={42 + i * 8} width="26" height="3" rx="1.5" fill={a} />)}
        <circle cx="100" cy="26" r="4" fill={a} /><ellipse cx="100" cy="150" rx="40" ry="11" fill={a} /><rect x="91" y="134" width="18" height="16" fill={m} />
      </g>}
      {art === 'jacket' && <g>
        <path d="M72 28l28 10 28-10 30 18 20 78-26 8-10-44v72H58V88l-10 44-26-8 20-78z" fill={a} />
        <path d="M72 28q28-20 56 0l-28 22z" fill={b} /><path d="M100 50v108" stroke="#0b0e19" strokeWidth="4" /><rect x="97" y="62" width="6" height="12" rx="2" fill={m} />
        <path d="M68 108l22 6M132 108l-22 6M58 148h84" stroke="#000" strokeOpacity=".3" strokeWidth="3" fill="none" />
      </g>}
      {art === 'backpack' && <g>
        <path d="M80 40V28q0-12 20-12t20 12v12" fill="none" stroke={m} strokeWidth="7" />
        <rect x="52" y="34" width="96" height="124" rx="32" fill={a} /><rect x="64" y="92" width="72" height="54" rx="15" fill={b} />
        <path d="M74 104h52" stroke={m} strokeWidth="4" strokeLinecap="round" /><path d="M66 66q34-22 68 0" stroke="#000" strokeOpacity=".3" strokeWidth="4" fill="none" />
        <rect x="88" y="120" width="24" height="10" rx="3" fill="#fff" opacity=".25" />
      </g>}
      {art === 'keyboard' && <g transform="rotate(-10 100 100)">
        <rect x="22" y="66" width="156" height="78" rx="11" fill={b} /><rect x="22" y="134" width="156" height="12" rx="6" fill={a} />
        {Array.from({ length: 36 }, (_, i) => <rect key={i} x={30 + (i % 12) * 12} y={74 + Math.floor(i / 12) * 15} width="10" height="12" rx="3" fill={i % 7 === 0 ? a : m} />)}
        <rect x="60" y="120" width="72" height="10" rx="3" fill={m} />
      </g>}
    </svg>
  );
}
