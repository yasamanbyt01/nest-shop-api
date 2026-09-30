export interface ProductSeed {
  name: string;
  sku: string;
  categorySlug: string;
  price: number;
  originalPrice: number | null;
  rating: number;
  description: string;
  longDescription: string;
  stockCount: number;
  seller: string;
  features: string[];
  colors: {
    name: string;
    value: string;
    hex: string;
  }[];
  sizes: string[];
  images: string[];
  tags: string[];
  specifications: Record<string, string | number>;
  shippingInfo: {
    freeOver: number;
    delivery: string;
    returns: string;
  };
}

export const productsSeed: ProductSeed[] = [
  {
    name: 'تی‌شرت نخی پریمیوم',
    sku: 'TSH-001',
    categorySlug: 'clothing',
    price: 49,
    originalPrice: 69.99,
    rating: 4.6,
    description: 'تی‌شرت نخی نرم و باکیفیت مناسب استفاده روزمره.',
    longDescription:
      'تی‌شرت با کیفیت بالا از پارچه نخی نرم، مناسب استفاده روزمره و راحتی بیشتر.',
    features: ['۱۰۰٪ نخی', 'فیت معمولی', 'قابل شستشو با ماشین'],
    colors: [
      { name: 'مشکی', value: 'مشکی', hex: '#111827' },
      { name: 'آبی', value: 'آبی', hex: '#1E40AF' },
      { name: 'خاکستری', value: 'خاکستری', hex: '#575757' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    images: ['/uploads/products/cotton-tshirt.jpg'],
    stockCount: 40,
    seller: 'پوشاک آریا',
    tags: ['تی‌شرت', 'نخی', 'روزمره'],
    specifications: {
      material: 'پنبه',
      fit: 'اسلیم',
    },
    shippingInfo: {
      freeOver: 5,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'کفش ورزشی مخصوص دویدن',
    sku: 'SHO-002',
    categorySlug: 'shoes',
    price: 89,
    originalPrice: null,
    rating: 4.8,
    description: 'کفش سبک و راحت مناسب دویدن.',
    longDescription:
      'کفش ورزشی راحت و سبک، طراحی‌شده برای دویدن روزانه و تمرینات ورزشی.',
    features: ['سبک وزن', 'جذب ضربه'],
    colors: [{ name: 'سفید', value: 'white', hex: '#ffffff' }],
    sizes: ['40', '41', '42', '43', '44'],
    images: ['/uploads/products/running-sneakers.jpg'],
    stockCount: 28,
    seller: 'فیت‌گیر',
    tags: ['دویدن', 'ورزشی'],
    specifications: {
      sole: 'لاستیکی',
      weight: '280g',
    },
    shippingInfo: {
      freeOver: 7,
      delivery: '۲ تا ۴ روز کاری',
      returns: '۱۴ روز',
    },
  },

  {
    name: 'کوله‌پشتی چرمی',
    sku: 'BAG-003',
    categorySlug: 'bags',
    price: 129,
    originalPrice: null,
    rating: 4.4,
    description: 'کوله‌پشتی چرمی شیک.',
    longDescription: 'کوله‌پشتی ساخته‌شده از چرم بادوام، مناسب محل کار و سفر.',
    features: ['چرم طبیعی', 'محفظه مخصوص لپ‌تاپ'],
    colors: [{ name: 'قهوه‌ای', value: 'brown', hex: '#78350F' }],
    sizes: [],
    images: ['/uploads/products/leather-bag.jpg'],
    stockCount: 18,
    seller: 'سفرکالا',
    tags: ['کوله‌پشتی', 'چرمی'],
    specifications: {
      material: 'چرم',
      capacity: '20L',
    },
    shippingInfo: {
      freeOver: 10,
      delivery: '۴ تا ۶ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'کاپشن جین کلاسیک',
    sku: 'JCK-004',
    categorySlug: 'clothing',
    price: 99,
    originalPrice: null,
    rating: 4.5,
    description: 'کاپشن جین آبی کلاسیک.',
    longDescription: 'کاپشن جین ماندگار با طراحی مدرن و دوخت باکیفیت.',
    features: ['پارچه بادوام', 'فیت معمولی'],
    colors: [{ name: 'آبی جین', value: 'blue', hex: '#2563EB' }],
    sizes: ['M', 'L', 'XL'],
    images: ['/uploads/products/denim-jacket.jpg'],
    stockCount: 22,
    seller: 'پوشاک آریا',
    tags: ['کاپشن', 'جین'],
    specifications: {
      material: 'جین',
      fit: 'معمولی',
    },
    shippingInfo: {
      freeOver: 8,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'هدفون بی‌سیم',
    sku: 'ELC-005',
    categorySlug: 'electronics',
    price: 149,
    originalPrice: null,
    rating: 4.7,
    description: 'هدفون با قابلیت حذف نویز.',
    longDescription: 'هدفون بی‌سیم با بیس عمیق و فناوری حذف نویز.',
    features: ['بلوتوث ۵.۰', 'حذف نویز'],
    colors: [{ name: 'مشکی', value: 'black', hex: '#000000' }],
    sizes: [],
    images: ['/uploads/products/wireless-headphones.jpg'],
    stockCount: 35,
    seller: 'تک‌زون',
    tags: ['صوتی', 'بی‌سیم'],
    specifications: {
      battery: '30h',
      range: '10m',
    },
    shippingInfo: {
      freeOver: 10,
      delivery: '۲ تا ۳ روز کاری',
      returns: '۱۴ روز',
    },
  },

  {
    name: 'ساعت هوشمند سری X',
    sku: 'ELC-006',
    categorySlug: 'electronics',
    price: 199,
    originalPrice: null,
    rating: 4.6,
    description: 'ساعت هوشمند مدرن.',
    longDescription: 'پیگیری فعالیت‌های ورزشی، اعلان‌ها و سلامت بدن.',
    features: ['سنجش ضربان قلب', 'مقاوم در برابر آب'],
    colors: [{ name: 'خاکستری', value: 'gray', hex: '#6B7280' }],
    sizes: [],
    images: ['/uploads/products/smart-watch.jpg'],
    stockCount: 20,
    seller: 'تک‌زون',
    tags: ['ساعت', 'هوشمند'],
    specifications: {
      display: 'AMOLED',
      battery: '48h',
    },
    shippingInfo: {
      freeOver: 12,
      delivery: '۲ تا ۴ روز کاری',
      returns: '۱۴ روز',
    },
  },

  {
    name: 'کیف پول چرمی مینیمال',
    sku: 'ACC-007',
    categorySlug: 'accessories',
    price: 39,
    originalPrice: null,
    rating: 4.3,
    description: 'کیف پول چرمی باریک.',
    longDescription: 'طراحی مینیمال با چرم طبیعی و کیفیت بالا.',
    features: ['محافظت RFID', 'طراحی باریک'],
    colors: [{ name: 'مشکی', value: 'black', hex: '#111827' }],
    sizes: [],
    images: ['/uploads/products/leather-wallet.jpg'],
    stockCount: 50,
    seller: 'استایل‌پلاس',
    tags: ['کیف پول', 'چرمی'],
    specifications: {
      slots: 6,
    },
    shippingInfo: {
      freeOver: 4,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'ساک ورزشی',
    sku: 'BAG-008',
    categorySlug: 'bags',
    price: 59,
    originalPrice: null,
    rating: 4.4,
    description: 'ساک ورزشی جادار.',
    longDescription: 'مناسب باشگاه، سفر و فعالیت‌های ورزشی.',
    features: ['ضد آب', 'محفظه کفش'],
    colors: [{ name: 'خاکستری', value: 'gray', hex: '#9CA3AF' }],
    sizes: [],
    images: ['/uploads/products/gym-bag.jpg'],
    stockCount: 33,
    seller: 'سفرکالا',
    tags: ['باشگاه', 'ورزشی'],
    specifications: {
      capacity: '35L',
    },
    shippingInfo: {
      freeOver: 6,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'پولوشرت راحتی',
    sku: 'TSH-009',
    categorySlug: 'clothing',
    price: 44,
    originalPrice: null,
    rating: 4.2,
    description: 'پولوشرت راحت و کاربردی.',
    longDescription: 'پارچه نرم و مناسب استفاده روزمره.',
    features: ['قابل تنفس', 'فیت معمولی'],
    colors: [{ name: 'سبز', value: 'green', hex: '#16A34A' }],
    sizes: ['M', 'L', 'XL'],
    images: ['/uploads/products/polo-shirt.jpg'],
    stockCount: 45,
    seller: 'پوشاک آریا',
    tags: ['پولوشرت', 'مردانه'],
    specifications: {
      material: 'ترکیب پنبه',
    },
    shippingInfo: {
      freeOver: 5,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'عینک آفتابی شیک',
    sku: 'ACC-010',
    categorySlug: 'accessories',
    price: 79,
    originalPrice: null,
    rating: 4.5,
    description: 'عینک آفتابی با محافظت UV.',
    longDescription: 'طراحی شیک با محافظت کامل در برابر اشعه UV.',
    features: ['UV400', 'سبک وزن'],
    colors: [{ name: 'مشکی', value: 'black', hex: '#000000' }],
    sizes: [],
    images: ['/uploads/products/sunglasses.jpg'],
    stockCount: 60,
    seller: 'استایل‌پلاس',
    tags: ['عینک آفتابی'],
    specifications: {
      lens: 'پلاریزه',
    },
    shippingInfo: {
      freeOver: 7,
      delivery: '۲ تا ۴ روز کاری',
      returns: '۱۴ روز',
    },
  },

  {
    name: 'صندلی اداری حرفه‌ای',
    sku: 'HOM-011',
    categorySlug: 'home',
    price: 249,
    originalPrice: null,
    rating: 4.6,
    description: 'صندلی اداری ارگونومیک.',
    longDescription: 'طراحی‌شده برای ساعات کاری طولانی با پشتیبانی کمر.',
    features: ['ارگونومیک', 'تنظیم ارتفاع'],
    colors: [{ name: 'مشکی', value: 'black', hex: '#111827' }],
    sizes: [],
    images: ['/uploads/products/office-chair.jpg'],
    stockCount: 15,
    seller: 'خانه‌مدرن',
    tags: ['اداری', 'صندلی'],
    specifications: {
      maxWeight: '120kg',
    },
    shippingInfo: {
      freeOver: 20,
      delivery: '۵ تا ۷ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'چراغ رومیزی چوبی',
    sku: 'HOM-012',
    categorySlug: 'home',
    price: 59,
    originalPrice: null,
    rating: 4.3,
    description: 'چراغ رومیزی مدرن.',
    longDescription: 'چراغ چوبی مینیمال با نور گرم.',
    features: ['LED', 'مصرف انرژی کم'],
    colors: [{ name: 'چوبی', value: 'wood', hex: '#A16207' }],
    sizes: [],
    images: ['/uploads/products/wooden-lamp.jpg'],
    stockCount: 27,
    seller: 'خانه‌مدرن',
    tags: ['چراغ', 'میز'],
    specifications: {
      power: '8W',
    },
    shippingInfo: {
      freeOver: 6,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'ماوس گیمینگ RGB',
    sku: 'ELC-013',
    categorySlug: 'electronics',
    price: 49,
    originalPrice: null,
    rating: 4.7,
    description: 'ماوس گیمینگ با دقت بالا.',
    longDescription: 'ماوس مخصوص بازی با DPI قابل تنظیم و نورپردازی RGB.',
    features: ['نورپردازی RGB', 'DPI قابل تنظیم'],
    colors: [{ name: 'مشکی', value: 'black', hex: '#000000' }],
    sizes: [],
    images: ['/uploads/products/gaming-mouse.jpg'],
    stockCount: 70,
    seller: 'تک‌زون',
    tags: ['گیمینگ', 'ماوس'],
    specifications: {
      dpi: 16000,
    },
    shippingInfo: {
      freeOver: 5,
      delivery: '۲ تا ۳ روز کاری',
      returns: '۱۴ روز',
    },
  },

  {
    name: 'کیبورد مکانیکی',
    sku: 'ELC-014',
    categorySlug: 'electronics',
    price: 119,
    originalPrice: null,
    rating: 4.8,
    description: 'کیبورد مکانیکی RGB.',
    longDescription: 'سوییچ‌های مکانیکی با نورپردازی RGB قابل شخصی‌سازی.',
    features: ['سوییچ مکانیکی', 'RGB'],
    colors: [{ name: 'مشکی', value: 'black', hex: '#111827' }],
    sizes: [],
    images: ['/uploads/products/mechanical-keyboard.jpg'],
    stockCount: 32,
    seller: 'تک‌زون',
    tags: ['کیبورد', 'گیمینگ'],
    specifications: {
      switch: 'آبی',
    },
    shippingInfo: {
      freeOver: 10,
      delivery: '۲ تا ۴ روز کاری',
      returns: '۱۴ روز',
    },
  },

  {
    name: 'چمدان مسافرتی',
    sku: 'BAG-015',
    categorySlug: 'bags',
    price: 179,
    originalPrice: null,
    rating: 4.4,
    description: 'چمدان مقاوم مسافرتی.',
    longDescription: 'چمدان سبک با سیستم قفل ایمن.',
    features: ['قفل TSA', 'چرخ ۳۶۰ درجه'],
    colors: [{ name: 'نقره‌ای', value: 'silver', hex: '#D1D5DB' }],
    sizes: [],
    images: ['/uploads/products/suitcase.jpg'],
    stockCount: 12,
    seller: 'سفرکالا',
    tags: ['سفر', 'چمدان'],
    specifications: {
      weight: '4.5kg',
    },
    shippingInfo: {
      freeOver: 15,
      delivery: '۵ تا ۷ روز کاری',
      returns: '۳۰ روز',
    },
  },

  {
    name: 'قمقمه ورزشی',
    sku: 'ACC-016',
    categorySlug: 'accessories',
    price: 24,
    originalPrice: null,
    rating: 4.2,
    description: 'قمقمه قابل استفاده مجدد.',
    longDescription: 'قمقمه دوستدار محیط زیست، مناسب ورزش و سفر.',
    features: ['فاقد BPA', 'ضد نشت'],
    colors: [{ name: 'آبی', value: 'blue', hex: '#2563EB' }],
    sizes: [],
    images: ['/uploads/products/water-bottle.jpg'],
    stockCount: 90,
    seller: 'استایل‌پلاس',
    tags: ['ورزشی', 'قمقمه'],
    specifications: {
      capacity: '750ml',
    },
    shippingInfo: {
      freeOver: 5,
      delivery: '۳ تا ۵ روز کاری',
      returns: '۳۰ روز',
    },
  },
];
