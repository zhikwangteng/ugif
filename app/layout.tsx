import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UGift | Custom Gift Box",
  description: "UGift marketplace for custom gift boxes and items with volume validation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
