"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Star, Fuel, Users } from "lucide-react";
import { bikes as mockBikes } from "@/data/bikes";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function FeaturedBikes() {
  const [bikesList, setBikesList] = useState<any[]>(mockBikes);

  useEffect(() => {
    async function loadBikes() {
      try {
        const data = await apiRequest("/bikes");
        if (data && data.length > 0) {
          const mappedData = data.map((b: any) => ({
            ...b,
            originalPrice: b.original_price,
            reviewCount: b.review_count,
            images: b.images || [b.image],
            engine: b.engine || "125 cc",
            fuelType: b.fuelType || "Petrol",
            transmission: b.transmission || "Automatic",
            weight: b.weight || "110 kg",
          }));
          setBikesList(mappedData);
        }
      } catch (err) {
        console.warn("Failed to fetch featured bikes, using mock.", err);
      }
    }
    loadBikes();
  }, []);

  const featuredBikes = bikesList.filter((bike) => bike.available).slice(0, 6);

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 md:mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Featured <span className="gradient-text">Bikes</span>
          </h2>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            Most popular rides in Goa — well-maintained, fully insured, and
            ready to roll.
          </p>
        </motion.div>

        {/* Bikes Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
        >
          {featuredBikes.map((bike) => (
            <motion.div
              key={bike.id}
              variants={cardVariants}
              className="group bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              {/* Bike Image */}
              <div className="relative h-[200px] bg-gradient-to-br from-ocean-50 to-sand-50 overflow-hidden">
                <Image
                  src={bike.image}
                  alt={bike.name}
                  fill
                  className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                />
                {bike.originalPrice && (
                  <div className="absolute top-3 left-3 bg-sunset-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                    {Math.round(
                      ((bike.originalPrice - bike.price) / bike.originalPrice) *
                        100
                    )}
                    % OFF
                  </div>
                )}
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-xs font-semibold text-ocean-700 px-2.5 py-1 rounded-full capitalize">
                  {bike.category}
                </div>
              </div>

              {/* Bike Details */}
              <div className="p-5">
                {/* Name & Rating */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-ocean-600 transition-colors">
                    {bike.name}
                  </h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold text-gray-700">
                      {bike.rating}
                    </span>
                    <span className="text-xs text-gray-400">
                      ({bike.reviewCount})
                    </span>
                  </div>
                </div>

                {/* Specs */}
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Fuel className="w-3.5 h-3.5 text-ocean-500" />
                    <span>{bike.mileage}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-ocean-500" />
                    <span>{bike.seating} Seater</span>
                  </div>
                </div>

                {/* Price & CTA */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <div className="flex items-baseline gap-1.5">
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
                  <Link
                    href={`/bikes/${bike.id}`}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white text-sm font-semibold transition-all duration-300 hover:shadow-md hover:shadow-ocean-600/20"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* View All Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link
            href="/bikes"
            className="inline-flex items-center gap-2 text-ocean-600 hover:text-ocean-700 font-semibold text-lg transition-colors"
          >
            View All Bikes
            <span className="text-xl">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
