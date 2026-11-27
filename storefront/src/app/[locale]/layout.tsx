import { Space_Grotesk, Inter, Public_Sans } from "next/font/google";
import { Metadata } from "next";
import Script from "next/script";
import { CartProvider } from "@/lib/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingBadges from "@/components/FloatingBadges";
import { API_BASE_URL } from "@/lib/api";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

async function getGlobalSeoSettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/settings`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const body = await res.json();
      const data = body?.data ?? body ?? {};
      if (data?.seo_search_console_config) {
        return typeof data.seo_search_console_config === "string"
          ? JSON.parse(data.seo_search_console_config)
          : data.seo_search_console_config;
      }
    }
  } catch {
    // fallback to defaults
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const seoCfg = await getGlobalSeoSettings();

  const siteUrl =
    seoCfg?.canonicalDomain ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://blackpointsec.com";

  const defaultTitle = isAr
    ? seoCfg?.siteTitleAr ||
      "بلاك بوينت للأنظمة الأمنية | بوابات الجراجات والتحكم بالدخول وكاميرات المراقبة في مصر"
    : seoCfg?.siteTitleEn ||
      "Black Point Security | Automatic Barriers, Access Control & CCTV Solutions in Egypt";

  const defaultDescription = isAr
    ? seoCfg?.siteDescriptionAr ||
      "بلاك بوينت للأنظمة الأمنية تقدم بوابات الجراجات الأوتوماتيكية، بوابات عبور الأفراد، أجهزة البصمة والتحكم في الدخول، وكاميرات المراقبة الذكية في مصر مع التركيب والضمان."
    : seoCfg?.siteDescriptionEn ||
      "Enterprise security technology provider in Egypt specializing in automatic parking barriers, turnstile gates, biometric access control, and 4K IP CCTV surveillance.";

  const rawKeywords = isAr
    ? seoCfg?.globalKeywordsAr ||
      "بوابات جراجات, بوابات الكترونية, التحكم في الدخول, كاميرات مراقبة, بوابات أفراد, بلاك بوينت"
    : seoCfg?.globalKeywordsEn ||
      "automatic barrier gate egypt, access control systems, turnstile gates, cctv surveillance, zkteco egypt, hikvision, dahua, black point security";

  const keywords = String(rawKeywords)
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  // Clean verification code if user pasted full <meta name="google-site-verification" content="..." />
  let googleVerification = seoCfg?.googleSiteVerification || "";
  const matchContent = googleVerification.match(/content=["']([^"']+)["']/i);
  if (matchContent && matchContent[1]) {
    googleVerification = matchContent[1];
  }

  let bingVerification = seoCfg?.bingSiteVerification || "";
  const matchBing = bingVerification.match(/content=["']([^"']+)["']/i);
  if (matchBing && matchBing[1]) {
    bingVerification = matchBing[1];
  }

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: isAr
        ? `%s | ${seoCfg?.brandSuffixAr || "بلاك بوينت للأنظمة الأمنية"}`
        : `%s | ${seoCfg?.brandSuffixEn || "Black Point Security"}`,
    },
    description: defaultDescription,
    keywords,
    robots: seoCfg?.defaultRobots || "index, follow, max-image-preview:large, max-snippet:-1",
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        "en-US": `${siteUrl}/en`,
        "ar-EG": `${siteUrl}/ar`,
        "x-default": `${siteUrl}/en`,
      },
    },
    openGraph: {
      type: "website",
      locale: isAr ? "ar_EG" : "en_US",
      url: `${siteUrl}/${locale}`,
      siteName: isAr ? "بلاك بوينت للأنظمة الأمنية" : "Black Point Security",
      title: defaultTitle,
      description: defaultDescription,
      images: [
        {
          url: seoCfg?.ogImageUrl || `${siteUrl}/logo.png`,
          width: 1200,
          height: 630,
          alt: "Black Point Security Technology",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: defaultDescription,
    },
    verification: {
      ...(googleVerification ? { google: googleVerification } : {}),
      ...(bingVerification
        ? {
            other: {
              "msvalidate.01": bingVerification,
            },
          }
        : {}),
    },
  };
}

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  const isRtl = locale === "ar";
  const direction = isRtl ? "rtl" : "ltr";
  const seoCfg = await getGlobalSeoSettings();

  const siteUrl =
    seoCfg?.canonicalDomain ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://blackpointsec.com";

  const gaMeasurementId = seoCfg?.googleAnalyticsId?.trim() || "";
  const gtmId = seoCfg?.googleTagManagerId?.trim() || "";

  // WebSite + Sitelinks Searchbox + LocalBusiness Structured Data for Google Search
  const globalSchema = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: isRtl ? "بلاك بوينت للأنظمة الأمنية" : "Black Point Security",
      alternateName: ["Black Point Security", "بلاك بوينت"],
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${siteUrl}/${locale}/products?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SecuritySystemInstallationService",
      name: "Black Point Security",
      image: `${siteUrl}/logo.png`,
      url: siteUrl,
      telephone: seoCfg?.businessPhone || "+201036450491",
      email: seoCfg?.businessEmail || "info@blackpointsec.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: seoCfg?.businessAddress || "Fifth Settlement, New Cairo",
        addressLocality: "New Cairo",
        addressRegion: "Cairo",
        addressCountry: "EG",
      },
      areaServed: {
        "@type": "Country",
        name: "Egypt",
      },
      sameAs: [
        seoCfg?.facebookUrl,
        seoCfg?.linkedinUrl,
        seoCfg?.instagramUrl,
        seoCfg?.youtubeUrl,
      ].filter(Boolean),
    },
  ];

  return (
    <html
      lang={locale}
      dir={direction}
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${publicSans.variable} h-full antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col font-body bg-surface text-on-surface selection:bg-primary selection:text-on-primary"
      >
        {/* Google Analytics 4 (GA4) */}
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}');
              `}
            </Script>
          </>
        )}

        {/* Google Tag Manager (GTM) */}
        {gtmId && (
          <Script id="gtm-init" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${gtmId}');
            `}
          </Script>
        )}

        <CartProvider>
          <Header locale={locale} />
          <div className="flex-1">{children}</div>
          <Footer locale={locale} />
          <FloatingBadges locale={locale} />
        </CartProvider>
      </body>
    </html>
  );
}
