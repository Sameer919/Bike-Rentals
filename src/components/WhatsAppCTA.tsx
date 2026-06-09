"use client";

import { motion } from "framer-motion";
import { Phone, MessageCircle } from "lucide-react";

export default function WhatsAppCTA() {
  return (
    <section className="relative overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-ocean-800 to-ocean-900" />

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-ocean-700/30 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-sunset-500/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col items-center text-center"
        >
          {/* Chat Icon */}
          <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mb-6 border border-white/20">
            <MessageCircle className="w-8 h-8 text-green-400" />
          </div>

          {/* Heading */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white max-w-3xl">
            Need quick booking help?
          </h2>

          {/* Subtitle */}
          <p className="mt-4 text-lg md:text-xl text-ocean-200 max-w-xl">
            Our team is available 24/7 on WhatsApp
          </p>

          {/* WhatsApp Button */}
          <motion.a
            href="https://wa.me/918050455546?text=Hi%20San%20%26%20Sand!%20I%20want%20to%20book%20a%20bike%20in%20Goa."
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="mt-8 inline-flex items-center gap-3 bg-green-500 hover:bg-green-600 text-white font-bold text-lg px-8 py-4 rounded-full transition-colors duration-300 shadow-lg shadow-green-500/30"
          >
            <Phone className="w-5 h-5" />
            Chat on WhatsApp
          </motion.a>

          {/* Additional Info */}
          <p className="mt-6 text-sm text-ocean-300">
            Average response time: under 5 minutes
          </p>
        </motion.div>
      </div>
    </section>
  );
}
