import type { Metadata } from "next";
import "./globals.css";
import Header from "./Components/Header";
import { CesiumControlsProvider } from "./context/CesiumControlsContext";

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
      <body style={{ fontFamily: '"TT Lakes Neue", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
        <CesiumControlsProvider>
          <Header />
          {children}
        </CesiumControlsProvider>
      </body>
    </html>
  );
}
