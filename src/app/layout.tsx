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
      <body>
        <header className="navbar">
          <div className="navbar-logo">Logo</div>
          <nav className="navbar-menu">
            <a href="#menu-item-1">Menu Item 1</a>
            <a href="#menu-item-2">Menu Item 2</a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
