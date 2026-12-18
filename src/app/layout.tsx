import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Regulars | Tel Aviv, your own rhythm",
  description: "Your favorite cafes, familiar faces, and room to connect at your own pace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
