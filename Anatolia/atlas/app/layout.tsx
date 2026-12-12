import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0a0d12",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ancient-archaeology.com"),
  icons: { apple: "/atlas-192.png", icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='5' fill='%23d06a3a'/%3E%3C/svg%3E" },
  title: "Atlas of early monuments",
  description: "Published archaeological sites on a globe, with terrain close-ups. A hobby reading aid built from open catalogues: it shows what is already recorded, not discoveries.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
