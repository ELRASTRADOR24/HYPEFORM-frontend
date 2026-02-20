import "./globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/header";
import { CartProvider } from "@/context/cart-context";
import { WishlistProvider } from "@/context/wishlist-context";

export const metadata: Metadata = {
  metadataBase: new URL("https://hypeform.com"),
  title: {
    default: "HYPEFORM | Premium Streetwear Sneakers",
    template: "%s | HYPEFORM",
  },
  description:
    "HYPEFORM - The ultimate destination for premium streetwear sneakers. Shop the latest drops with style and performance. Exclusive collections available now.",
  keywords: ["sneakers", "streetwear", "fashion", "hype", "limited edition", "shoes", "clothing"],
  authors: [{ name: "HYPEFORM Team" }],
  openGraph: {
    title: "HYPEFORM | Premium Streetwear Sneakers",
    description: "Discover the most exclusive sneakers and streetwear. Premium quality, neumorphic design, and unmatched style.",
    url: "https://hypeform.com",
    siteName: "HYPEFORM",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HYPEFORM - Premium Streetwear",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HYPEFORM | Premium Streetwear Sneakers",
    description: "Discover the most exclusive sneakers and streetwear.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};

import { UserProvider } from "@/context/user-context";

import { LanguageProvider } from "@/context/language-context";
import { Newsletter } from "@/components/newsletter";
import { SettingsProvider } from "@/context/settings-context";
import { CookieBanner } from "@/components/cookie-banner";
import { Footer } from "@/components/footer";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider>
            <UserProvider>
              <SettingsProvider>
                <CartProvider>
                  <WishlistProvider>
                    <Header />
                    <main className="container mx-auto px-4 pt-32 min-h-[calc(100vh-200px)]">
                      {children}
                    </main>
                    <CookieBanner />
                    <Footer />
                  </WishlistProvider>
                </CartProvider>
              </SettingsProvider>
            </UserProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
