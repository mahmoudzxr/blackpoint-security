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
import * as bcrypt from 'bcryptjs';

describe('Auth & RBAC Integration', () => {
  let app: any;
  let prismaMock: any;
  let auditMock: any;

  beforeAll(async () => {
    prismaMock = {
      adminUser: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      adminUserRole: {
        findMany: jest.fn(),
      },
      setting: {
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

  describe('POST /v1/admin/auth/login', () => {
    it('should successfully log in active admin and return JWT', async () => {
      const mockPasswordHash = await bcrypt.hash('Admin123!', 10);
      prismaMock.adminUser.findUnique.mockResolvedValue({
        id: 'admin-id-123',
        email: 'admin@example.com',
        fullName: 'Super Admin',
        passwordHash: mockPasswordHash,
        status: 'active',
      });
      prismaMock.adminUser.update.mockResolvedValue({});
      prismaMock.adminUserRole.findMany.mockResolvedValue([
        {
          role: {
            name: 'super_admin',
            rolePermissions: [
              { permission: { key: 'products.read' } },
            ],
          },
        },
      ]);

      const res = await request(app.getHttpServer())
        .post('/v1/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'Admin123!' })
        .expect(200);

      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.email).toBe('admin@example.com');
    });

    it('should return 401 for incorrect password', async () => {
      const mockPasswordHash = await bcrypt.hash('Admin123!', 10);
      prismaMock.adminUser.findUnique.mockResolvedValue({
        id: 'admin-id-123',
        email: 'admin@example.com',
        passwordHash: mockPasswordHash,
        status: 'active',
      });

      await request(app.getHttpServer())
        .post('/v1/admin/auth/login')
        .send({ email: 'admin@example.com', password: 'WrongPassword' })
        .expect(401);
    });
  });
});

