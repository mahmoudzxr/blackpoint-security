import type { Metadata } from "next";
import { Space_Grotesk, Inter, Public_Sans } from "next/font/google";
import "./globals.css";
import AdminShell from "@/components/AdminShell";
import { LanguageProvider } from "@/lib/LanguageContext";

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

export const metadata: Metadata = {
  title: "Black Point Security | Admin Dashboard",
  description: "Operations dashboard for order management and catalog control.",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${publicSans.variable} h-full antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex bg-surface text-on-surface font-body"
      >
        <LanguageProvider>
          <AdminShell>{children}</AdminShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
