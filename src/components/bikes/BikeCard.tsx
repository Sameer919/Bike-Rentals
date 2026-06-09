"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Star, Fuel, Users, ChevronRight } from "lucide-react";
import type { Bike } from "@/data/bikes";

interface BikeCardProps {
  bike: Bike;
  index?: number;
}

export default function BikeCard({ bike, index = 0 }: BikeCardProps) {
  const categoryColors: Record<string, string> = {
    scooter: "bg-ocean-100 text-ocean-700",
    motorcycle: "bg-sunset-300/30 text-sunset-600",
    premium: "bg-amber-100 text-amber-700",
  };

  const categoryLabels: Record<string, string> = {
    scooter: "Scooter",
    motorcycle: "Motorcycle",
    premium: "Premium",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
    >
      <Link href={`/bikes/${bike.id}`} className="block group">
        <div className="relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
          {/* Availability Badge */}
          <div className="absolute top-3 left-3 z-10">
            {bike.available ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Available
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                Unavailable
              </span>
            )}
          </div>

          {/* Category Badge */}
          <div className="absolute top-3 right-3 z-10">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${categoryColors[bike.category]}`}
            >
              {categoryLabels[bike.category]}
            </span>
          </div>

          {/* Image */}
          <div className="relative h-[200px] bg-sand-50 flex items-center justify-center p-4">
            <Image
              src={bike.image}
              alt={bike.name}
              width={280}
              height={180}
              className="object-contain h-full w-auto group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Content */}
          <div className="p-5">
            {/* Name and Rating */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-ocean-600 transition-colors line-clamp-1">
                {bike.name}
              </h3>
              <div className="flex items-center gap-1 shrink-0">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-gray-800">
                  {bike.rating}
                </span>
              </div>
            </div>

            {/* Specs Row */}
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-1">
                <Fuel className="w-3.5 h-3.5" />
                <span>{bike.mileage}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>{bike.seating} Seater</span>
              </div>
            </div>

            {/* Price and CTA */}
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-ocean-700">
                    ₹{bike.price}
                  </span>
                  <span className="text-sm text-gray-400">/day</span>
                </div>
                {bike.originalPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    ₹{bike.originalPrice}/day
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-ocean-600 group-hover:text-ocean-700 transition-colors">
                Book Now
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
