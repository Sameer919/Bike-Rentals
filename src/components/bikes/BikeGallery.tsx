"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

interface BikeGalleryProps {
  images: string[];
  name: string;
}

export default function BikeGallery({ images, name }: BikeGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative bg-sand-50 rounded-2xl overflow-hidden flex items-center justify-center p-8 min-h-[300px] md:min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-center w-full h-full"
          >
            <Image
              src={images[activeIndex]}
              alt={`${name} - View ${activeIndex + 1}`}
              width={500}
              height={350}
              className="object-contain max-h-[350px] w-auto"
              priority
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                idx === activeIndex
                  ? "border-ocean-500 shadow-md shadow-ocean-500/20"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <Image
                src={img}
                alt={`${name} thumbnail ${idx + 1}`}
                width={80}
                height={80}
                className="object-contain w-full h-full bg-sand-50 p-1"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
