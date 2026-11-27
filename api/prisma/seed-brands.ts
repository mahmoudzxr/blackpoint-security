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

async function main() {
  const prisma = new PrismaClient({ adapter });

  console.log('Finding or creating Dahua brand...');
  let dahua = await prisma.brand.findFirst({
    where: { slug: 'dahua' },
  });

  if (!dahua) {
    dahua = await prisma.brand.create({
      data: {
        slug: 'dahua',
        status: 'published',
        translations: {
          create: [
            { locale: 'en', name: 'Dahua', description: 'Dahua Technology' },
            { locale: 'ar', name: 'دوا', description: 'دوا تكنولوجي' },
          ],
        },
      },
    });
  }
  console.log('Dahua brand ID:', dahua.id);

  console.log('Finding or creating ZKTeco brand...');
  let zkteco = await prisma.brand.findFirst({
    where: { slug: 'zkteco' },
  });

  if (!zkteco) {
    zkteco = await prisma.brand.create({
      data: {
        slug: 'zkteco',
        status: 'published',
        translations: {
          create: [
            { locale: 'en', name: 'ZKTeco', description: 'ZKTeco Biometrics' },
            { locale: 'ar', name: 'زد كي تيكو', description: 'زد كي تيكو للبيومتريكس' },
          ],
        },
      },
    });
  }
  console.log('ZKTeco brand ID:', zkteco.id);

  // Update products
  console.log('Updating product cctv-4k-outdoor-dome-camera...');
  await prisma.product.update({
    where: { slug: 'cctv-4k-outdoor-dome-camera' },
    data: {
      brand: { connect: { id: dahua.id } },
      isFreeDelivery: true,
    },
  });

  console.log('Updating product sg-1000-smart-security-gate...');
  await prisma.product.update({
    where: { slug: 'sg-1000-smart-security-gate' },
    data: {
      brand: { connect: { id: zkteco.id } },
      isFreeDelivery: false,
    },
  });

  console.log('Updating product bp-500-biometric-scanner...');
  await prisma.product.update({
    where: { slug: 'bp-500-biometric-scanner' },
    data: {
      brand: { connect: { id: zkteco.id } },
      isFreeDelivery: true,
    },
  });

  console.log('Database updated successfully!');
  await pool.end();
}

main().catch(console.error);
