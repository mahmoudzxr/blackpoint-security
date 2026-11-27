jest.mock('meilisearch', () => {
  return {
    MeiliSearch: jest.fn().mockImplementation(() => {
      return {
        index: jest.fn().mockReturnValue({
          updateSettings: jest.fn().mockResolvedValue({}),
          addDocuments: jest.fn().mockResolvedValue({}),
          deleteDocument: jest.fn().mockResolvedValue({}),
          search: jest.fn().mockResolvedValue({ hits: [] }),
        }),
      };
    }),
  };
});

import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/common/prisma/prisma.service';
import { AuditService } from '../src/common/audit/audit.service';

describe('Checkout & WhatsApp Integration', () => {
  let app: any;
  let prismaMock: any;
  let auditMock: any;

  beforeAll(async () => {
    prismaMock = {
      setting: {
        findUnique: jest.fn(),
        upsert: jest.fn(),
      },
      guestOrderDetail: {
        create: jest.fn(),
      },
      order: {
        create: jest.fn(),
      },
      adminUser: {
        findUnique: jest.fn(),
      },
    };
    auditMock = {
      log: jest.fn(),
    };
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(AuditService)
      .useValue(auditMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /v1/checkout/whatsapp', () => {
    it('should create a guest order and return wa.me link with order details', async () => {
      prismaMock.setting.findUnique.mockResolvedValue({
        value: '1005',
      });
      prismaMock.setting.upsert.mockResolvedValue({});
      prismaMock.guestOrderDetail.create.mockResolvedValue({
        id: 'guest-id-123',
      });
      prismaMock.order.create.mockResolvedValue({
        id: 'order-id-456',
        orderNumber: 'BP-20260609-1006',
        trackingNumber: 'TR-123456',
      });

      const payload = {
        customerName: 'Ahmad Ali',
        phone: '01012345678',
        governorate: 'Cairo',
        city: 'Nasr City',
        addressLine: 'Block 12, Street 5',
        notes: 'Please call before delivery',
        items: [
          {
            productId: 'prod-uuid-1',
            productName: 'Security Camera Pro',
            price: 1500,
            quantity: 2,
          },
        ],
      };

      const res = await request(app.getHttpServer())
        .post('/v1/checkout/whatsapp')
        .send(payload)
        .expect(201);

      expect(res.body.data.orderNumber).toBeDefined();
      expect(res.body.data.trackingNumber).toBeDefined();
      expect(res.body.data.whatsappUrl).toContain('https://wa.me/');
      expect(res.body.data.whatsappUrl).toContain('Ahmad%20Ali');
      expect(res.body.data.whatsappUrl).toContain('Security%20Camera%20Pro');
    });
  });
});

