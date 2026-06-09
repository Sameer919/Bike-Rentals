"use client";

import Image from "next/image";
import { motion, Variants } from "framer-motion";
import { MapPin, Waves, Castle, Route } from "lucide-react";
import { destinations } from "@/data/reviews";

const categoryConfig: Record<
  string,
  { icon: React.ElementType; label: string; color: string }
> = {
  beach: {
    icon: Waves,
    label: "Beach",
    color: "bg-blue-500/90",
  },
  fort: {
    icon: Castle,
    label: "Heritage",
    color: "bg-amber-600/90",
  },
  scenic: {
    icon: Route,
    label: "Scenic Route",
    color: "bg-green-600/90",
  },
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function ExploreGoa() {
  return (
    <section id="explore" className="py-16 md:py-24 bg-white">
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
            Explore Goa on{" "}
            <span className="gradient-text">Two Wheels</span>
          </h2>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            Discover the most stunning destinations in Goa with our bikes
          </p>
        </motion.div>

        {/* Destinations Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8"
        >
          {destinations.map((destination) => {
            const config = categoryConfig[destination.category];
            const CategoryIcon = config.icon;

            return (
              <motion.div
                key={destination.id}
                variants={cardVariants}
                className="group relative rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 cursor-pointer"
              >
                {/* Image */}
                <div className="relative h-[320px] md:h-[380px]">
                  <Image
                    src={destination.image}
                    alt={destination.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-semibold backdrop-blur-sm ${config.color}`}
                    >
                      <CategoryIcon className="w-3.5 h-3.5" />
                      {config.label}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-xl md:text-2xl font-bold text-white mb-2">
                      {destination.name}
                    </h3>
                    <p className="text-white/80 text-sm leading-relaxed mb-3 line-clamp-2">
                      {destination.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-white/70 text-sm">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{destination.distance}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
