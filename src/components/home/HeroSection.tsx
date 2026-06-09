"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Search, MapPin, Calendar, ChevronDown } from "lucide-react";
import { pickupLocations } from "@/data/reviews";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function HeroSection() {
  const [pickupLocation, setPickupLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [isLocationOpen, setIsLocationOpen] = useState(false);

  return (
    <section className="relative min-h-[90vh] md:min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <Image
        src="/images/hero.png"
        alt="Scenic Goa road with bikes"
        fill
        className="object-cover"
        priority
        quality={90}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 hero-gradient" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-20">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center text-center"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-1.5 mb-6"
          >
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm font-medium text-white/90">
              Now serving 10+ locations across Goa
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white max-w-4xl leading-tight"
          >
            Rent Bikes in Goa{" "}
            <span className="text-sunset-400">Instantly</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            variants={itemVariants}
            className="mt-6 text-lg md:text-xl text-white/80 max-w-2xl leading-relaxed"
          >
            Affordable, reliable, and hassle-free bike rentals across Goa.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-col sm:flex-row gap-4"
          >
            <Link
              href="/bikes"
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-sunset-500 hover:bg-sunset-600 text-white font-semibold text-lg transition-all duration-300 hover:shadow-lg hover:shadow-sunset-500/30"
            >
              Book Now
            </Link>
            <Link
              href="/bikes"
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border-2 border-white text-white font-semibold text-lg hover:bg-white/10 transition-all duration-300"
            >
              Explore Bikes
            </Link>
          </motion.div>

          {/* Glassmorphism Search Card */}
          <motion.div
            variants={itemVariants}
            className="mt-12 md:mt-16 w-full max-w-4xl"
          >
            <div className="glass rounded-2xl p-4 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Pickup Location Dropdown */}
                <div className="relative">
                  <label className="block text-xs font-semibold text-ocean-800 mb-1.5 uppercase tracking-wider">
                    Pickup Location
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsLocationOpen(!isLocationOpen)}
                    className="w-full flex items-center gap-2 bg-white rounded-xl px-4 py-3 text-left border border-gray-200 hover:border-ocean-400 transition-colors focus:outline-none focus:ring-2 focus:ring-ocean-500"
                  >
                    <MapPin className="w-4 h-4 text-ocean-500 shrink-0" />
                    <span
                      className={`flex-1 text-sm ${
                        pickupLocation ? "text-gray-900" : "text-gray-400"
                      }`}
                    >
                      {pickupLocation || "Select location"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isLocationOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isLocationOpen && (
                    <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-2 max-h-48 overflow-y-auto">
                      {pickupLocations.map((location) => (
                        <button
                          key={location}
                          type="button"
                          onClick={() => {
                            setPickupLocation(location);
                            setIsLocationOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-ocean-50 hover:text-ocean-700 transition-colors text-left"
                        >
                          <MapPin className="w-3.5 h-3.5 text-ocean-400" />
                          {location}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pickup Date */}
                <div>
                  <label className="block text-xs font-semibold text-ocean-800 mb-1.5 uppercase tracking-wider">
                    Pickup Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ocean-500 pointer-events-none" />
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full bg-white rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 border border-gray-200 hover:border-ocean-400 transition-colors focus:outline-none focus:ring-2 focus:ring-ocean-500"
                    />
                  </div>
                </div>

                {/* Return Date */}
                <div>
                  <label className="block text-xs font-semibold text-ocean-800 mb-1.5 uppercase tracking-wider">
                    Return Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ocean-500 pointer-events-none" />
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full bg-white rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 border border-gray-200 hover:border-ocean-400 transition-colors focus:outline-none focus:ring-2 focus:ring-ocean-500"
                    />
                  </div>
                </div>

                {/* Search Button */}
                <div className="flex items-end">
                  <Link
                    href="/bikes"
                    className="w-full flex items-center justify-center gap-2 bg-ocean-600 hover:bg-ocean-700 text-white font-semibold rounded-xl px-6 py-3 transition-all duration-300 hover:shadow-lg hover:shadow-ocean-600/30"
                  >
                    <Search className="w-4 h-4" />
                    Search
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center justify-center gap-6 md:gap-10 text-white/70 text-sm"
          >
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white">500+</span>
              <span>Happy Riders</span>
            </div>
            <div className="hidden sm:block w-px h-5 bg-white/30" />
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white">4.8★</span>
              <span>Average Rating</span>
            </div>
            <div className="hidden sm:block w-px h-5 bg-white/30" />
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white">10+</span>
              <span>Pickup Points</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
