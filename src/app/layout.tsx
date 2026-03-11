import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lynx3.0",
  description: "Lynx3.0 Satellite Tracking Application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
