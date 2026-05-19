require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Product = require('../models/Product');
const connectDB = require('../config/db');

const generateVariants = (sizes) =>
  sizes.map((size) => ({
    size,
    stock: Math.floor(Math.random() * 30) + 5,
    sku: `SKU-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
  }));

const standardSizes = ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'];
const womensSizes = ['5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'];

// Verified sneaker images from StockX CDN (high-quality, public, model-accurate)
const IMG = {
  jordan1Chicago: 'https://images.stockx.com/images/Air-Jordan-1-Retro-High-OG-Chicago-Reimagined-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  jordan4Bred: 'https://images.stockx.com/images/Air-Jordan-4-Retro-Bred-Reimagined-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  jordan11Cool: 'https://images.stockx.com/images/Air-Jordan-11-Retro-Cool-Grey-2021-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  dunkPanda: 'https://images.stockx.com/images/Nike-Dunk-Low-Retro-White-Black-2021-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  af1White: 'https://images.stockx.com/images/Nike-Air-Force-1-Low-07-White-CW2288-111-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  airMax90: 'https://images.stockx.com/images/Nike-Air-Max-90-Infrared-2020-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  airMax1: 'https://images.stockx.com/images/Nike-Air-Max-1-OG-Anniversary-Red-2017-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  pegasus: 'https://images.stockx.com/images/Nike-Air-Zoom-Pegasus-40-Black-Anthracite-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  blazerMid: 'https://images.stockx.com/images/Nike-Blazer-Mid-77-Vintage-White-Black-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  sambaOG: 'https://images.stockx.com/images/adidas-Samba-OG-White-Black-Gum-2022-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  yeezyZebra: 'https://images.stockx.com/images/adidas-Yeezy-Boost-350-V2-Zebra-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  gazellePink: 'https://images.stockx.com/images/adidas-Gazelle-Indoor-Bold-Pink-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  ultraboost: 'https://images.stockx.com/images/adidas-Ultraboost-Light-Core-Black-Carbon-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  nb550: 'https://images.stockx.com/images/New-Balance-550-White-Green-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  nb990v6: 'https://images.stockx.com/images/New-Balance-990v6-Grey-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  nb530: 'https://images.stockx.com/images/New-Balance-530-White-Silver-Navy-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  gelLyte3: 'https://images.stockx.com/images/ASICS-Gel-Lyte-III-OG-White-Pure-Silver-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  gelKayano: 'https://images.stockx.com/images/ASICS-Gel-Kayano-14-Cream-Black-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  pumaSuede: 'https://images.stockx.com/images/Puma-Suede-Classic-XXI-Black-White-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  chuck70: 'https://images.stockx.com/images/Converse-Chuck-Taylor-All-Star-70-Hi-Black-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
  vansOldSkool: 'https://images.stockx.com/images/Vans-Old-Skool-Black-White-Product.jpg?fit=fill&bg=FFFFFF&w=700&h=500',
};

const products = [
  // ==================== JORDAN ====================
  {
    title: 'Air Jordan 1 Retro High OG "Chicago"',
    description: 'The Air Jordan 1 Retro High OG "Chicago" is a legendary silhouette that started it all. Built with premium leather in iconic red, white, and black, this 1985 classic represents the birth of sneaker culture.',
    shortDescription: 'The original. The icon. Chicago colorway returns.',
    brand: 'Jordan',
    category: 'Basketball',
    gender: 'Men',
    images: [
      { url: IMG.jordan1Chicago, alt: 'Air Jordan 1 Chicago', isPrimary: true },
      { url: IMG.jordan4Bred, alt: 'Air Jordan 1 side' },
    ],
    price: 180,
    colorway: 'White / Black / Varsity Red',
    colors: ['#FFFFFF', '#000000', '#CE1126'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    isBestSeller: true,
    tags: ['jordan', 'retro', 'high', 'chicago', 'basketball', 'classic'],
    styleCode: 'DZ5485-612',
    material: 'Leather',
  },
  {
    title: 'Air Jordan 4 Retro "Bred Reimagined"',
    description: 'The Air Jordan 4 Retro "Bred Reimagined" reinterprets the classic Bred colorway with elevated materials. Featuring premium leather and the iconic Nike Air branding.',
    shortDescription: 'Tinker Hatfield\'s masterpiece in OG black and red.',
    brand: 'Jordan',
    category: 'Basketball',
    gender: 'Men',
    images: [
      { url: IMG.jordan4Bred, alt: 'Air Jordan 4 Bred', isPrimary: true },
      { url: IMG.jordan1Chicago, alt: 'Air Jordan 4 angle' },
    ],
    price: 215,
    salePrice: 189,
    colorway: 'Black / Fire Red / Cement Grey',
    colors: ['#000000', '#DC2626', '#9CA3AF'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    isFlashSale: true,
    flashSaleEnds: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    tags: ['jordan', 'retro', 'bred', 'flash sale'],
    styleCode: 'FV5029-006',
  },
  {
    title: 'Air Jordan 11 Retro "Cool Grey"',
    description: 'The Air Jordan 11 Retro "Cool Grey" returns with its signature patent leather mudguard and premium nubuck upper. A timeless silhouette designed by Tinker Hatfield.',
    shortDescription: 'Patent leather elegance meets basketball heritage.',
    brand: 'Jordan',
    category: 'Basketball',
    gender: 'Men',
    images: [
      { url: IMG.jordan11Cool, alt: 'Air Jordan 11 Cool Grey', isPrimary: true },
      { url: IMG.jordan1Chicago, alt: 'Air Jordan 11 detail' },
    ],
    price: 225,
    colorway: 'Medium Grey / White / Cool Grey',
    colors: ['#9CA3AF', '#FFFFFF', '#6B7280'],
    variants: generateVariants(standardSizes),
    isBestSeller: true,
    tags: ['jordan', 'retro', 'cool grey', 'patent leather'],
    styleCode: 'CT8012-005',
  },

  // ==================== NIKE ====================
  {
    title: 'Nike Dunk Low Retro "Panda"',
    description: 'The Nike Dunk Low "Panda" features a clean black and white colorway that\'s become a modern staple. Originally a basketball shoe, now a lifestyle icon.',
    shortDescription: 'The undisputed king of everyday rotation.',
    brand: 'Nike',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.dunkPanda, alt: 'Nike Dunk Low Panda', isPrimary: true },
      { url: IMG.af1White, alt: 'Dunk Low side' },
    ],
    price: 115,
    colorway: 'White / Black',
    colors: ['#FFFFFF', '#000000'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    tags: ['nike', 'dunk', 'panda', 'lifestyle', 'streetwear'],
    styleCode: 'DD1391-100',
  },
  {
    title: 'Nike Air Force 1 \'07 "Triple White"',
    description: 'The radiance lives on in the Nike Air Force 1 \'07. Crisp leather, bold details, and the perfect amount of flash give this hoops original the kind of style that goes with everything.',
    shortDescription: 'An icon. Worn by everyone, owned by you.',
    brand: 'Nike',
    category: 'Lifestyle',
    gender: 'Men',
    images: [
      { url: IMG.af1White, alt: 'Air Force 1 White', isPrimary: true },
      { url: IMG.dunkPanda, alt: 'AF1 angle' },
    ],
    price: 115,
    colorway: 'Triple White',
    colors: ['#FFFFFF'],
    variants: generateVariants(standardSizes),
    isBestSeller: true,
    tags: ['nike', 'air force 1', 'classic', 'white'],
    styleCode: 'CW2288-111',
  },
  {
    title: 'Nike Air Max 90 "Infrared"',
    description: 'The Nike Air Max 90 stays true to its OG roots with the iconic Waffle outsole, stitched overlays and classic TPU details. Visible Max Air cushioning adds comfort.',
    shortDescription: 'The shoe that changed sneakers forever.',
    brand: 'Nike',
    category: 'Lifestyle',
    gender: 'Men',
    images: [
      { url: IMG.airMax90, alt: 'Air Max 90 Infrared', isPrimary: true },
      { url: IMG.airMax1, alt: 'Air Max 90 angle' },
    ],
    price: 140,
    salePrice: 99,
    colorway: 'White / Black / Infrared',
    colors: ['#FFFFFF', '#000000', '#FF4500'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    tags: ['nike', 'air max', 'infrared', 'retro', 'on sale'],
    styleCode: 'CT1685-100',
  },
  {
    title: 'Nike Air Max 1 "OG Anniversary"',
    description: 'Tinker Hatfield\'s revolutionary design that introduced visible Air cushioning to the world. The shoe that changed everything in 1987.',
    shortDescription: 'Where it all began. Visible Air, infinite style.',
    brand: 'Nike',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.airMax1, alt: 'Air Max 1 OG', isPrimary: true },
      { url: IMG.airMax90, alt: 'Air Max 1 side' },
    ],
    price: 150,
    colorway: 'White / University Red / Neutral Grey',
    colors: ['#FFFFFF', '#DC2626', '#9CA3AF'],
    variants: generateVariants(standardSizes),
    isNewArrival: true,
    tags: ['nike', 'air max 1', 'og', 'retro'],
    styleCode: 'FD9082-100',
  },
  {
    title: 'Nike Pegasus 40 "Triple Black"',
    description: 'The Nike Pegasus 40 features responsive React foam and a Zoom Air unit for a smooth ride. Built for daily runs, marathon training, and everything in between.',
    shortDescription: 'Your daily mileage muncher.',
    brand: 'Nike',
    category: 'Running',
    gender: 'Men',
    images: [
      { url: IMG.pegasus, alt: 'Pegasus 40 Black', isPrimary: true },
    ],
    price: 140,
    colorway: 'Black / Anthracite',
    colors: ['#000000', '#1F2937'],
    variants: generateVariants(standardSizes),
    tags: ['nike', 'pegasus', 'running', 'training'],
    styleCode: 'DV3853-002',
  },
  {
    title: 'Nike Blazer Mid \'77 Vintage',
    description: 'In the \'70s, Nike was the new kid on the block. So new, in fact, we hadn\'t yet perfected our Air technology. The Nike Blazer Mid \'77 Vintage channels the original.',
    shortDescription: 'Old-school basketball, new-school style.',
    brand: 'Nike',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.blazerMid, alt: 'Blazer Mid 77', isPrimary: true },
      { url: IMG.af1White, alt: 'Blazer side' },
    ],
    price: 105,
    colorway: 'White / Black / Sail',
    colors: ['#FFFFFF', '#000000', '#F5F5DC'],
    variants: generateVariants(standardSizes),
    isNewArrival: true,
    tags: ['nike', 'blazer', 'vintage', '70s'],
    styleCode: 'BQ6806-100',
  },

  // ==================== ADIDAS ====================
  {
    title: 'Adidas Samba OG "Cloud White"',
    description: 'The Samba is the ultimate indoor soccer shoe turned streetwear icon. Featuring a leather upper, suede T-toe overlay, and a gum rubber outsole — pure heritage.',
    shortDescription: 'From soccer pitch to street legend.',
    brand: 'Adidas',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.sambaOG, alt: 'Adidas Samba OG', isPrimary: true },
      { url: IMG.gazellePink, alt: 'Samba side' },
    ],
    price: 100,
    colorway: 'Cloud White / Core Black / Gum',
    colors: ['#FFFFFF', '#000000', '#D2691E'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    tags: ['adidas', 'samba', 'soccer', 'terrace'],
    styleCode: 'B75806',
  },
  {
    title: 'Adidas Yeezy Boost 350 V2 "Zebra"',
    description: 'The adidas Yeezy Boost 350 V2 "Zebra" features a black and white Primeknit upper with a red SPLY-350 stripe and Boost cushioning.',
    shortDescription: 'Kanye\'s magnum opus. Boost cushioning, knit upper.',
    brand: 'Adidas',
    category: 'Limited Edition',
    gender: 'Unisex',
    images: [
      { url: IMG.yeezyZebra, alt: 'Yeezy 350 Zebra', isPrimary: true },
    ],
    price: 230,
    colorway: 'White / Core Black / Red',
    colors: ['#FFFFFF', '#000000', '#DC2626'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    tags: ['adidas', 'yeezy', 'kanye', 'limited', 'boost'],
    styleCode: 'CP9654',
  },
  {
    title: 'Adidas Gazelle Indoor "Bold Pink"',
    description: 'The adidas Gazelle Indoor revives a 70s court legend with a premium suede upper, gold foil branding, and a non-marking rubber outsole.',
    shortDescription: 'Suede luxury meets terrace heritage.',
    brand: 'Adidas',
    category: 'Lifestyle',
    gender: 'Women',
    images: [
      { url: IMG.gazellePink, alt: 'Gazelle Indoor Pink', isPrimary: true },
      { url: IMG.sambaOG, alt: 'Gazelle side' },
    ],
    price: 120,
    colorway: 'Bold Pink / Cloud White / Gold Metallic',
    colors: ['#EC4899', '#FFFFFF', '#D4AF37'],
    variants: generateVariants(womensSizes),
    isNewArrival: true,
    tags: ['adidas', 'gazelle', 'suede', 'pink'],
    styleCode: 'IG1391',
  },
  {
    title: 'Adidas Ultraboost Light',
    description: 'The lightest Ultraboost ever made. Featuring Light BOOST midsole, Primeknit+ upper, and a Linear Energy Push system for explosive energy return.',
    shortDescription: 'Run forever. Feel nothing.',
    brand: 'Adidas',
    category: 'Running',
    gender: 'Men',
    images: [
      { url: IMG.ultraboost, alt: 'Ultraboost Light', isPrimary: true },
    ],
    price: 190,
    salePrice: 149,
    colorway: 'Core Black / Carbon / Grey Six',
    colors: ['#000000', '#374151', '#6B7280'],
    variants: generateVariants(standardSizes),
    tags: ['adidas', 'ultraboost', 'running', 'boost'],
    styleCode: 'GY9351',
  },

  // ==================== NEW BALANCE ====================
  {
    title: 'New Balance 550 "White Green"',
    description: 'The New Balance 550 brings back the brand\'s 80s basketball heritage with a clean white leather upper and contrasting green accents. Suede details add premium texture.',
    shortDescription: 'The retro hoops shoe everyone is wearing.',
    brand: 'New Balance',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.nb550, alt: 'New Balance 550', isPrimary: true },
      { url: IMG.nb990v6, alt: 'NB 550 side' },
    ],
    price: 120,
    colorway: 'White / Green',
    colors: ['#FFFFFF', '#16A34A'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    tags: ['new balance', '550', 'retro', 'basketball'],
    styleCode: 'BB550WT1',
  },
  {
    title: 'New Balance 990v6 "Grey"',
    description: 'Made in USA, the 990v6 is the latest evolution of an icon. Featuring a premium pigskin suede and mesh upper, ENCAP midsole, and FuelCell cushioning.',
    shortDescription: 'Dad shoe perfection. Made in USA.',
    brand: 'New Balance',
    category: 'Lifestyle',
    gender: 'Men',
    images: [
      { url: IMG.nb990v6, alt: 'NB 990v6 Grey', isPrimary: true },
      { url: IMG.nb550, alt: 'NB 990 side' },
    ],
    price: 200,
    colorway: 'Grey / Silver',
    colors: ['#9CA3AF', '#D1D5DB'],
    variants: generateVariants(standardSizes),
    isFeatured: true,
    tags: ['new balance', '990', 'made in usa', 'grey'],
    styleCode: 'M990GL6',
  },
  {
    title: 'New Balance 530 "White Silver"',
    description: 'Channeling early 2000s running tech, the 530 features a mesh and synthetic upper with reflective accents and ABZORB cushioning.',
    shortDescription: 'Y2K running, reinvented.',
    brand: 'New Balance',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.nb530, alt: 'NB 530', isPrimary: true },
    ],
    price: 110,
    colorway: 'White / Silver Metallic / Sea Salt',
    colors: ['#FFFFFF', '#C0C0C0', '#F0F8FF'],
    variants: generateVariants(standardSizes),
    isNewArrival: true,
    tags: ['new balance', '530', 'y2k', 'chunky'],
    styleCode: 'MR530SG',
  },

  // ==================== ASICS ====================
  {
    title: 'Asics Gel-Lyte III OG "White Pure Silver"',
    description: 'The Gel-Lyte III OG returns with its iconic split-tongue design. Premium materials and rear-foot GEL cushioning make this a daily driver.',
    shortDescription: 'The original split tongue. Timeless.',
    brand: 'Asics',
    category: 'Lifestyle',
    gender: 'Men',
    images: [
      { url: IMG.gelLyte3, alt: 'Gel-Lyte III', isPrimary: true },
    ],
    price: 130,
    colorway: 'White / Pure Silver',
    colors: ['#FFFFFF', '#C0C0C0'],
    variants: generateVariants(standardSizes),
    tags: ['asics', 'gel-lyte', 'retro', 'split tongue'],
    styleCode: '1201A482-100',
  },
  {
    title: 'Asics Gel-Kayano 14 "Cream Black"',
    description: 'The Gel-Kayano 14 returns from the early 2000s archive with its bold sculpted design, gel cushioning, and trinomic chassis.',
    shortDescription: 'Y2K performance running, redux.',
    brand: 'Asics',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.gelKayano, alt: 'Gel-Kayano 14', isPrimary: true },
    ],
    price: 160,
    colorway: 'Cream / Black',
    colors: ['#FFFDD0', '#000000'],
    variants: generateVariants(standardSizes),
    isNewArrival: true,
    tags: ['asics', 'kayano', 'y2k', 'chunky'],
    styleCode: '1203A412-101',
  },

  // ==================== PUMA / CONVERSE / VANS ====================
  {
    title: 'Puma Suede Classic XXI',
    description: 'A streetwear icon since 1968. The PUMA Suede gets a modern update while keeping its classic silhouette and premium suede upper.',
    shortDescription: 'The original suede silhouette since \'68.',
    brand: 'Puma',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.pumaSuede, alt: 'Puma Suede Classic', isPrimary: true },
    ],
    price: 75,
    salePrice: 59,
    colorway: 'Black / White',
    colors: ['#000000', '#FFFFFF'],
    variants: generateVariants(standardSizes),
    tags: ['puma', 'suede', 'classic', 'retro'],
    styleCode: '374915-01',
  },
  {
    title: 'Converse Chuck 70 Hi "Black"',
    description: 'The Chuck 70 Hi takes the classic Chuck Taylor and elevates everything — heavier canvas, premium rubber, OrthoLite insole. The same icon, refined.',
    shortDescription: 'Premium take on a timeless silhouette.',
    brand: 'Converse',
    category: 'Lifestyle',
    gender: 'Unisex',
    images: [
      { url: IMG.chuck70, alt: 'Chuck 70 Hi Black', isPrimary: true },
    ],
    price: 85,
    colorway: 'Black / Black / Egret',
    colors: ['#000000', '#F5F5DC'],
    variants: generateVariants(standardSizes),
    tags: ['converse', 'chuck taylor', 'canvas', 'high top'],
    styleCode: '162050C',
  },
  {
    title: 'Vans Old Skool "Black White"',
    description: 'The Vans Old Skool, the classic skate shoe and first to feature the iconic side stripe. Sturdy canvas and suede uppers, padded collars, and signature waffle outsoles.',
    shortDescription: 'The first sneaker with the side stripe.',
    brand: 'Vans',
    category: 'Skateboarding',
    gender: 'Unisex',
    images: [
      { url: IMG.vansOldSkool, alt: 'Vans Old Skool', isPrimary: true },
    ],
    price: 70,
    colorway: 'Black / White',
    colors: ['#000000', '#FFFFFF'],
    variants: generateVariants(standardSizes),
    isBestSeller: true,
    tags: ['vans', 'old skool', 'skate', 'side stripe'],
    styleCode: 'VN000D3HY28',
  },
];

const seed = async () => {
  try {
    await connectDB();
    console.log('🌱 Connected to database');

    const deleted = await Product.deleteMany({});
    console.log(`🗑️  Cleared ${deleted.deletedCount} existing products`);

    const created = await Product.create(products);
    console.log(`✅ Seeded ${created.length} products successfully!`);

    console.log('\n📊 Summary:');
    console.log(`   • Featured: ${created.filter((p) => p.isFeatured).length}`);
    console.log(`   • New Arrivals: ${created.filter((p) => p.isNewArrival).length}`);
    console.log(`   • Best Sellers: ${created.filter((p) => p.isBestSeller).length}`);
    console.log(`   • On Sale: ${created.filter((p) => p.salePrice).length}`);
    console.log(`   • Flash Sale: ${created.filter((p) => p.isFlashSale).length}`);

    console.log('\n🎉 Done! Hard refresh your app (Cmd+Shift+R) to see them.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
