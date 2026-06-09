"use client";

import { motion, Variants } from "framer-motion";
import {
  ShieldCheck,
  IndianRupee,
  Headphones,
  MapPin,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Bikes",
    description:
      "Every bike is thoroughly inspected, serviced, and sanitized before each rental. Ride with confidence.",
  },
  {
    icon: IndianRupee,
    title: "Affordable Pricing",
    description:
      "Transparent pricing with no hidden charges. Get the best rates in Goa, starting at just ₹399/day.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description:
      "Our dedicated team is available round the clock via phone, WhatsApp, or chat for any assistance.",
  },
  {
    icon: MapPin,
    title: "Easy Pickup & Drop",
    description:
      "10+ convenient pickup locations across Goa. Free delivery to your hotel or the airport.",
  },
  {
    icon: Zap,
    title: "Instant Booking",
    description:
      "Book your ride in under 2 minutes with instant confirmation. No paperwork, no waiting.",
  },
];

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

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function WhyChooseUs() {
  return (
    <section id="about" className="py-16 md:py-24 bg-sand-50">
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
            Why Choose{" "}
            <span className="gradient-text">San &amp; Sand?</span>
          </h2>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            We go the extra mile to make your Goa ride unforgettable
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 md:gap-8"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="flex flex-col items-center text-center p-6 md:p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-ocean-100 transition-all duration-300"
              >
                {/* Icon Circle */}
                <div className="w-14 h-14 rounded-full bg-ocean-50 flex items-center justify-center mb-5">
                  <Icon className="w-7 h-7 text-ocean-500" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-500 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
