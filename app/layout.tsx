import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Load Font Inter
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CV DIDIN JAYA | IT Solution & Security System",
  description: "Pusat layanan IT, CCTV, dan Pemrograman Terpercaya.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} antialiased`}>
        {/* Ini adalah wadah utama aplikasi. 
            Semua halaman (Public & Admin) akan dirender di dalam {children} ini. */}
        {children}
      </body>
    </html>
  );
}
