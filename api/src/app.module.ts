import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { CommonModule } from './common/common.module';
import { RedisThrottlerStorage } from './common/redis/redis-throttler-storage';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';
import { OrdersModule } from './modules/orders/orders.module';
import { HealthModule } from './modules/health/health.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { BrandsModule } from './modules/brands/brands.module';
import { MediaModule } from './modules/media/media.module';
import { SettingsModule } from './modules/settings/settings.module';
import { ShippingModule } from './modules/shipping/shipping.module';
import { AuditModule } from './modules/audit/audit.module';
import { PagesModule } from './modules/pages/pages.module';
import { BlogModule } from './modules/blog/blog.module';
import { SeoModule } from './modules/seo/seo.module';
import { RedirectsModule } from './modules/redirects/redirects.module';
import { RobotsModule } from './modules/robots/robots.module';
import { SearchModule } from './modules/search/search.module';
import { ContactMessagesModule } from './modules/contact-messages/contact-messages.module';

@Module({
  imports: [
    CommonModule,
    ThrottlerModule.forRootAsync({
      inject: [RedisThrottlerStorage],
      useFactory: (storage: RedisThrottlerStorage) => ({
        throttlers: [{ ttl: 60000, limit: 60 }],
        storage,
      }),
    }),
    AuthModule,
    ProductsModule,
    OrdersModule,
    HealthModule,
    CategoriesModule,
    BrandsModule,
    MediaModule,
    SettingsModule,
    ShippingModule,
    AuditModule,
    PagesModule,
    BlogModule,
    SeoModule,
    RedirectsModule,
    RobotsModule,
    SearchModule,
    ContactMessagesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule {}
