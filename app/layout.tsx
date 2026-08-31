import type { Metadata } from "next";
import "./globals.css";
import PwaRegistrar from "./PwaRegistrar";

export const metadata: Metadata = {
  metadataBase: new URL("https://ifaparalavida.com"),
  applicationName: "Ifá para la vida",
  title: "Ifá para la vida | Dr. C. Enrique Orozco",
  description:
    "Libros, refranes de los 256 Odù, rezos y cantos premium, música, artículos, consultas y orientación religiosa del Dr. C. Enrique Orozco.",
  openGraph: {
    title: "Ifá para la vida",
    description: "Libros, refranes, rezos y cantos premium, música, artículos y orientación para comprender y preservar la sabiduría ancestral.",
    type: "website",
    url: "/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Ifá para la vida — Sabiduría ancestral para comprender el presente",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ifá para la vida",
    description: "Libros, refranes, rezos y cantos premium, música, artículos y orientación para comprender y preservar la sabiduría ancestral.",
    images: ["/og.png"],
  },
  alternates: { canonical: "/" },
  authors: [{ name: "Dr. C. Enrique Orozco" }],
  creator: "Dr. C. Enrique Orozco",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/icons/favicon-64.png",
  },
  appleWebApp: {
    capable: true,
    title: "Ifá para la vida",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport = {
  themeColor: "#071b21",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
