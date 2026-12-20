import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Regulars | Tel Aviv, your own rhythm",
  description: "Your favorite cafes, familiar faces, and room to connect at your own pace.",
  applicationName: "Regulars",
  appleWebApp: { capable: true, title: "Regulars", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}

export const viewport: Viewport = {
  themeColor: "#F3EEFF",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};
