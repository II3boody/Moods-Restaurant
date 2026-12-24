
import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import { notFound } from "next/navigation";
import {
  NextIntlClientProvider,
  hasLocale,
} from "next-intl";
import {
  getMessages,
  setRequestLocale,
} from "next-intl/server";
import Script from "next/script";
import { routing } from "@/i18n/routing";
import "../globals.css";
import Navbar from "../Components/Navbar/Navbar";
import Footer from "../Components/Footer/Footer";
import CartProvider from "@/context/Cart/CartProvider";
import AuthProvider from "@/context/Auth/AuthProvider";
import AppShell from "../Components/AppShell/AppShell";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Moods Restaurant",
    template: "%s | Moods Restaurant",
  },
  description:
    "Discover delicious food and unforgettable moments at Moods Restaurant.",
};

type RootLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function RootLayout({
  children,
  params,
}: RootLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${ibmPlexArabic.variable} min-h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {/* Set the saved theme before first paint: no flash of wrong mode,
            and it survives locale switches that reload the document. */}
        <Script id="moods-theme-init" strategy="beforeInteractive">
          {`try{if(localStorage.getItem('moods-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`}
        </Script>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AuthProvider>
            <CartProvider>
              <AppShell>
                {children}
              </AppShell>
            </CartProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html >
  );
}
