import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PortionWiseProvider } from "@/context/PortionWiseContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ToastBanner } from "@/components/ToastBanner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PortionWise — Right portions. Less waste. Better ordering.",
  description:
    "PortionWise smart meal quantity assistant prototype proposed by Team ANDROMEDA for Swiggy Food for Thought 2.0.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFF9F4] text-[#282C3F]">
        <PortionWiseProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <ToastBanner />
        </PortionWiseProvider>
      </body>
    </html>
  );
}
