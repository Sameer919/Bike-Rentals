"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ChatbotWidget from "../ChatbotWidget";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Check if current route is under /admin
  const isAdminPage = pathname ? pathname.startsWith("/admin") : false;

  return (
    <>
      {!isAdminPage && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isAdminPage && <Footer />}
      {!isAdminPage && <ChatbotWidget />}
    </>
  );
}
