import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import AppLayout from "@/components/layout/AppLayout";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "San & Sand — Bike Rentals in Goa | Scooters, Motorcycles & More",
  description:
    "Rent bikes and scooters in Goa at affordable prices. San & Sand offers verified, well-maintained bikes with instant booking, free delivery, and 24/7 support. Explore Goa on two wheels!",
  keywords: [
    "bike rental goa",
    "scooter rental goa",
    "rent bike in goa",
    "goa motorcycle rental",
    "two wheeler rental goa",
  ],
  openGraph: {
    title: "San & Sand — Premium Bike Rentals in Goa",
    description:
      "Affordable, reliable, and hassle-free bike & scooter rentals across Goa.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-800" suppressHydrationWarning>
        <AuthProvider>
          <AppLayout>{children}</AppLayout>
        </AuthProvider>
      </body>
    </html>
  );
}

