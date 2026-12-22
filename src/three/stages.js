/** Packaging stages, kept apart from Three.js so the page can use them cheaply. */
export const STAGES = [
  { key: 'idle', hint: 'Choose a product, then start a return to open the box.' },
  { key: 'opened', button: 'Start Return', done: 'Box open', hint: 'The box is open. Pack your product.' },
  { key: 'packed', button: 'Pack Product', done: 'Product packed', hint: 'Bubble wrap in, product in. Seal the package.' },
  { key: 'sealed', button: 'Seal Package', done: 'Package sealed', hint: 'Flaps closed and taped. Generate a practice label.' },
  { key: 'labelled', button: 'Generate Return Label', done: 'Practice label added', hint: 'Label on. Track the return to see the route.' },
  { key: 'tracking', button: 'Track Return', done: 'Showing the route', hint: 'The parcel sits at the status recorded in ReturnWise.' },
];
