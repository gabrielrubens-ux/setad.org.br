import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { APP_NOME, BRAND_COR } from "@/lib/branding";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: APP_NOME,
    template: `%s · ${APP_NOME}`,
  },
  description: "Orçamentos profissionais: link, assinatura digital e cobrança.",
  applicationName: APP_NOME,
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: APP_NOME,
    siteName: APP_NOME,
    locale: "pt_BR",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NOME,
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: BRAND_COR,
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${dmSans.variable} ${fraunces.variable} font-sans antialiased`}>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(!('serviceWorker'in navigator))return;var h=location.hostname;if(h==='localhost'||h==='127.0.0.1'){navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});});caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k);});});return;}window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});})();`,
          }}
        />
      </body>
    </html>
  );
}
