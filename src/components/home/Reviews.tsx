"use client";

import { motion, Variants } from "framer-motion";
import { Star, Quote, Bike } from "lucide-react";
import { reviews } from "@/data/reviews";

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
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function Reviews() {
  return (
    <section className="py-16 md:py-24 section-ocean-light">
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
            What Our Riders{" "}
            <span className="gradient-text">Say</span>
          </h2>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            Real reviews from riders who explored Goa with San &amp; Sand
          </p>
        </motion.div>

        {/* Reviews - Horizontal scroll on mobile, grid on desktop */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-x-auto pb-4 md:pb-0 snap-x snap-mandatory md:snap-none scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0"
        >
          {reviews.map((review) => (
            <motion.div
              key={review.id}
              variants={cardVariants}
              className="min-w-[300px] sm:min-w-[340px] md:min-w-0 snap-center glass rounded-2xl p-6 flex flex-col"
            >
              {/* Quote Icon */}
              <Quote className="w-8 h-8 text-ocean-200 mb-4" />

              {/* Review Text */}
              <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-5">
                &ldquo;{review.review}&rdquo;
              </p>

              {/* Divider */}
              <div className="border-t border-gray-100 pt-4">
                {/* User Info */}
                <div className="flex items-center gap-3 mb-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ocean-500 to-ocean-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {review.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 truncate">
                      {review.name}
                    </h4>
                    <p className="text-xs text-gray-400">{review.location}</p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">
                    {review.date}
                  </span>
                </div>

                {/* Rating & Bike Badge */}
                <div className="flex items-center justify-between">
                  {/* Stars */}
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "fill-gray-200 text-gray-200"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Bike Rented Badge */}
                  <div className="flex items-center gap-1 bg-ocean-50 text-ocean-700 text-xs font-medium px-2.5 py-1 rounded-full">
                    <Bike className="w-3 h-3" />
                    <span className="truncate max-w-[120px]">
                      {review.bikeRented}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
