"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export default function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        // Redirect to login page
        router.push("/login");
      } else if (adminOnly && !isAdmin) {
        // Redirect to user dashboard if not authorized for admin
        router.push("/dashboard");
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, adminOnly, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-ocean-100" />
          <div className="absolute inset-0 rounded-full border-4 border-t-ocean-600 animate-spin" />
        </div>
        <p className="mt-4 text-sm font-medium text-slate-500 animate-pulse">
          Verifying your session...
        </p>
      </div>
    );
  }

  // If authenticated (and admin if required), render kids
  if (!isAuthenticated || (adminOnly && !isAdmin)) {
    return null; // Prevents flashing content while redirect is in flight
  }

  return <>{children}</>;
}
