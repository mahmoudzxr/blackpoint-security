<div align="center">

<img src="docs/banner.png" alt="BlackPoint Security Platform Banner" width="100%" />

# BlackPoint Security | بلاك بوينت سيكيوريتي

**منصة تجارة إلكترونية وإدارة محتوى متكاملة لأنظمة الأمان والمراقبة — Full-Stack Bilingual Security Systems E-Commerce & Enterprise CMS Platform**

[![Next.js](https://img.shields.io/badge/Next.js-16%20%7C%20React%2019-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![NestJS](https://img.shields.io/badge/NestJS-10%20REST%20API-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-7%20%7C%20MySQL-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4%20RTL%2FLTR-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Live Storefront](https://img.shields.io/badge/Live_Demo-blackpointsec.com-1A6B54?style=for-the-badge&logo=vercel&logoColor=white)](https://blackpointsec.com/ar)

[🌐 Visit Live Storefront](https://blackpointsec.com/ar) · [🛍️ Storefront Showcase](#-storefront-showcase--bilingual-ecommerce) · [🛡️ Admin Control Center](#-admin-portal-showcase--17-operational-modules) · [🏗️ Architecture](#-architecture--tech-stack) · [🚀 Getting Started](#-getting-started)

</div>

---

## ✨ About BlackPoint Security (عن المنصة)

**BlackPoint Security** is a production-deployed, full-stack monorepo platform built for security & surveillance hardware commerce in Egypt (CCTV, Access Control, Biometrics, Security Gates). It combines a **bilingual Arabic RTL / English LTR storefront**, a **17-module enterprise Admin Control Center**, and a **NestJS + Prisma + MySQL REST API** with Redis caching, Meilisearch indexing, WhatsApp order fulfillment, and an interactive facility showroom map.

- 🌐 **True Bilingual Storefront & Admin (`AR` RTL / `EN` LTR):** Instant locale switching with localized slugs, translations tables (`ProductTranslation`, `CategoryTranslation`, `BrandTranslation`, `PageTranslation`, `BlogPostTranslation`), and currency formatting (`EGP` / `جنيه`).
- 🔍 **Multi-Facet Catalog & Dynamic Technical Filters:** Filter 40+ hardware products by category, brand, availability, price range, and dynamic JSON technical specifications (Display, Camera, Face/Fingerprint Capacity) plus side-by-side comparison.
- 🗺️ **Interactive Facility Showroom Map:** Click-to-place `(X, Y)` coordinate hotspots managed directly from the Admin Portal and rendered interactively on the live storefront.
- 📦 **WhatsApp-Verified Order Fulfillment & Tracking:** Guest and registered checkout with Egypt governorate shipping zones, 6-digit `TR-xxxxxx` order tracking, and full status transition history.
- 📈 **Built-In Google SEO Console:** Per-entity bilingual Meta Tags, Focus Keywords, OpenGraph, Custom JSON-LD Schema, dynamic `sitemap.xml` (148+ indexed URLs), 301/302 Redirect Manager, and `robots.txt` rules editor.
- 🔐 **Enterprise RBAC & Audit Logging:** JWT + Passport authentication, Role-Permission matrix, Helmet security headers, rate-limiting (`@nestjs/throttler`), and complete admin activity audit trails.

---

## 🛍️ Storefront Showcase — Bilingual E-Commerce

### 1. Bilingual Homepage (`AR` RTL & `EN` LTR)

| Arabic RTL Homepage · الرئيسية | English LTR Homepage · الواجهة الإنجليزية |
| :---: | :---: |
| <img src="docs/screenshots/01-home-ar.png" alt="Arabic RTL Homepage" width="440" /> | <img src="docs/screenshots/02-home-en.png" alt="English LTR Homepage" width="440" /> |

- **Instant RTL/LTR Switching:** Full layout mirroring, localized navigation, featured/newest/best-seller/special-offer carousels, and quick category cards.
- **Conversion-Focused CTAs:** Direct `Explore Catalog`, `Buy Now`, `Add to Cart`, and `Request Enterprise Quote` flows.

### 2. Multi-Facet Catalog, Product Details & Slide-Out Cart

| Products Catalog & Filters · كتالوج المنتجات | Product Detail & Specs · تفاصيل المنتج |
| :---: | :---: |
| <img src="docs/screenshots/03-products-catalog.png" alt="Products Catalog" width="440" /> | <img src="docs/screenshots/04-product-detail.png" alt="Product Detail" width="440" /> |

| Slide-Out Cart Drawer · سلة المشتريات | Interactive Facility Showroom · خريطة المنشأة التفاعلية |
| :---: | :---: |
| <img src="docs/screenshots/05-cart-drawer.png" alt="Cart Drawer" width="440" /> | <img src="docs/screenshots/06-interactive-map.png" alt="Interactive Facility Map" width="440" /> |

- **Multi-Facet Filtering:** Sidebar filters for categories with live counts, partner brands (`ZKTeco`, `FAAC`, `COMUNELLO`, `TP-Link Tapo`, etc.), availability badges, and dynamic technical specs.
- **Product Detail Page:** Hover-to-zoom image gallery, structured specifications table, 12-month warranty badges, WhatsApp direct inquiry, and related products.
- **Interactive Showroom:** Visual facility layout displaying live security deployment hotspots synced from the Admin CMS.

### 3. B2B Solutions, Quote Requests, Order Tracking & Company Profile

| Engineering Solutions · الحلول الهندسية | Official B2B Quote · طلب عرض سعر |
| :---: | :---: |
| <img src="docs/screenshots/07-solutions.png" alt="Engineering Solutions" width="440" /> | <img src="docs/screenshots/08-quote-request.png" alt="Request a Quote" width="440" /> |

| Live Order Tracking · تتبع الطلب | About Us & Contact · عن الشركة والتواصل |
| :---: | :---: |
| <img src="docs/screenshots/09-track-order.png" alt="Track Order" width="440" /> | <img src="docs/screenshots/10-about-contact.png" alt="About and Contact" width="440" /> |

- **B2B Enterprise Funnel:** Dedicated vertical solutions (Offices, Factories, Parking Systems) and structured quote request intake.
- **Self-Service Order Tracking:** Customers enter their `TR-xxxxxx` tracking ID to inspect live fulfillment status.

---

## 🛡️ Admin Portal Showcase — 17 Operational Modules

### 1. Executive Dashboard (`EN` & `AR`) & Product Catalog

| Admin Dashboard (English) · لوحة التحكم | Admin Dashboard (Arabic RTL) · لوحة التحكم بالعربية |
| :---: | :---: |
| <img src="docs/screenshots/11-admin-dashboard-en.png" alt="Admin Dashboard EN" width="440" /> | <img src="docs/screenshots/12-admin-dashboard-ar.png" alt="Admin Dashboard AR" width="440" /> |

| Product Catalog Manager · إدارة المنتجات | Product Editor — General & Pricing · تعديل المنتج |
| :---: | :---: |
| <img src="docs/screenshots/13-admin-products.png" alt="Admin Products Table" width="440" /> | <img src="docs/screenshots/14-admin-product-general.png" alt="Product Editor General" width="440" /> |

### 2. Bilingual Content, Per-Product SEO & Order Fulfillment

| Product Editor — Bilingual Specs · المحتوى والمواصفات | Product Editor — SEO & JSON-LD · إعدادات السيو |
| :---: | :---: |
| <img src="docs/screenshots/15-admin-product-content.png" alt="Product Editor Content" width="440" /> | <img src="docs/screenshots/16-admin-product-seo.png" alt="Product Editor SEO" width="440" /> |

| Orders & WhatsApp Fulfillment · إدارة الطلبات | Homepage & Interactive Hotspots · خريطة العرض التفاعلية |
| :---: | :---: |
| <img src="docs/screenshots/17-admin-orders.png" alt="Orders Management" width="440" /> | <img src="docs/screenshots/18-admin-homepage-hotspots.png" alt="Homepage Hotspots Editor" width="440" /> |

### 3. SEO Console, Egypt Shipping Zones, Brands & Blog CMS

| Google SEO Console & Sitemap · مركز السيو | Egypt Governorate Shipping · مناطق الشحن |
| :---: | :---: |
| <img src="docs/screenshots/19-admin-seo-console.png" alt="Google SEO Console" width="440" /> | <img src="docs/screenshots/20-admin-shipping-zones.png" alt="Shipping Zones" width="440" /> |

| Partner Brands Directory · العلامات التجارية | Bilingual Blog CMS · إدارة المدونة |
| :---: | :---: |
| <img src="docs/screenshots/21-admin-brands.png" alt="Brands Manager" width="440" /> | <img src="docs/screenshots/22-admin-blog.png" alt="Blog CMS" width="440" /> |

---

## 🏗️ Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Storefront Web App** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Nodemailer |
| **Admin Control Center** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Custom RTL/LTR Context |
| **Backend REST API** | NestJS 10 · Express · Passport JWT · `class-validator` · Helmet · `@nestjs/throttler` |
| **Database & ORM** | Prisma 7 (`@prisma/adapter-mariadb` / MySQL) · 29 Relational Models |
| **Caching & Search** | Redis (`ioredis`) · Meilisearch |
| **Media & Assets** | Multer Uploads · Organized `MediaFolder` & `MediaAsset` Library |

```text
blackpoint-security/
├── storefront/                 # Bilingual Next.js 16 Customer Storefront (/ar, /en)
│   ├── src/app/[locale]/       # Home, Products, Brands, Solutions, Projects, Blog, Quote, Checkout, Track
│   ├── src/app/sitemap.xml/    # Dynamic XML Sitemap route handler
│   ├── src/app/robots.txt/     # Dynamic robots.txt route handler
│   └── src/components/         # ProductCatalog, Showroom, CartDrawer, CheckoutForm, QuickQuoteForm
├── admin/                      # Dedicated Next.js 16 Admin Control Center (17 Modules)
│   ├── src/app/                # Dashboard, Products, Categories, Brands, Orders, Shipping, SEO, CMS, Logs
│   └── src/components/         # ProductEditor, OrdersManager, HomepageEditor, SeoCenterManager, etc.
├── api/                        # NestJS 10 Modular REST API
│   ├── prisma/schema.prisma    # 29-model relational schema (RBAC, Commerce, CMS, SEO, Audit)
│   └── src/
│       ├── common/             # Prisma, Redis, Audit, Filters, Interceptors
│       └── modules/            # 17 domain modules (auth, products, orders, seo, search, media, ...)
└── docs/                       # Banner & 22 live desktop showcase screenshots
```

---

## 🗄️ Database Overview (29 Prisma Models)

- **RBAC & Security (6 models):** `AdminUser`, `Role`, `Permission`, `RolePermission`, `AdminUserRole`, `AuditLog`.
- **Catalog & Media (8 models):** `Category`, `CategoryTranslation`, `Brand`, `BrandTranslation`, `Product`, `ProductTranslation`, `ProductImage`, `MediaFolder`, `MediaAsset`.
- **Customers & Orders (7 models):** `Customer`, `CustomerAddress`, `Wishlist`, `ShippingZone`, `GuestOrderDetail`, `Order`, `OrderItem`, `OrderStatusHistory`.
- **CMS & Blog (7 models):** `Page`, `PageTranslation`, `PageBlock`, `BlogCategory`, `BlogTag`, `BlogPostTag`, `BlogPost`, `BlogPostTranslation`.
- **SEO & Operations (5 models):** `SeoMetadata`, `Redirect`, `RobotsRule`, `Setting`, `ContactMessage`.

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/zxrelking/blackpoint-security.git
cd blackpoint-security
```

### 2. Configure Environment Variables

Copy each `.env.example` to `.env` and fill in your local credentials (never commit `.env` files):

```bash
cp api/.env.example api/.env
cp admin/.env.example admin/.env
cp storefront/.env.example storefront/.env
```

### 3. Run the NestJS API

```bash
cd api
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```

### 4. Run the Storefront & Admin Portal

```bash
# Terminal 2 — Customer Storefront (http://localhost:3000)
cd storefront
npm install
npm run dev

# Terminal 3 — Admin Portal (http://localhost:3001)
cd admin
npm install
npm run dev
```

---

<div align="center">
  <sub>Built with ❤️ using Next.js 16, NestJS & Prisma — <strong>BlackPoint Security (بلاك بوينت سيكيوريتي)</strong></sub>
</div>
