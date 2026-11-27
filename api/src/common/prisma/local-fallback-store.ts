import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

const PERMISSIONS = [
  'products.create', 'products.read', 'products.update', 'products.delete',
  'categories.create', 'categories.read', 'categories.update', 'categories.delete',
  'brands.create', 'brands.read', 'brands.update', 'brands.delete',
  'orders.create', 'orders.read', 'orders.update', 'orders.delete', 'orders.manage_status',
  'customers.create', 'customers.read', 'customers.update', 'customers.delete',
  'pages.create', 'pages.read', 'pages.update', 'pages.delete',
  'blog.create', 'blog.read', 'blog.update', 'blog.delete',
  'media.create', 'media.read', 'media.update', 'media.delete',
  'seo.create', 'seo.read', 'seo.update', 'seo.delete',
  'redirects.create', 'redirects.read', 'redirects.update', 'redirects.delete',
  'robots.read', 'robots.update',
  'settings.read', 'settings.update', 'settings.delete',
  'shipping.create', 'shipping.read', 'shipping.update', 'shipping.delete',
  'admin_users.create', 'admin_users.read', 'admin_users.update', 'admin_users.delete',
  'roles.create', 'roles.read', 'roles.update', 'roles.delete',
  'audit_logs.read',
];

function createInitialStore() {
  const now = new Date().toISOString();

  const permissions = PERMISSIONS.map((key, idx) => ({
    id: `perm-${idx + 1}`,
    key,
    description: `Ability to ${key.replace('.', ' ')}`,
  }));

  const superAdminRole = {
    id: 'role-super-admin',
    name: 'Super Admin',
    description: 'Full system access',
    isSystem: true,
    createdAt: now,
  };
  const adminRole = {
    id: 'role-admin',
    name: 'Admin',
    description: 'Operational access',
    isSystem: true,
    createdAt: now,
  };

  const rolePermissions = permissions.map((p) => ({
    roleId: superAdminRole.id,
    permissionId: p.id,
  }));

  const adminUsers = [
    {
      id: 'admin-1',
      email: 'admin@example.com',
      passwordHash: '$2b$10$fWKHfTfFNOQi3xMLHIIlFuHqUmncmYTpvvL2MpzBdhGIuhxkXvEqe', // Admin123!
      fullName: 'Super Admin',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    },
    {
      id: 'admin-2',
      email: 'mohmoodetamer@gmail.com',
      passwordHash: '$2b$10$0DlqY1Re2ve546lPvEOJP.5C5OUmzFGEeHHbQoolmQEDPT9baTG0u',
      fullName: 'Mohmood Etamer',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    },
  ];

  const adminUserRoles = [
    { adminUserId: 'admin-1', roleId: superAdminRole.id },
    { adminUserId: 'admin-2', roleId: superAdminRole.id },
  ];

  const categories = [
    { id: 'cat-access', parentId: null, slug: 'access-control', status: 'published', sortOrder: 1, imageId: null, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'cat-gates', parentId: null, slug: 'gates', status: 'published', sortOrder: 2, imageId: null, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'cat-cctv', parentId: null, slug: 'cctv', status: 'published', sortOrder: 3, imageId: null, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'cat-security', parentId: null, slug: 'security-systems', status: 'published', sortOrder: 4, imageId: null, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'cat-net', parentId: null, slug: 'networking', status: 'published', sortOrder: 5, imageId: null, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'cat-acc', parentId: null, slug: 'tools-accessories', status: 'published', sortOrder: 6, imageId: null, deletedAt: null, createdAt: now, updatedAt: now },
  ];

  const categoryTranslations = [
    { id: 'ct-1', categoryId: 'cat-access', locale: 'en', name: 'Access Control Systems', description: 'Biometric fingerprint, facial recognition, and RFID access terminals.' },
    { id: 'ct-2', categoryId: 'cat-access', locale: 'ar', name: 'أنظمة التحكم بالدخول', description: 'أجهزة البصمة والتعرف على الوجه والكروت الذكية.' },
    { id: 'ct-3', categoryId: 'cat-gates', locale: 'en', name: 'Security Gates & Barriers', description: 'Automatic parking barriers, tripod turnstiles, and flap gates.' },
    { id: 'ct-4', categoryId: 'cat-gates', locale: 'ar', name: 'البوابات الأمنية والجراجات', description: 'بوابات الجراجات الأوتوماتيكية وبوابات مرور الأفراد.' },
    { id: 'ct-5', categoryId: 'cat-cctv', locale: 'en', name: 'CCTV & Surveillance', description: '4K IP cameras, PTZ domes, and NVR recording systems.' },
    { id: 'ct-6', categoryId: 'cat-cctv', locale: 'ar', name: 'كاميرات المراقبة', description: 'كاميرات مراقبة شبكية فائقة الدقة وأجهزة تسجيل.' },
    { id: 'ct-7', categoryId: 'cat-security', locale: 'en', name: 'Inspection & Metal Detection', description: 'Walk-through metal detectors and X-ray inspection systems.' },
    { id: 'ct-8', categoryId: 'cat-security', locale: 'ar', name: 'الأنظمة الأمنية والتفتيش', description: 'بوابات كشف المعادن وأنظمة التفتيش الأمني.' },
    { id: 'ct-9', categoryId: 'cat-net', locale: 'en', name: 'PoE Switches & Networking', description: 'Industrial PoE switches and structured cabling.' },
    { id: 'ct-10', categoryId: 'cat-net', locale: 'ar', name: 'الشبكات وسويتشات PoE', description: 'سويتشات الطاقة عبر الإيثرنت ومستلزمات الشبكات.' },
    { id: 'ct-11', categoryId: 'cat-acc', locale: 'en', name: 'Locks & Security Accessories', description: 'Electromagnetic locks, exit buttons, and power supplies.' },
    { id: 'ct-12', categoryId: 'cat-acc', locale: 'ar', name: 'الأقفال والإكسسوارات الأمنية', description: 'أقفال مغناطيسية وأزرار خروج ووحدات طاقة.' },
  ];

  const mediaAssets = [
    { id: 'media-1', originalFilename: 'product-1.png', storageKey: '/uploads/1781295557708-aaac843a-0a27-4427-aa8e-d6ec53f7fe16.png', publicUrl: '/uploads/1781295557708-aaac843a-0a27-4427-aa8e-d6ec53f7fe16.png', mimeType: 'image/png', sizeBytes: 188489, createdAt: now, deletedAt: null },
    { id: 'media-2', originalFilename: 'product-2.png', storageKey: '/uploads/1783080338780-c144a731-d4db-48a1-8d9b-0abf8a0ca0e9.png', publicUrl: '/uploads/1783080338780-c144a731-d4db-48a1-8d9b-0abf8a0ca0e9.png', mimeType: 'image/png', sizeBytes: 100041, createdAt: now, deletedAt: null },
    { id: 'media-3', originalFilename: 'product-3.png', storageKey: '/uploads/1783082225104-41eff946-fe52-43f9-a3c0-7c2b04d3862d.png', publicUrl: '/uploads/1783082225104-41eff946-fe52-43f9-a3c0-7c2b04d3862d.png', mimeType: 'image/png', sizeBytes: 287292, createdAt: now, deletedAt: null },
    { id: 'media-4', originalFilename: 'product-4.png', storageKey: '/uploads/1783084462487-93a03917-3b9d-4152-89b5-e60b910b7ec7.png', publicUrl: '/uploads/1783084462487-93a03917-3b9d-4152-89b5-e60b910b7ec7.png', mimeType: 'image/png', sizeBytes: 110390, createdAt: now, deletedAt: null },
    { id: 'media-5', originalFilename: 'product-5.png', storageKey: '/uploads/1783085368410-a1a3ac69-87a2-439d-8d5d-82ae2a181ca7.png', publicUrl: '/uploads/1783085368410-a1a3ac69-87a2-439d-8d5d-82ae2a181ca7.png', mimeType: 'image/png', sizeBytes: 174457, createdAt: now, deletedAt: null },
    { id: 'media-6', originalFilename: 'product-6.png', storageKey: '/uploads/1783088432763-97e6795d-5388-4ce7-919b-7149ffb903e9.png', publicUrl: '/uploads/1783088432763-97e6795d-5388-4ce7-919b-7149ffb903e9.png', mimeType: 'image/png', sizeBytes: 198728, createdAt: now, deletedAt: null },
    { id: 'media-7', originalFilename: 'brand-1.webp', storageKey: '/uploads/1782997746962-236023f2-d244-4a86-afd9-100798421c52.webp', publicUrl: '/uploads/1782997746962-236023f2-d244-4a86-afd9-100798421c52.webp', mimeType: 'image/webp', sizeBytes: 5818, createdAt: now, deletedAt: null },
    { id: 'media-8', originalFilename: 'brand-2.jpg', storageKey: '/uploads/1783000676152-1dccb631-78a1-42e2-9541-b2e58ebdf2dc.jpg', publicUrl: '/uploads/1783000676152-1dccb631-78a1-42e2-9541-b2e58ebdf2dc.jpg', mimeType: 'image/jpeg', sizeBytes: 15341, createdAt: now, deletedAt: null },
    { id: 'media-9', originalFilename: 'brand-3.jpg', storageKey: '/uploads/1783075136061-30dde7d6-e484-4fee-bf13-d7902ab00fd6.jpg', publicUrl: '/uploads/1783075136061-30dde7d6-e484-4fee-bf13-d7902ab00fd6.jpg', mimeType: 'image/jpeg', sizeBytes: 13289, createdAt: now, deletedAt: null },
    { id: 'media-10', originalFilename: 'brand-4.webp', storageKey: '/uploads/1783170181275-92ef5a39-ecfd-47b2-b07e-9590c25f4712.webp', publicUrl: '/uploads/1783170181275-92ef5a39-ecfd-47b2-b07e-9590c25f4712.webp', mimeType: 'image/webp', sizeBytes: 4946, createdAt: now, deletedAt: null },
  ];

  const brands = [
    { id: 'brand-zkteco', slug: 'zkteco', logoId: '/uploads/1782997746962-236023f2-d244-4a86-afd9-100798421c52.webp', status: 'published', sortOrder: 1, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'brand-hikvision', slug: 'hikvision', logoId: '/uploads/1783000676152-1dccb631-78a1-42e2-9541-b2e58ebdf2dc.jpg', status: 'published', sortOrder: 2, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'brand-dahua', slug: 'dahua', logoId: '/uploads/1783075136061-30dde7d6-e484-4fee-bf13-d7902ab00fd6.jpg', status: 'published', sortOrder: 3, deletedAt: null, createdAt: now, updatedAt: now },
    { id: 'brand-came', slug: 'came', logoId: '/uploads/1783170181275-92ef5a39-ecfd-47b2-b07e-9590c25f4712.webp', status: 'published', sortOrder: 4, deletedAt: null, createdAt: now, updatedAt: now },
  ];

  const brandTranslations = [
    { id: 'bt-1', brandId: 'brand-zkteco', locale: 'en', name: 'ZKTeco', description: 'Global leader in biometric verification, smart time attendance, pedestrian turnstiles, and parking barrier systems.' },
    { id: 'bt-2', brandId: 'brand-zkteco', locale: 'ar', name: 'ZKTeco', description: 'الرائدة عالمياً في أنظمة البصمة والحضور والانصراف وبوابات الأفراد والجراجات.' },
    { id: 'bt-3', brandId: 'brand-hikvision', locale: 'en', name: 'Hikvision', description: 'Enterprise IP surveillance cameras, NVR recorders, and AI video analytics solutions.' },
    { id: 'bt-4', brandId: 'brand-hikvision', locale: 'ar', name: 'Hikvision', description: 'أنظمة كاميرات المراقبة الشبكية وأجهزة التسجيل الذكية.' },
    { id: 'bt-5', brandId: 'brand-dahua', locale: 'en', name: 'Dahua Technology', description: 'Smart video surveillance, ANPR parking cameras, and intercom access systems.' },
    { id: 'bt-6', brandId: 'brand-dahua', locale: 'ar', name: 'Dahua Technology', description: 'أنظمة المراقبة المرئية الذكية وكاميرات قراءة اللوحات والإنتركم.' },
    { id: 'bt-7', brandId: 'brand-came', locale: 'en', name: 'CAME Gate Automation', description: 'Heavy-duty Italian automatic road barriers, sliding gate motors, and high-security bollards.' },
    { id: 'bt-8', brandId: 'brand-came', locale: 'ar', name: 'CAME الإيطالية', description: 'بوابات الجراجات الأوتوماتيكية ومواتير البوابات ومصدات السيارات الإيطالية.' },
  ];

  const products = [
    {
      id: 'prod-1',
      sku: 'BP-BG3000-PRO',
      slug: 'bp-bg3000-automatic-parking-barrier',
      categoryId: 'cat-gates',
      brandId: 'brand-zkteco',
      priceAmount: 2450000,
      salePriceAmount: 2190000,
      currencyCode: 'EGP',
      stockQuantity: 15,
      status: 'published',
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      isFreeDelivery: true,
      specifications: {
        en: [
          { key: 'Boom Length', value: '4m / 6m Telescopic Aluminum' },
          { key: 'Opening Speed', value: '1.5s – 3.0s Adjustable' },
          { key: 'Motor Type', value: '24V DC Brushless Heavy-Duty' },
          { key: 'Protection Grade', value: 'IP54 Weatherproof Outdoor' },
        ],
        ar: [
          { key: 'طول الذراع', value: '4 إلى 6 متر ألومنيوم تلسكوبي' },
          { key: 'سرعة الفتح', value: '1.5 إلى 3 ثوانٍ قابلة للضبط' },
          { key: 'نوع المحرك', value: '24V DC Brushless للخدمة الشاقة' },
          { key: 'درجة الحماية', value: 'IP54 مقاوم للعوامل الجوية' },
        ],
        meta: {
          warrantyEn: '24-Month Official Hardware Warranty',
          warrantyAr: 'ضمان رسمي شامل لمدة 24 شهراً',
        },
      },
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-2',
      sku: 'BP-FACE-V5L',
      slug: 'speedface-v5l-biometric-access-terminal',
      categoryId: 'cat-access',
      brandId: 'brand-zkteco',
      priceAmount: 980000,
      salePriceAmount: 850000,
      currencyCode: 'EGP',
      stockQuantity: 28,
      status: 'published',
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      isFreeDelivery: true,
      specifications: {
        en: [
          { key: 'Display', value: '5-Inch IPS Touch Screen' },
          { key: 'Face Capacity', value: '6,000 Faces (Visible Light AI)' },
          { key: 'Palm & Fingerprint', value: '3,000 Palms / 6,000 Fingerprints' },
          { key: 'Communication', value: 'TCP/IP, Wi-Fi, Wiegand, RS485' },
        ],
        ar: [
          { key: 'الشاشة', value: '5 بوصة تعمل باللمس' },
          { key: 'سعة الوجه', value: '6,000 وجه بالذكاء الاصطناعي' },
          { key: 'سعة الكف والبصمة', value: '3,000 كف / 6,000 بصمة' },
          { key: 'التوصيل', value: 'TCP/IP, Wi-Fi, Wiegand, RS485' },
        ],
        meta: {
          warrantyEn: '12-Month Official Warranty',
          warrantyAr: 'ضمان رسمي لمدة 12 شهراً',
        },
      },
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-3',
      sku: 'BP-TS2000-SS',
      slug: 'ts2000-pro-stainless-tripod-turnstile',
      categoryId: 'cat-gates',
      brandId: 'brand-came',
      priceAmount: 3200000,
      salePriceAmount: null,
      currencyCode: 'EGP',
      stockQuantity: 9,
      status: 'published',
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: true,
      isFreeDelivery: true,
      specifications: {
        en: [
          { key: 'Cabinet Material', value: 'SUS304 Stainless Steel' },
          { key: 'Throughput Rate', value: '30–35 Persons / Minute' },
          { key: 'Emergency Mode', value: 'Automatic Drop-Arm on Power Loss' },
        ],
        ar: [
          { key: 'مادة التصنيع', value: 'ستانلس ستيل SUS304 مقاوم للصدأ' },
          { key: 'معدل العبور', value: '30–35 فرد / دقيقة' },
          { key: 'وضع الطوارئ', value: 'سقوط تلقائي للذراع عند انقطاع الكهرباء' },
        ],
        meta: {
          warrantyEn: '24-Month Official Warranty',
          warrantyAr: 'ضمان رسمي لمدة 24 شهراً',
        },
      },
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-4',
      sku: 'BP-IPC-8MP-AI',
      slug: 'acusense-4k-8mp-ip-bullet-camera',
      categoryId: 'cat-cctv',
      brandId: 'brand-hikvision',
      priceAmount: 465000,
      salePriceAmount: 420000,
      currencyCode: 'EGP',
      stockQuantity: 42,
      status: 'published',
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: false,
      isFreeDelivery: false,
      specifications: {
        en: [
          { key: 'Resolution', value: '4K Ultra HD (3840 × 2160)' },
          { key: 'IR Night Vision', value: 'Up to 60m EXIR 2.0' },
          { key: 'Protection', value: 'IP67 Weatherproof & IK10 Vandal-Proof' },
          { key: 'Power Supply', value: '12V DC & PoE (802.3af)' },
        ],
        ar: [
          { key: 'الدقة', value: '4K فائقة الوضوح (8 ميجابكسل)' },
          { key: 'الرؤية الليلية', value: 'حتى 60 متر بالأشعة تحت الحمراء' },
          { key: 'الحماية', value: 'معيار IP67 مقاوم للمياه والأتربة' },
          { key: 'التغذية', value: '12V DC أو عبر PoE' },
        ],
        meta: {
          warrantyEn: '12-Month Official Warranty',
          warrantyAr: 'ضمان رسمي لمدة 12 شهراً',
        },
      },
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-5',
      sku: 'BP-UHF-PRO12',
      slug: 'uhf-long-range-parking-rfid-reader',
      categoryId: 'cat-access',
      brandId: 'brand-dahua',
      priceAmount: 1150000,
      salePriceAmount: 1050000,
      currencyCode: 'EGP',
      stockQuantity: 18,
      status: 'published',
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      isFreeDelivery: true,
      specifications: {
        en: [
          { key: 'Reading Distance', value: 'Up to 12 Meters (Vehicle Windshield Tag)' },
          { key: 'Frequency', value: '865–868 MHz UHF EPC Gen2' },
          { key: 'Protection', value: 'IP66 Outdoor Enclosure' },
        ],
        ar: [
          { key: 'مدى القراءة', value: 'حتى 12 متر لملصقات السيارات' },
          { key: 'التردد', value: '865–868 ميجاهرتز UHF' },
          { key: 'الحماية', value: 'IP66 للاستخدام الخارجي' },
        ],
        meta: {
          warrantyEn: '12-Month Official Warranty',
          warrantyAr: 'ضمان رسمي لمدة 12 شهراً',
        },
      },
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-6',
      sku: 'BP-MD-300Z',
      slug: 'walk-through-multi-zone-metal-detector-gate',
      categoryId: 'cat-security',
      brandId: 'brand-zkteco',
      priceAmount: 3850000,
      salePriceAmount: 3590000,
      currencyCode: 'EGP',
      stockQuantity: 6,
      status: 'published',
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: true,
      isFreeDelivery: true,
      specifications: {
        en: [
          { key: 'Detection Zones', value: '18 Overlapping Independent Zones' },
          { key: 'Display', value: '7-Inch Color LCD Control Panel' },
          { key: 'Sensitivity', value: '256 Adjustable Sensitivity Levels' },
        ],
        ar: [
          { key: 'مناطق الكشف', value: '18 منطقة كشف مستقلة ومتداخلة' },
          { key: 'الشاشة', value: 'شاشة تحكم 7 بوصة ملونة' },
          { key: 'الحساسية', value: '256 مستوى حساسية قابل للضبط' },
        ],
        meta: {
          warrantyEn: '24-Month Official Warranty',
          warrantyAr: 'ضمان رسمي لمدة 24 شهراً',
        },
      },
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const productTranslations = [
    { id: 'pt-1', productId: 'prod-1', locale: 'en', name: 'BG3000 Pro High-Speed Automatic Parking Barrier', description: 'Heavy-duty brushless DC automatic barrier gate designed for high-traffic residential compounds, commercial plazas, and industrial facilities across Egypt. Supports RFID long-range readers, ANPR cameras, and loop detectors.' },
    { id: 'pt-2', productId: 'prod-1', locale: 'ar', name: 'بوابة جراج أوتوماتيكية فائقة السرعة BG3000 Pro', description: 'بوابة سيارات إلكترونية للخدمة الشاقة بمحرك Brushless DC مصممة للمجمعات السكنية والمباني الإدارية والمصانع، متوافقة مع قارئات الكروت بعيدة المدى وكاميرات قراءة اللوحات.' },
    { id: 'pt-3', productId: 'prod-2', locale: 'en', name: 'SpeedFace-V5L Facial & Palm Biometric Access Terminal', description: 'Touchless AI visible-light facial recognition, palm vein, and fingerprint terminal for enterprise door access control and employee time attendance.' },
    { id: 'pt-4', productId: 'prod-2', locale: 'ar', name: 'جهاز بصمة الوجه والكف والحضور والانصراف SpeedFace-V5L', description: 'جهاز التحكم في الدخول والحضور والانصراف ببصمة الوجه والكف والإصبع بتقنية الذكاء الاصطناعي للشركات والمقرات الإدارية.' },
    { id: 'pt-5', productId: 'prod-3', locale: 'en', name: 'TS2000 Pro SUS304 Stainless Steel Tripod Turnstile', description: 'Bi-directional stainless steel tripod turnstile gate engineered for corporate lobbies, gyms, clubs, and transit facilities with seamless RFID and biometric integration.' },
    { id: 'pt-6', productId: 'prod-3', locale: 'ar', name: 'بوابة مرور أفراد ثلاثية ستانلس ستيل TS2000 Pro', description: 'بوابة عبور أفراد ثلاثية الأذرع من الستانلس ستيل المقاوم للصدأ للمباني الإدارية والأندية والمصانع مع إمكانية الربط بالكروت والبصمة.' },
    { id: 'pt-7', productId: 'prod-4', locale: 'en', name: 'AcuSense 4K 8MP Outdoor PoE IP Bullet Surveillance Camera', description: 'Ultra-HD 8MP IP surveillance camera featuring deep-learning human and vehicle target classification, 60m infrared night vision, and IP67 weather protection.' },
    { id: 'pt-8', productId: 'prod-4', locale: 'ar', name: 'كاميرا مراقبة خارجية شبكية 8 ميجابكسل 4K AcuSense', description: 'كاميرا مراقبة شبكية فائقة الدقة 4K مزودة بذكاء اصطناعي لتمييز الأشخاص والمركبات ورؤية ليلية حتى 60 متر ومقاومة للعوامل الجوية IP67.' },
    { id: 'pt-9', productId: 'prod-5', locale: 'en', name: 'UHF-Pro12 Long-Range Vehicle RFID Reader (12m)', description: 'Integrated outdoor UHF RFID reader enabling hands-free vehicle entry for residential compounds and corporate parking facilities.' },
    { id: 'pt-10', productId: 'prod-5', locale: 'ar', name: 'قارئ كروت وملصقات سيارات بعيد المدى UHF-Pro12 (12 متر)', description: 'قارئ UHF خارجي بعيد المدى لفتح بوابات الجراجات تلقائياً للسيارات في الكمبوندات السكنية والشركات دون توقف.' },
    { id: 'pt-11', productId: 'prod-6', locale: 'en', name: 'MD-300Z 18-Zone Walk-Through Security Metal Detector', description: 'High-precision 18-zone walk-through metal detection gate with LED pinpoint alarm bars for hotels, malls, administrative buildings, and events.' },
    { id: 'pt-12', productId: 'prod-6', locale: 'ar', name: 'بوابة كشف المعادن الأمنية للأفراد 18 منطقة MD-300Z', description: 'بوابة تفتيش وكشف معادن احترافية 18 منطقة مع مؤشرات ضوئية وصوتية دقيقة للفنادق والمولات والهيئات والمصانع.' },
  ];

  const productImages = [
    { id: 'pi-1', productId: 'prod-1', mediaAssetId: 'media-1', sortOrder: 0, isFeatured: true, createdAt: now },
    { id: 'pi-2', productId: 'prod-1', mediaAssetId: 'media-2', sortOrder: 1, isFeatured: false, createdAt: now },
    { id: 'pi-3', productId: 'prod-2', mediaAssetId: 'media-2', sortOrder: 0, isFeatured: true, createdAt: now },
    { id: 'pi-4', productId: 'prod-3', mediaAssetId: 'media-3', sortOrder: 0, isFeatured: true, createdAt: now },
    { id: 'pi-5', productId: 'prod-4', mediaAssetId: 'media-4', sortOrder: 0, isFeatured: true, createdAt: now },
    { id: 'pi-6', productId: 'prod-5', mediaAssetId: 'media-5', sortOrder: 0, isFeatured: true, createdAt: now },
    { id: 'pi-7', productId: 'prod-6', mediaAssetId: 'media-6', sortOrder: 0, isFeatured: true, createdAt: now },
  ];

  const seoMetadata = [
    {
      id: 'seo-1',
      entityType: 'product',
      entityId: 'prod-1',
      locale: 'en',
      metaTitle: 'BG3000 Pro Automatic Parking Barrier | Black Point Security Egypt',
      metaDescription: 'High-speed brushless automatic parking barrier gate with 4m/6m boom and RFID integration.',
      focusKeyword: 'Automatic Barrier, Parking Barrier System, Gate Automation, RFID Parking Gate',
      robots: 'index, follow',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const blogCategories = [
    { id: 'bcat-1', slug: 'access-control-guides', name: 'Access Control & Gates', createdAt: now, updatedAt: now },
    { id: 'bcat-2', slug: 'surveillance-systems', name: 'CCTV & Surveillance', createdAt: now, updatedAt: now },
  ];

  const blogPosts = [
    {
      id: 'bpost-1',
      slug: 'choosing-automatic-parking-barriers-for-compounds',
      status: 'published',
      categoryId: 'bcat-1',
      featuredImageId: '/uploads/1781295557708-aaac843a-0a27-4427-aa8e-d6ec53f7fe16.png',
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'bpost-2',
      slug: 'biometric-facial-recognition-vs-rfid-access-control',
      status: 'published',
      categoryId: 'bcat-1',
      featuredImageId: '/uploads/1783080338780-c144a731-d4db-48a1-8d9b-0abf8a0ca0e9.png',
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const blogPostTranslations = [
    {
      id: 'bpt-1',
      blogPostId: 'bpost-1',
      locale: 'en',
      title: 'How to Select the Right Automatic Barrier & UHF RFID System for Residential Compounds',
      excerpt: 'A complete engineering guide to sizing boom length, duty cycle, opening speed, and long-range UHF readers for high-traffic gates in Egypt.',
      bodyBlocks: [
        { blockType: 'heading', data: { level: 2, text: '1. Evaluating Daily Traffic & Duty Cycle' } },
        { blockType: 'rich_text', data: { html: '<p>Selecting an <a href="/en/products?category=gates" class="text-primary font-semibold underline">automatic barrier gate</a> for a residential compound or commercial parking facility requires matching the motor duty cycle and boom length to peak-hour vehicle throughput. Brushless 24V DC motors provide continuous operation without overheating.</p>' } },
        {
          blockType: 'callout',
          data: {
            variant: 'tip',
            title: 'Key Engineering Takeaways',
            points: [
              'Choose 24V DC Brushless barrier motors for 100% continuous duty cycle at high-traffic entrances.',
              'Combine 12m UHF RFID readers with dual safety photocells and loop detectors to prevent vehicle contact.',
              'Select telescopic 4m to 6m aluminum booms based on lane width.',
            ],
          },
        },
        { blockType: 'image', data: { imageUrl: '/uploads/1783085368410-a1a3ac69-87a2-439d-8d5d-82ae2a181ca7.png', alt: 'UHF RFID Parking Integration', caption: 'Integrated UHF long-range reader and barrier installation.', width: 'normal' } },
        { blockType: 'heading', data: { level: 2, text: '2. Integrating UHF Long-Range Readers & Safety Photocells' } },
        { blockType: 'rich_text', data: { html: '<p>Pairing barriers with 12-meter UHF windshield tag readers and dual-beam safety photocells eliminates gate queues while protecting vehicles from accidental closure.</p>' } },
        {
          blockType: 'table',
          data: {
            caption: 'Automatic Barrier Gate Series Comparison',
            headers: ['Specification', 'Standard AC Barrier', 'BG3000 Pro 24V Brushless'],
            rows: [
              ['Opening Speed', '3.0 – 6.0 Seconds', '1.5 – 3.0 Seconds Adjustable'],
              ['Daily Duty Cycle', '70% Medium Traffic', '100% Continuous Heavy-Duty'],
              ['Boom Length', 'Up to 4 Meters', '4m – 6m Telescopic Aluminum'],
            ],
          },
        },
        {
          blockType: 'product_spotlight',
          data: {
            productSlug: 'bp-bg3000-automatic-parking-barrier',
            productName: 'BG3000 Pro High-Speed Automatic Parking Barrier',
            productImage: '/uploads/1781295557708-aaac843a-0a27-4427-aa8e-d6ec53f7fe16.png',
            productPrice: '21,900 EGP',
            badgeText: 'Featured Barrier System',
            ctaText: 'View Full Specifications',
          },
        },
        {
          blockType: 'link_card',
          data: {
            title: 'Explore All Automatic Barriers & Turnstile Gates',
            description: 'Browse our complete catalog of commercial-grade parking barriers, UHF readers, and pedestrian turnstiles.',
            url: '/en/products?category=gates',
            buttonText: 'Browse Gate Catalog',
            openInNewTab: false,
            relFollow: 'dofollow',
          },
        },
        {
          blockType: 'social_links',
          data: {
            heading: 'Follow & Contact Black Point Security on Social Media',
            links: [
              {
                platform: 'whatsapp',
                label: 'Chat with Engineering Support on WhatsApp',
                url: 'https://wa.me/201202799880',
              },
              {
                platform: 'facebook',
                label: 'Official Black Point Security Facebook',
                url: 'https://facebook.com/blackpointsec',
              },
            ],
          },
        },
        {
          blockType: 'faq',
          data: {
            items: [
              {
                question: 'What boom length is best for a residential compound entrance?',
                answer: 'A 4-meter telescopic boom is ideal for standard single lanes, while wide commercial entrances use 5m to 6m booms with a folding or telescopic arm.',
              },
              {
                question: 'Can the barrier open automatically during a power outage?',
                answer: 'Yes. The 24V DC brushless system supports backup battery integration and includes a manual clutch release key for emergency operation.',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'bpt-2',
      blogPostId: 'bpost-1',
      locale: 'ar',
      title: 'كيف تختار بوابة الجراج الأوتوماتيكية ونظام UHF المناسب للكمبوندات السكنية والشركات',
      excerpt: 'دليل هندسي شامل لاختيار طول الذراع وسرعة الفتح وقارئات الكروت بعيدة المدى للمداخل عالية الكثافة.',
      bodyBlocks: [
        { blockType: 'heading', data: { level: 2, text: '1. تحديد كثافة المرور اليومية ونوع المحرك' } },
        { blockType: 'rich_text', data: { html: '<p>يتطلب اختيار البوابة الإلكترونية المناسبة للمجمعات السكنية والمباني الإدارية مراعاة عدد مرات الفتح والإغلاق يومياً، حيث توفر محركات 24V DC Brushless تشغيلاً متواصلاً بكفاءة عالية.</p>' } },
      ],
    },
    {
      id: 'bpt-3',
      blogPostId: 'bpost-2',
      locale: 'en',
      title: 'Visible-Light Facial Recognition vs. RFID Cards in Modern Corporate Offices',
      excerpt: 'Compare touchless AI biometric terminals with encrypted Mifare cards for secure turnstile and door access control.',
      bodyBlocks: [
        { blockType: 'heading', data: { level: 2, text: 'Touchless Biometrics for High-Security Zones' } },
        { blockType: 'rich_text', data: { html: '<p>Modern visible-light facial recognition terminals verify employees in under 0.3 seconds with anti-spoofing protection against photos and videos.</p>' } },
      ],
    },
    {
      id: 'bpt-4',
      blogPostId: 'bpost-2',
      locale: 'ar',
      title: 'مقارنة بين أجهزة بصمة الوجه الذكية والكروت الممغنطة في المقرات الإدارية',
      excerpt: 'تعرف على مزايا أنظمة التعرف على الوجه بدون تلامس مقارنة بالكروت الذكية لبوابات الأفراد والأبواب.',
      bodyBlocks: [
        { blockType: 'heading', data: { level: 2, text: 'التحقق البيومتري السريع بدون تلامس' } },
        { blockType: 'rich_text', data: { html: '<p>توفر أجهزة بصمة الوجه الحديثة سرعة تحقق أقل من 0.3 ثانية مع حماية كاملة ضد محاولات الخداع بالصور أو الفيديو.</p>' } },
      ],
    },
  ];

  const projectsPortfolio = [
    {
      id: 'proj-1',
      slug: 'new-cairo-business-park-access',
      titleEn: 'Corporate Business Park Access & Turnstile Deployment',
      titleAr: 'مشروع بوابات الأفراد والتحكم بالدخول لمجمع إداري بالقاهرة الجديدة',
      categoryEn: 'Access Control & Gates',
      categoryAr: 'أنظمة التحكم بالدخول والبوابات',
      locationEn: 'Fifth Settlement, New Cairo',
      locationAr: 'التجمع الخامس، القاهرة الجديدة',
      summaryEn: 'Supply, installation, and commissioning of stainless-steel pedestrian turnstiles integrated with facial recognition terminals and visitor management.',
      summaryAr: 'توريد وتركيب وتشغيل بوابات مرور الأفراد الستانلس ستيل مربوطة بأجهزة بصمة الوجه ونظام إدارة الزوار.',
      coverImageUrl: '/uploads/1783082225104-41eff946-fe52-43f9-a3c0-7c2b04d3862d.png',
      completionDate: '2025',
      isFeatured: true,
      status: 'published',
      sortOrder: 0,
      createdAt: now,
    },
    {
      id: 'proj-2',
      slug: 'compound-uhf-parking-automation',
      titleEn: 'Residential Compound Smart UHF Gate Automation',
      titleAr: 'أتمتة بوابات السيارات بنظام UHF لكمبوند سكني',
      categoryEn: 'Parking Systems',
      categoryAr: 'أنظمة الجراجات والبوابات',
      locationEn: 'New Cairo, Egypt',
      locationAr: 'القاهرة الجديدة، مصر',
      summaryEn: 'Deployment of heavy-duty automatic parking barriers with 12-meter UHF windshield tag readers and dual safety photocells across entry and exit lanes.',
      summaryAr: 'تركيب بوابات جراجات أوتوماتيكية للخدمة الشاقة مع قارئات ملصقات السيارات بعيدة المدى وحساسات أمان مزدوجة.',
      coverImageUrl: '/uploads/1781295557708-aaac843a-0a27-4427-aa8e-d6ec53f7fe16.png',
      completionDate: '2025',
      isFeatured: true,
      status: 'published',
      sortOrder: 1,
      createdAt: now,
    },
    {
      id: 'proj-3',
      slug: 'industrial-facility-ip-cctv-perimeter',
      titleEn: 'Industrial Logistics Facility 4K IP Surveillance Network',
      titleAr: 'شبكة مراقبة مرئية 4K لمنشأة صناعية ولوجستية',
      categoryEn: 'CCTV & Surveillance',
      categoryAr: 'كاميرات المراقبة',
      locationEn: '10th of Ramadan City',
      locationAr: 'العاشر من رمضان',
      summaryEn: 'Turnkey IP67 4K surveillance camera network with centralized NVR storage, PoE fiber backbone, and control room monitoring.',
      summaryAr: 'توريد وتركيب شبكة كاميرات مراقبة خارجية 4K مقاومة للعوامل الجوية مع غرفة تحكم مركزية وسويتشات PoE.',
      coverImageUrl: '/uploads/1783084462487-93a03917-3b9d-4152-89b5-e60b910b7ec7.png',
      completionDate: '2025',
      isFeatured: true,
      status: 'published',
      sortOrder: 2,
      createdAt: now,
    },
  ];

  const settings = [
    {
      id: 'set-projects',
      namespace: 'general',
      key: 'projects_portfolio',
      value: JSON.stringify(projectsPortfolio),
      isPublic: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const shippingZones = [
    { id: 'sz-1', name: 'Cairo', code: 'CAIRO', costAmount: 5000, currencyCode: 'EGP', isEnabled: true, sortOrder: 1, createdAt: now, updatedAt: now },
    { id: 'sz-2', name: 'Giza', code: 'GIZA', costAmount: 5000, currencyCode: 'EGP', isEnabled: true, sortOrder: 2, createdAt: now, updatedAt: now },
    { id: 'sz-3', name: 'Alexandria', code: 'ALEX', costAmount: 7000, currencyCode: 'EGP', isEnabled: true, sortOrder: 3, createdAt: now, updatedAt: now },
  ];

  return {
    permission: permissions,
    role: [superAdminRole, adminRole],
    rolePermission: rolePermissions,
    adminUser: adminUsers,
    adminUserRole: adminUserRoles,
    category: categories,
    categoryTranslation: categoryTranslations,
    brand: brands,
    brandTranslation: brandTranslations,
    product: products,
    productTranslation: productTranslations,
    productImage: productImages,
    mediaAsset: mediaAssets,
    seoMetadata,
    blogCategory: blogCategories,
    blogTag: [],
    blogPostTag: [],
    blogPost: blogPosts,
    blogPostTranslation: blogPostTranslations,
    page: [],
    pageTranslation: [],
    pageBlock: [],
    redirect: [],
    robotsRule: [],
    shippingZone: shippingZones,
    setting: settings,
    customer: [],
    guestOrderDetail: [],
    order: [],
    orderItem: [],
    orderStatusHistory: [],
    auditLog: [],
    contactMessage: [],
  };
}

export class LocalFallbackStore {
  private data: Record<string, any[]>;
  private filePath: string;

  constructor(apiRoot: string) {
    this.filePath = path.join(apiRoot, '.local-dev-db.json');
    if (fs.existsSync(this.filePath)) {
      try {
        this.data = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      } catch {
        this.data = createInitialStore();
        this.save();
      }
    } else {
      this.data = createInitialStore();
      this.save();
    }
  }

  private save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch {
      // ignore write errors
    }
  }

  private matchWhere(row: any, where?: Record<string, any>): boolean {
    if (!where) return true;
    for (const [k, v] of Object.entries(where)) {
      if (v === undefined) continue;
      if (k === 'OR' && Array.isArray(v)) {
        if (!v.some((cond) => this.matchWhere(row, cond))) return false;
        continue;
      }
      if (k === 'AND' && Array.isArray(v)) {
        if (!v.every((cond) => this.matchWhere(row, cond))) return false;
        continue;
      }
      if (k === 'NOT') {
        if (this.matchWhere(row, v)) return false;
        continue;
      }
      // Composite unique keys like entityType_entityId_locale or namespace_key
      if (k === 'entityType_entityId_locale' && v && typeof v === 'object') {
        if (
          row.entityType !== v.entityType ||
          row.entityId !== v.entityId ||
          row.locale !== v.locale
        ) {
          return false;
        }
        continue;
      }
      if (k === 'namespace_key' && v && typeof v === 'object') {
        if (row.namespace !== v.namespace || row.key !== v.key) return false;
        continue;
      }
      if (k === 'adminUserId_roleId' && v && typeof v === 'object') {
        if (row.adminUserId !== v.adminUserId || row.roleId !== v.roleId) return false;
        continue;
      }

      const rowVal = row[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
        if ('in' in v && Array.isArray(v.in)) {
          if (!v.in.includes(rowVal)) return false;
          continue;
        }
        if ('notIn' in v && Array.isArray(v.notIn)) {
          if (v.notIn.includes(rowVal)) return false;
          continue;
        }
        if ('contains' in v) {
          if (
            typeof rowVal !== 'string' ||
            !rowVal.toLowerCase().includes(String(v.contains).toLowerCase())
          ) {
            return false;
          }
          continue;
        }
        if ('not' in v) {
          if (rowVal === v.not) return false;
          continue;
        }
        // Relation filter (e.g. category: { slug: ... } or translations: { some: ... })
        if ('some' in v) {
          const hydrated = this.hydrateRelations(row, { [k]: true });
          const relList = hydrated[k] || [];
          if (!Array.isArray(relList) || !relList.some((item) => this.matchWhere(item, v.some))) {
            return false;
          }
          continue;
        }
        const hydrated = this.hydrateRelations(row, { [k]: true });
        if (!hydrated[k] || !this.matchWhere(hydrated[k], v)) return false;
        continue;
      }

      if (rowVal !== v) return false;
    }
    return true;
  }

  private hydrateRelations(row: any, include?: Record<string, any>, modelName?: string): any {
    if (!row) return row;
    const clone = { ...row };
    if (!include) return clone;

    if (include.translations) {
      if (modelName === 'product' || clone.priceAmount !== undefined) {
        clone.translations = (this.data.productTranslation || []).filter((t) => t.productId === row.id);
      } else if (modelName === 'category' || clone.parentId !== undefined) {
        clone.translations = (this.data.categoryTranslation || []).filter((t) => t.categoryId === row.id);
      } else if (modelName === 'brand' || clone.logoId !== undefined) {
        clone.translations = (this.data.brandTranslation || []).filter((t) => t.brandId === row.id);
      } else if (modelName === 'blogPost' || clone.featuredImageId !== undefined) {
        clone.translations = (this.data.blogPostTranslation || []).filter((t) => t.blogPostId === row.id);
      } else if (modelName === 'page') {
        clone.translations = (this.data.pageTranslation || []).filter((t) => t.pageId === row.id);
      }
    }

    if (include.category) {
      if (modelName === 'blogPost' || clone.featuredImageId !== undefined) {
        clone.category = (this.data.blogCategory || []).find((c) => c.id === row.categoryId) || null;
      } else {
        const cat = (this.data.category || []).find((c) => c.id === row.categoryId) || null;
        clone.category = cat
          ? this.hydrateRelations(cat, typeof include.category === 'object' ? include.category.include : { translations: true }, 'category')
          : null;
      }
    }

    if (include.brand) {
      const brand = (this.data.brand || []).find((b) => b.id === row.brandId) || null;
      clone.brand = brand
        ? this.hydrateRelations(brand, typeof include.brand === 'object' ? include.brand.include : { translations: true }, 'brand')
        : null;
    }

    if (include.images) {
      const imgs = (this.data.productImage || [])
        .filter((img) => img.productId === row.id)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((img) => ({
          ...img,
          mediaAsset: (this.data.mediaAsset || []).find((m) => m.id === img.mediaAssetId) || null,
        }));
      clone.images = imgs;
    }

    if (include.tags) {
      const postTags = (this.data.blogPostTag || [])
        .filter((pt) => pt.blogPostId === row.id)
        .map((pt) => ({
          ...pt,
          blogTag: (this.data.blogTag || []).find((bt) => bt.id === pt.blogTagId) || null,
        }))
        .filter((pt) => pt.blogTag);
      clone.tags = postTags;
    }

    if (include.blocks) {
      clone.blocks = (this.data.pageBlock || [])
        .filter((b) => b.pageId === row.id)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }

    if (include.role) {
      const role = (this.data.role || []).find((r) => r.id === row.roleId) || null;
      if (role) {
        const rps = (this.data.rolePermission || [])
          .filter((rp) => rp.roleId === role.id)
          .map((rp) => ({
            ...rp,
            permission: (this.data.permission || []).find((p) => p.id === rp.permissionId) || null,
          }));
        clone.role = { ...role, rolePermissions: rps };
      }
    }

    if (include.items) {
      clone.items = (this.data.orderItem || []).filter((i) => i.orderId === row.id);
    }
    if (include.guestDetail) {
      clone.guestDetail = (this.data.guestOrderDetail || []).find((g) => g.id === row.guestOrderDetailId) || null;
    }
    if (include.statusHistory) {
      clone.statusHistory = (this.data.orderStatusHistory || []).filter((h) => h.orderId === row.id);
    }

    return clone;
  }

  createDelegate(modelName: string) {
    if (!this.data[modelName]) {
      this.data[modelName] = [];
    }

    return {
      findMany: async (args: any = {}) => {
        let rows = (this.data[modelName] || []).filter((r) => this.matchWhere(r, args.where));
        if (args.orderBy) {
          const orders = Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy];
          rows = [...rows].sort((a, b) => {
            for (const ord of orders) {
              const [field, dir] = Object.entries(ord)[0] || [];
              if (!field) continue;
              if (a[field] < b[field]) return dir === 'desc' ? 1 : -1;
              if (a[field] > b[field]) return dir === 'desc' ? -1 : 1;
            }
            return 0;
          });
        }
        if (typeof args.skip === 'number') rows = rows.slice(args.skip);
        if (typeof args.take === 'number') rows = rows.slice(0, args.take);
        return rows.map((r) => this.hydrateRelations(r, args.include, modelName));
      },

      findFirst: async (args: any = {}) => {
        const list = await this.createDelegate(modelName).findMany({ ...args, take: 1 });
        return list[0] || null;
      },

      findUnique: async (args: any = {}) => {
        const row = (this.data[modelName] || []).find((r) => this.matchWhere(r, args.where));
        return row ? this.hydrateRelations(row, args.include, modelName) : null;
      },

      count: async (args: any = {}) => {
        return (this.data[modelName] || []).filter((r) => this.matchWhere(r, args.where)).length;
      },

      groupBy: async (args: any = {}) => {
        const byField = Array.isArray(args.by) ? args.by[0] : args.by;
        const rows = (this.data[modelName] || []).filter((r) => this.matchWhere(r, args.where));
        const counts = new Map<any, number>();
        for (const r of rows) {
          const key = r[byField];
          counts.set(key, (counts.get(key) || 0) + 1);
        }
        return Array.from(counts.entries()).map(([key, count]) => ({
          [byField]: key,
          _count: { id: count },
        }));
      },

      create: async (args: any = {}) => {
        const now = new Date().toISOString();
        const raw = { ...args.data };
        const id = raw.id || randomUUID();

        // Handle nested translations create
        const translationsCreate = raw.translations?.create;
        const imagesCreate = raw.images?.create;
        const blocksCreate = raw.blocks?.create;
        const itemsCreate = raw.items?.create;
        const statusHistoryCreate = raw.statusHistory?.create;
        delete raw.translations;
        delete raw.images;
        delete raw.blocks;
        delete raw.items;
        delete raw.statusHistory;
        delete raw.roles;

        const newRow = {
          id,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
          ...raw,
        };
        this.data[modelName].push(newRow);

        if (translationsCreate) {
          const list = Array.isArray(translationsCreate) ? translationsCreate : [translationsCreate];
          const transModel = `${modelName}Translation`;
          const fk = `${modelName}Id`;
          if (!this.data[transModel]) this.data[transModel] = [];
          for (const t of list) {
            this.data[transModel].push({ id: randomUUID(), [fk]: id, ...t });
          }
        }

        if (imagesCreate && modelName === 'product') {
          const list = Array.isArray(imagesCreate) ? imagesCreate : [imagesCreate];
          for (const img of list) {
            this.data.productImage.push({ id: randomUUID(), productId: id, createdAt: now, ...img });
          }
        }

        if (blocksCreate && modelName === 'page') {
          const list = Array.isArray(blocksCreate) ? blocksCreate : [blocksCreate];
          for (const b of list) {
            this.data.pageBlock.push({ id: randomUUID(), pageId: id, createdAt: now, ...b });
          }
        }

        if (itemsCreate && modelName === 'order') {
          const list = Array.isArray(itemsCreate) ? itemsCreate : [itemsCreate];
          for (const item of list) {
            this.data.orderItem.push({ id: randomUUID(), orderId: id, ...item });
          }
        }

        if (statusHistoryCreate && modelName === 'order') {
          const list = Array.isArray(statusHistoryCreate) ? statusHistoryCreate : [statusHistoryCreate];
          for (const sh of list) {
            this.data.orderStatusHistory.push({ id: randomUUID(), orderId: id, createdAt: now, ...sh });
          }
        }

        this.save();
        return this.hydrateRelations(newRow, args.include, modelName);
      },

      createMany: async (args: any = {}) => {
        const list = Array.isArray(args.data) ? args.data : [];
        for (const item of list) {
          await this.createDelegate(modelName).create({ data: item });
        }
        return { count: list.length };
      },

      update: async (args: any = {}) => {
        const idx = (this.data[modelName] || []).findIndex((r) => this.matchWhere(r, args.where));
        if (idx === -1) throw new Error(`${modelName} record not found`);
        const current = this.data[modelName][idx];
        const raw = { ...args.data };

        const translationsOp = raw.translations;
        const imagesOp = raw.images;
        delete raw.translations;
        delete raw.images;

        const updated = {
          ...current,
          ...raw,
          updatedAt: new Date().toISOString(),
        };
        this.data[modelName][idx] = updated;

        if (translationsOp) {
          const transModel = `${modelName}Translation`;
          const fk = `${modelName}Id`;
          if (translationsOp.deleteMany !== undefined) {
            this.data[transModel] = (this.data[transModel] || []).filter((t) => t[fk] !== current.id);
          }
          if (translationsOp.create) {
            const list = Array.isArray(translationsOp.create) ? translationsOp.create : [translationsOp.create];
            for (const t of list) {
              this.data[transModel].push({ id: randomUUID(), [fk]: current.id, ...t });
            }
          }
        }

        if (imagesOp && modelName === 'product') {
          if (imagesOp.deleteMany !== undefined) {
            this.data.productImage = (this.data.productImage || []).filter((img) => img.productId !== current.id);
          }
          if (imagesOp.create) {
            const list = Array.isArray(imagesOp.create) ? imagesOp.create : [imagesOp.create];
            for (const img of list) {
              this.data.productImage.push({ id: randomUUID(), productId: current.id, createdAt: new Date().toISOString(), ...img });
            }
          }
        }

        this.save();
        return this.hydrateRelations(updated, args.include, modelName);
      },

      updateMany: async (args: any = {}) => {
        let count = 0;
        this.data[modelName] = (this.data[modelName] || []).map((r) => {
          if (this.matchWhere(r, args.where)) {
            count++;
            return { ...r, ...args.data, updatedAt: new Date().toISOString() };
          }
          return r;
        });
        this.save();
        return { count };
      },

      upsert: async (args: any = {}) => {
        const existing = await this.createDelegate(modelName).findUnique({ where: args.where });
        if (existing) {
          return this.createDelegate(modelName).update({
            where: args.where,
            data: args.update,
            include: args.include,
          });
        }
        return this.createDelegate(modelName).create({
          data: args.create,
          include: args.include,
        });
      },

      delete: async (args: any = {}) => {
        const idx = (this.data[modelName] || []).findIndex((r) => this.matchWhere(r, args.where));
        if (idx === -1) return null;
        const [removed] = this.data[modelName].splice(idx, 1);
        this.save();
        return removed;
      },

      deleteMany: async (args: any = {}) => {
        const before = (this.data[modelName] || []).length;
        this.data[modelName] = (this.data[modelName] || []).filter((r) => !this.matchWhere(r, args.where));
        const count = before - this.data[modelName].length;
        this.save();
        return { count };
      },
    };
  }
}

