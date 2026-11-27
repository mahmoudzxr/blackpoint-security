import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

let connectionString = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL!;
if (connectionString.startsWith('prisma+postgres://') && !process.env.DIRECT_DATABASE_URL) {
  try {
    const urlObj = new URL(connectionString);
    const apiKey = urlObj.searchParams.get('api_key');
    if (apiKey) {
      const decoded = Buffer.from(apiKey, 'base64').toString('utf-8');
      const parsed = JSON.parse(decoded);
      if (parsed.databaseUrl) {
        connectionString = parsed.databaseUrl;
      }
    }
  } catch (e) {
    console.error('Failed to parse prisma+postgres API key:', e);
  }
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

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
  'settings.read', 'settings.update',
  'shipping.create', 'shipping.read', 'shipping.update', 'shipping.delete',
  'admin_users.create', 'admin_users.read', 'admin_users.update', 'admin_users.delete',
  'roles.create', 'roles.read', 'roles.update', 'roles.delete',
  'audit_logs.read',
] as const;

const ROLES_CONFIG: { name: string; description: string; isSystem: boolean; permissions: string[] }[] = [
  {
    name: 'Super Admin',
    description: 'Full system access including user management, settings, and audit logs',
    isSystem: true,
    permissions: [...PERMISSIONS],
  },
  {
    name: 'Admin',
    description: 'Most operational permissions except destructive system settings',
    isSystem: true,
    permissions: PERMISSIONS.filter((p) =>
      !p.startsWith('admin_users.') &&
      !p.startsWith('roles.') &&
      !p.startsWith('audit_logs.') &&
      !p.startsWith('settings.')
    ),
  },
  {
    name: 'Store Manager',
    description: 'Products, categories, inventory, orders, customers',
    isSystem: true,
    permissions: PERMISSIONS.filter((p) =>
      p.startsWith('products.') ||
      p.startsWith('categories.') ||
      p.startsWith('brands.') ||
      p.startsWith('orders.') ||
      p === 'customers.read'
    ),
  },
  {
    name: 'SEO Manager',
    description: 'SEO metadata, redirects, robots, sitemap preview',
    isSystem: true,
    permissions: PERMISSIONS.filter((p) =>
      p.startsWith('seo.') ||
      p.startsWith('redirects.') ||
      p.startsWith('robots.')
    ),
  },
  {
    name: 'Content Manager',
    description: 'Pages, homepage, blog, media',
    isSystem: true,
    permissions: PERMISSIONS.filter((p) =>
      p.startsWith('pages.') ||
      p.startsWith('blog.') ||
      p.startsWith('media.')
    ),
  },
  {
    name: 'Order Manager',
    description: 'Orders, customers read, shipping read',
    isSystem: true,
    permissions: PERMISSIONS.filter((p) =>
      p.startsWith('orders.') ||
      p === 'customers.read' ||
      p.startsWith('shipping.read')
    ),
  },
  {
    name: 'Customer Support',
    description: 'Orders read/update notes, customers read; no product or SEO writes',
    isSystem: true,
    permissions: ['orders.read', 'orders.update', 'customers.read'],
  },
];

const SHIPPING_ZONES = [
  { name: 'Cairo', code: 'CAIRO', costAmount: 4500 },
  { name: 'Giza', code: 'GIZA', costAmount: 4500 },
  { name: 'Alexandria', code: 'ALEX', costAmount: 5000 },
  { name: 'Sharqia', code: 'SHARQIA', costAmount: 5500 },
  { name: 'Dakahlia', code: 'DAKAHLIA', costAmount: 5500 },
  { name: 'Beheira', code: 'BEHEIRA', costAmount: 5500 },
  { name: 'Gharbia', code: 'GHARBIA', costAmount: 5500 },
  { name: 'Monufia', code: 'MONUFIA', costAmount: 5500 },
  { name: 'Qalyubia', code: 'QALYUBIA', costAmount: 5000 },
  { name: 'Kafr El Sheikh', code: 'KAFRELSHEIKH', costAmount: 6000 },
  { name: 'Damietta', code: 'DAMIETTA', costAmount: 6000 },
  { name: 'Port Said', code: 'PORTSAID', costAmount: 6000 },
  { name: 'Ismailia', code: 'ISMAILIA', costAmount: 6000 },
  { name: 'Suez', code: 'SUEZ', costAmount: 6000 },
  { name: 'Fayoum', code: 'FAYOUM', costAmount: 6500 },
  { name: 'Beni Suef', code: 'BENISUEF', costAmount: 6500 },
  { name: 'Minya', code: 'MINYA', costAmount: 7000 },
  { name: 'Asyut', code: 'ASYUT', costAmount: 7000 },
  { name: 'Sohag', code: 'SOHAG', costAmount: 7500 },
  { name: 'Qena', code: 'QENA', costAmount: 7500 },
  { name: 'Luxor', code: 'LUXOR', costAmount: 8000 },
  { name: 'Aswan', code: 'ASWAN', costAmount: 8500 },
  { name: 'Red Sea', code: 'REDSEA', costAmount: 8000 },
  { name: 'New Valley', code: 'NEWVALLEY', costAmount: 10000 },
  { name: 'Matrouh', code: 'MATROUH', costAmount: 9500 },
  { name: 'North Sinai', code: 'NORTHSINAI', costAmount: 9000 },
  { name: 'South Sinai', code: 'SOUTHSINAI', costAmount: 8500 },
];

const CATEGORIES: { slug: string; translations: { locale: string; name: string }[] }[] = [
  {
    slug: 'cctv',
    translations: [
      { locale: 'en', name: 'Cameras' },
      { locale: 'ar', name: 'كاميرات المراقبة' },
    ],
  },
  {
    slug: 'security-systems',
    translations: [
      { locale: 'en', name: 'Security Systems' },
      { locale: 'ar', name: 'الأنظمة الأمنية' },
    ],
  },
  {
    slug: 'access-control',
    translations: [
      { locale: 'en', name: 'Access Control' },
      { locale: 'ar', name: 'أنظمة التحكم بالدخول' },
    ],
  },
  {
    slug: 'networking',
    translations: [
      { locale: 'en', name: 'Networking' },
      { locale: 'ar', name: 'الشبكات' },
    ],
  },
  {
    slug: 'cables-connectors',
    translations: [
      { locale: 'en', name: 'Cables & Connectors' },
      { locale: 'ar', name: 'الكابلات والتوصيلات' },
    ],
  },
  {
    slug: 'power-supplies',
    translations: [
      { locale: 'en', name: 'Power Supplies' },
      { locale: 'ar', name: 'مصادر الطاقة' },
    ],
  },
  {
    slug: 'tools-accessories',
    translations: [
      { locale: 'en', name: 'Tools & Accessories' },
      { locale: 'ar', name: 'الأدوات والإكسسوارات' },
    ],
  },
  {
    slug: 'smart-home',
    translations: [
      { locale: 'en', name: 'Smart Home' },
      { locale: 'ar', name: 'المنزل الذكي' },
    ],
  },
  {
    slug: 'cctv-accessories',
    translations: [
      { locale: 'en', name: 'CCTV Accessories' },
      { locale: 'ar', name: 'إكسسوارات كاميرات المراقبة' },
    ],
  },
  {
    slug: 'installation-kits',
    translations: [
      { locale: 'en', name: 'Installation Kits' },
      { locale: 'ar', name: 'حقائب وأدوات التركيب' },
    ],
  },
  {
    slug: 'gates',
    translations: [
      { locale: 'en', name: 'Security Gates' },
      { locale: 'ar', name: 'البوابات الأمنية' },
    ],
  },
];

async function main() {
  console.log('Seeding database...');

  // 1. Seed Permissions
  const permissionData = PERMISSIONS.map((permKey) => ({
    key: permKey,
    description: `Ability to ${permKey.replace('.', ' ')}`,
  }));
  await prisma.permission.createMany({
    data: permissionData,
    skipDuplicates: true,
  });
  console.log(`Seeded ${PERMISSIONS.length} permissions`);

  // 2. Seed Roles
  const rolesData = ROLES_CONFIG.map((rc) => ({
    name: rc.name,
    description: rc.description,
    isSystem: rc.isSystem,
  }));
  await prisma.role.createMany({
    data: rolesData,
    skipDuplicates: true,
  });

  const allRoles = await prisma.role.findMany();
  const allPermissions = await prisma.permission.findMany();

  // 3. Seed RolePermissions
  const rolePermissionsData: { roleId: string; permissionId: string }[] = [];
  for (const rc of ROLES_CONFIG) {
    const role = allRoles.find((r) => r.name === rc.name);
    if (!role) continue;
    const permissionIds = allPermissions
      .filter((p) => rc.permissions.includes(p.key))
      .map((p) => p.id);
    for (const permId of permissionIds) {
      rolePermissionsData.push({
        roleId: role.id,
        permissionId: permId,
      });
    }
  }
  await prisma.rolePermission.createMany({
    data: rolePermissionsData,
    skipDuplicates: true,
  });
  console.log(`Seeded ${ROLES_CONFIG.length} roles with permissions`);

  // 4. Seed Admin User
  const superAdminRole = allRoles.find((r) => r.name === 'Super Admin');
  if (!superAdminRole) {
    throw new Error('Super Admin role not found after seeding');
  }
  const passwordHash = '$2b$10$fWKHfTfFNOQi3xMLHIIlFuHqUmncmYTpvvL2MpzBdhGIuhxkXvEqe';
  const adminUser = await prisma.adminUser.upsert({
    where: { email: 'admin@example.com' },
    update: { passwordHash, fullName: 'Super Admin', status: 'active' },
    create: { email: 'admin@example.com', passwordHash, fullName: 'Super Admin', status: 'active' },
  });

  const mohmoodPasswordHash = '$2b$10$0DlqY1Re2ve546lPvEOJP.5C5OUmzFGEeHHbQoolmQEDPT9baTG0u';
  const mohmoodUser = await prisma.adminUser.upsert({
    where: { email: 'mohmoodetamer@gmail.com' },
    update: { passwordHash: mohmoodPasswordHash, fullName: 'Mohmood Etamer', status: 'active' },
    create: { email: 'mohmoodetamer@gmail.com', passwordHash: mohmoodPasswordHash, fullName: 'Mohmood Etamer', status: 'active' },
  });

  await prisma.adminUserRole.upsert({
    where: { adminUserId_roleId: { adminUserId: adminUser.id, roleId: superAdminRole.id } },
    update: {},
    create: { adminUserId: adminUser.id, roleId: superAdminRole.id },
  });

  await prisma.adminUserRole.upsert({
    where: { adminUserId_roleId: { adminUserId: mohmoodUser.id, roleId: superAdminRole.id } },
    update: {},
    create: { adminUserId: mohmoodUser.id, roleId: superAdminRole.id },
  });
  console.log('Seeded admin user: admin@example.com / Admin123!');

  // 5. Seed Shipping Zones
  const shippingZonesData = SHIPPING_ZONES.map((zone) => ({
    name: zone.name,
    code: zone.code,
    costAmount: zone.costAmount,
  }));
  await prisma.shippingZone.createMany({
    data: shippingZonesData,
    skipDuplicates: true,
  });
  console.log(`Seeded ${SHIPPING_ZONES.length} shipping zones`);

  // 6. Seed Categories & Translations
  const categoriesData = CATEGORIES.map((cat) => ({
    slug: cat.slug,
    status: 'published' as const,
  }));
  await prisma.category.createMany({
    data: categoriesData,
    skipDuplicates: true,
  });

  const allCategories = await prisma.category.findMany();
  const categoryTranslationsData: { categoryId: string; locale: string; name: string }[] = [];
  for (const cat of CATEGORIES) {
    const category = allCategories.find((c) => c.slug === cat.slug);
    if (!category) continue;
    for (const t of cat.translations) {
      categoryTranslationsData.push({
        categoryId: category.id,
        locale: t.locale,
        name: t.name,
      });
    }
  }
  await prisma.categoryTranslation.createMany({
    data: categoryTranslationsData,
    skipDuplicates: true,
  });
  console.log(`Seeded ${CATEGORIES.length} categories with translations`);

  // 7. Seed Initial Products
  const accessControl = allCategories.find((c) => c.slug === 'access-control');
  const gates = allCategories.find((c) => c.slug === 'gates');
  const cctv = allCategories.find((c) => c.slug === 'cctv');

  if (!accessControl || !gates || !cctv) {
    throw new Error('Required categories for products not found');
  }

  const seedProducts = [
    {
      slug: 'bp-500-biometric-scanner',
      priceAmount: 4500,
      salePriceAmount: 3999,
      status: 'published' as any,
      categoryId: accessControl.id,
      isBestSeller: true,
      isFeatured: true,
      translations: [
        { locale: 'en', name: 'BP-500 Biometric Fingerprint Scanner', description: 'Professional biometric access control scanner with electric blue LED status indicator and high-speed recognition module.' },
        { locale: 'ar', name: 'جهاز البصمة البيومتري BP-500', description: 'جهاز تحكم في الوصول بالبصمة احترافي مع مؤشر LED أزرق.' }
      ],
      specifications: {
        en: [
          { key: 'Sensor', value: 'Optical Crystal' },
          { key: 'User Capacity', value: '5,000 users' },
          { key: 'Interfaces', value: 'TCP/IP, USB Host, Relay' }
        ],
        ar: [
          { key: 'الحساس', value: 'بلورة بصرية' },
          { key: 'سعة المستخدمين', value: '5,000 مستخدم' },
          { key: 'الواجهات', value: 'TCP/IP, USB Host, Relay' }
        ]
      }
    },
    {
      slug: 'sg-1000-smart-security-gate',
      priceAmount: 18000,
      salePriceAmount: null,
      status: 'published' as any,
      categoryId: gates.id,
      isFeatured: true,
      translations: [
        { locale: 'en', name: 'SG-1000 Smart Security Gate', description: 'Stainless steel turnstile gate for office and transit access control.' },
        { locale: 'ar', name: 'بوابة أمنية ذكية SG-1000', description: 'بوابة دوارة من الفولاذ المقاوم للصدأ للتحكم بالدخول.' }
      ],
      specifications: {
        en: [
          { key: 'Material', value: 'SUS304 Stainless Steel' },
          { key: 'Lane Width', value: '550mm' }
        ],
        ar: [
          { key: 'المادة', value: 'فولاذ مقاوم للصدأ SUS304' },
          { key: 'عرض الممر', value: '550 مم' }
        ]
      }
    },
    {
      slug: 'cctv-4k-outdoor-dome-camera',
      priceAmount: 3200,
      salePriceAmount: 2800,
      status: 'published' as any,
      categoryId: cctv.id,
      isBestSeller: true,
      translations: [
        { locale: 'en', name: 'CCTV-4K Outdoor Dome Camera', description: 'Weatherproof 8MP dome surveillance camera with infrared night vision.' },
        { locale: 'ar', name: 'كاميرا مراقبة خارجية CCTV-4K', description: 'كاميرا مراقبة خارجية بدقة 8 ميجابكسل مع رؤية ليلية بالأشعة تحت الحمراء.' }
      ],
      specifications: {
        en: [
          { key: 'Resolution', value: '4K Ultra HD (8MP)' },
          { key: 'IP Rating', value: 'IP67 waterproof' }
        ],
        ar: [
          { key: 'الدقة', value: '4K فائقة الوضوح (8 ميجابكسل)' },
          { key: 'مقاومة الماء', value: 'معيار مقاومة الماء IP67' }
        ]
      }
    }
  ];

  const productSlugs = seedProducts.map((p) => p.slug);
  const productsData = seedProducts.map((prod) => ({
    slug: prod.slug,
    priceAmount: prod.priceAmount,
    salePriceAmount: prod.salePriceAmount,
    status: prod.status,
    categoryId: prod.categoryId,
    isBestSeller: prod.isBestSeller || false,
    isFeatured: prod.isFeatured || false,
    specifications: prod.specifications || {},
  }));
  await prisma.product.createMany({
    data: productsData,
    skipDuplicates: true,
  });

  const allProducts = await prisma.product.findMany({
    where: { slug: { in: productSlugs } },
  });

  const productTranslationsData: { productId: string; locale: string; name: string; description: string }[] = [];
  for (const prod of seedProducts) {
    const product = allProducts.find((p) => p.slug === prod.slug);
    if (!product) continue;
    for (const t of prod.translations) {
      productTranslationsData.push({
        productId: product.id,
        locale: t.locale,
        name: t.name,
        description: t.description,
      });
    }
  }
  await prisma.productTranslation.createMany({
    data: productTranslationsData,
    skipDuplicates: true,
  });

  console.log(`Seeded ${seedProducts.length} initial products`);
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
