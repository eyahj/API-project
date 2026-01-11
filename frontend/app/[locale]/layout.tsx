import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import { ReactQueryProvider } from "@/lib/providers/ReactQueryProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";


const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CNAM - Portail d'Information et Services",
  description: "Plateforme numérique complète pour comprendre et gérer votre couverture santé CNAM en Tunisie. Recherchez des médicaments, trouvez des prestataires, calculez vos coûts et suivez vos procédures administratives.",
  keywords: ["CNAM", "Tunisie", "assurance santé", "médicaments", "prestataires", "remboursement"],
  authors: [{ name: "CNAM Tunisie" }],
  viewport: "width=device-width, initial-scale=1",
  themeColor: "#0056e0",
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  const messages = await getMessages();

  const direction = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={direction} className={inter.variable}>
      <body className="antialiased">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <ReactQueryProvider>
            <GoogleOAuthProvider clientId="596326801450-hs4q17n403essatolohb9j73b5mitl22.apps.googleusercontent.com">
              <AuthProvider>
                <div className="flex min-h-screen flex-col">
                  <Header />
                  <main className="flex-1">
                    {children}
                  </main>
                  <Footer />
                </div>
              </AuthProvider>

            </GoogleOAuthProvider>
          </ReactQueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

