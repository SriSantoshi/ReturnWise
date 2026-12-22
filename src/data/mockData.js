import { offset, addDays, addMonths } from '../utils/dates';

/* All brands, retailers and service centres here are fictional sample data.
   Dates are relative to today so countdowns always have something to show. */

const POLICY = {
  electronics: { covers: ['Manufacturing defects in parts and workmanship', 'Faults that appear in normal use', 'Battery failure as defined by the maker'], excludes: ['Accidental drops and cracked screens', 'Water or liquid damage', 'Repairs by unauthorised technicians', 'Cosmetic wear'] },
  appliance: { covers: ['Motor, compressor and electrical faults', 'Manufacturing defects', 'Parts and labour at authorised centres'], excludes: ['Damage from voltage surges', 'Water damage to electronics', 'Physical damage', 'Commercial use'] },
  lifestyle: { covers: ['Stitching, zip and hardware defects', 'Material faults in normal use'], excludes: ['Normal wear and tear', 'Physical or water damage beyond the care label', 'Alterations'] },
};

const make = (id, name, brand, model, category, art, hue, retailer, age, price, windowDays, months, extra = {}) => {
  const purchaseDate = offset(-age);
  const deliveredDate = addDays(purchaseDate, 2);
  const policyKey = category === 'Appliances' ? 'appliance' : ['Clothing', 'Accessories'].includes(category) ? 'lifestyle' : 'electronics';
  return {
    id, name, brand, model, category, art, hue, retailer, price, purchaseDate, deliveredDate,
    returnDeadline: addDays(deliveredDate, windowDays),
    warrantyStart: deliveredDate,
    warrantyEnd: addMonths(deliveredDate, months),
    serial: `${brand.slice(0, 2).toUpperCase()}${id.slice(1)}-${(price * 7).toString(36).toUpperCase()}`,
    returnStatus: null,
    invoice: { number: `INV-${20400 + Number(id.slice(1)) * 37}`, fileName: null, url: null },
    policy: POLICY[policyKey],
    ...extra,
  };
};

export const seedPurchases = [
  make('p1', 'Halo X5 smartphone', 'Auron', 'HX5 256 GB', 'Smartphones', 'phone', 235, 'Cartnest', 5, 54999, 10, 12),
  make('p2', 'Studio wireless headphones', 'Kavi Audio', 'KA-900 ANC', 'Headphones', 'headphones', 265, 'Voltbay', 7, 12490, 7, 12),
  make('p3', 'Featherbook 14 laptop', 'Nimbus', 'FB14 2026', 'Laptops', 'laptop', 205, 'Voltbay', 3, 78990, 14, 24),
  make('p4', 'Trail shell jacket', 'Northpeak', 'Monsoon M', 'Clothing', 'jacket', 165, 'Threadline', 9, 4299, 15, 6),
  make('p5', 'Orbit smartwatch', 'Auron', 'Orbit 3', 'Accessories', 'watch', 185, 'Cartnest', 16, 15999, 10, 12, { returnStatus: 'picked_up' }),
  make('p6', 'Crisp air fryer', 'Hearth', 'AF-45 4.5 L', 'Appliances', 'fryer', 25, 'HomeMart', 14, 6499, 10, 24, { returnStatus: 'refund_processing' }),
  make('p7', 'Aqua front-load washer', 'Hearth', 'WM-80F 8 kg', 'Appliances', 'washer', 195, 'HomeMart', 338, 33990, 10, 12),
  make('p8', 'Metro commuter backpack', 'Northpeak', 'Metro 24L', 'Accessories', 'backpack', 40, 'Threadline', 75, 2799, 15, 12),
  make('p9', 'Pulse Buds earphones', 'Kavi Audio', 'PB-2', 'Headphones', 'buds', 320, 'Cartnest', 420, 3999, 7, 12),
  make('p10', 'Nova 11 smartphone', 'Auron', 'N11 128 GB', 'Smartphones', 'phone', 350, 'Voltbay', 345, 27999, 7, 12),
  make('p11', 'Keystone mechanical keyboard', 'Nimbus', 'KS-75', 'Accessories', 'keyboard', 280, 'Cartnest', 40, 6999, 10, 12, { returnStatus: 'refunded' }),
  make('p12', 'Breeze tower fan', 'Hearth', 'TF-90', 'Appliances', 'fan', 175, 'HomeMart', 5, 5490, 10, 24, { returnStatus: 'requested', invoice: null }),
];

export const seedRepairs = [
  { id: 'r1', productId: 'p7', date: offset(-120), centre: 'Hearth Care, Vijayawada', issue: 'Drum made a grinding noise during spin', cost: 0, status: 'Completed' },
  { id: 'r2', productId: 'p10', date: offset(-64), centre: 'Auron Service Point, Guntur', issue: 'Charging port stopped working', cost: 850, status: 'Completed' },
  { id: 'r3', productId: 'p9', date: offset(-6), centre: 'Kavi Audio Lab, Hyderabad', issue: 'Left earbud not charging', cost: 450, status: 'In progress' },
  { id: 'r4', productId: 'p7', date: offset(-21), centre: 'Hearth Care, Vijayawada', issue: 'Door lock error before wash cycle', cost: 0, status: 'Completed' },
];

export const categories = ['Smartphones', 'Laptops', 'Headphones', 'Appliances', 'Clothing', 'Accessories'];
export const artByCategory = { Smartphones: 'phone', Laptops: 'laptop', Headphones: 'headphones', Appliances: 'washer', Clothing: 'jacket', Accessories: 'backpack' };
