import React from "react";
import CheckoutForm from "@/components/CheckoutForm";
import { getTranslation } from "@/lib/translations";

interface Props {
  params: Promise<{ locale: string }>;
}

export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  const t = getTranslation(locale);

  return (
    <main className="py-12 px-6 max-w-screen-2xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline text-on-surface flex items-center gap-2">
          <span className="w-2 h-8 bg-primary rounded-md"></span>
          {t.checkout}
        </h1>
      </div>

      {/* Form component */}
      <CheckoutForm locale={locale} />
    </main>
  );
}
