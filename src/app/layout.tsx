import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Riw Portfolio",
  description: "Portfolio of Sawettachat Suthum (Riw), Senior Programmer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
