import type { Metadata } from "next";
import { Geist_Mono, Manrope } from "next/font/google";

import { Toaster } from "@/components/ui/toast";
import "./globals.css";



const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentForge — Equipment Rental Marketplace",
  description:
    "Rent professional-grade equipment from trusted local suppliers with RentForge.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <main className="flex-1">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
