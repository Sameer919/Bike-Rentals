"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Bike,
  User,
  ChevronRight,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/bikes", label: "Bikes" },
  { href: "/#explore", label: "Explore Goa" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ocean-500 to-ocean-700 flex items-center justify-center shadow-lg group-hover:shadow-ocean-500/30 transition-shadow duration-300">
                <Bike className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-ocean-900 leading-tight tracking-tight">
                  San & Sand
                </span>
                <span className="text-[10px] text-ocean-500 font-medium tracking-widest uppercase leading-tight">
                  Goa Bike Rentals
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-ocean-600 rounded-lg hover:bg-ocean-50 transition-all duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    href={isAdmin ? "/admin" : "/dashboard"}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ocean-700 hover:text-ocean-800 rounded-xl hover:bg-ocean-50 transition-all duration-200"
                  >
                    {isAdmin ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <LayoutDashboard className="w-4 h-4 text-ocean-600" />
                    )}
                    {isAdmin ? "Admin Console" : "Dashboard"}
                  </Link>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-rose-600 hover:text-rose-700 rounded-xl hover:bg-rose-50 transition-all duration-200 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-ocean-700 hover:text-ocean-800 rounded-xl hover:bg-ocean-50 transition-all duration-200"
                  >
                    <User className="w-4 h-4" />
                    Login
                  </Link>
                  <Link
                    href="/bikes"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-ocean-600 to-ocean-500 rounded-xl hover:from-ocean-700 hover:to-ocean-600 shadow-lg shadow-ocean-500/25 hover:shadow-ocean-500/40 transition-all duration-300"
                  >
                    Book Now
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-ocean-50 hover:text-ocean-600 transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setIsOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[300px] bg-white shadow-2xl z-50 md:hidden"
            >
              <div className="flex flex-col h-full">
                {/* Drawer Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-ocean-500 to-ocean-700 flex items-center justify-center">
                      <Bike className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-ocean-900">San & Sand</span>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>

                {/* Drawer Links */}
                <div className="flex-1 py-4 px-3">
                  {navLinks.map((link, index) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between px-4 py-3 text-slate-700 hover:text-ocean-600 hover:bg-ocean-50 rounded-xl transition-all duration-200 font-medium"
                      >
                        {link.label}
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Drawer Footer */}
                <div className="p-4 border-t border-slate-100 space-y-3">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 text-xs font-semibold text-slate-500 border-b border-slate-50">
                        Logged in as: <span className="text-slate-800">{user?.name}</span>
                      </div>
                      <Link
                        href={isAdmin ? "/admin" : "/dashboard"}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium text-ocean-700 border border-ocean-200 rounded-xl hover:bg-ocean-50 transition-all duration-200"
                      >
                        {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <LayoutDashboard className="w-4 h-4" />}
                        {isAdmin ? "Admin Console" : "Dashboard"}
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setIsOpen(false);
                        }}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium text-rose-600 border border-rose-150 rounded-xl hover:bg-rose-50 transition-all duration-200 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium text-ocean-700 border border-ocean-200 rounded-xl hover:bg-ocean-50 transition-all duration-200"
                      >
                        <User className="w-4 h-4" />
                        Login / Register
                      </Link>
                      <Link
                        href="/bikes"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center w-full px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-ocean-600 to-ocean-500 rounded-xl hover:from-ocean-700 hover:to-ocean-600 shadow-lg shadow-ocean-500/25 transition-all duration-300"
                      >
                        Book Now
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
