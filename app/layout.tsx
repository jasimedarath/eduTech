import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import "./globals.css";
import { InstallPrompt } from "@/components/ui/InstallPrompt";
import { OfflineBanner } from "@/components/ui/OfflineBanner";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EquipAI",
  description: "Equipping every student with the power of AI",
  applicationName: "EquipAI",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "EquipAI",
  },
};

export const viewport: Viewport = {
  themeColor: "#4F7F83",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#4F7F83" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="EquipAI" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-startup-image" href="/splash/splash.png" />
      </head>
      <body className={`${sora.variable} font-sans antialiased`}>
        <OfflineBanner />
        {children}
        <InstallPrompt />
      </body>
    </html>
  );
}
