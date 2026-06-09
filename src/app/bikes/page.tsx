"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Bike as BikeIcon, SearchX } from "lucide-react";
import { bikes as mockBikes, priceRanges } from "@/data/bikes";
import BikeCard from "@/components/bikes/BikeCard";
import BikeFilters from "@/components/bikes/BikeFilters";
import { apiRequest } from "@/lib/api";

export default function BikesPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activePriceRange, setActivePriceRange] = useState("all");
  const [bikesList, setBikesList] = useState<any[]>(mockBikes);
  const [isLoading, setIsLoading] = useState(true);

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
        console.warn("Failed to fetch bikes, using mock data.", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBikes();
  }, []);

  const filteredBikes = useMemo(() => {
    return bikesList.filter((bike) => {
      // Search filter
      if (
        search &&
        !bike.name.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }

      // Category filter
      if (activeCategory !== "all" && bike.category !== activeCategory) {
        return false;
      }

      // Price range filter
      if (activePriceRange !== "all") {
        const range = priceRanges.find((r) => r.id === activePriceRange);
        if (range && (bike.price < range.min || bike.price >= range.max)) {
          return false;
        }
      }

      return true;
    });
  }, [search, activeCategory, activePriceRange, bikesList]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-ocean-50/50 via-white to-sand-50/50">
      {/* Hero Header */}
      <section className="relative pt-28 pb-12 md:pt-36 md:pb-16 px-4 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-ocean-200/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-sunset-300/20 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ocean-100 text-ocean-700 text-sm font-medium mb-6">
              <BikeIcon className="w-4 h-4" />
              <span>{bikesList.length} vehicles in our fleet</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Our{" "}
              <span className="gradient-text">Fleet</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto">
              Find your perfect ride for exploring the beautiful roads of Goa
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters + Grid */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-8"
        >
          <BikeFilters
            search={search}
            activeCategory={activeCategory}
            activePriceRange={activePriceRange}
            onSearchChange={setSearch}
            onCategoryChange={setActiveCategory}
            onPriceRangeChange={setActivePriceRange}
          />
        </motion.div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {filteredBikes.length}
            </span>{" "}
            {filteredBikes.length === 1 ? "bike" : "bikes"}
          </p>
        </div>

        {/* Grid */}
        {filteredBikes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBikes.map((bike, index) => (
              <BikeCard key={bike.id} bike={bike} index={index} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-5">
              <SearchX className="w-9 h-9 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No bikes found
            </h3>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
              We couldn&apos;t find any bikes matching your current filters. Try
              adjusting your search or clearing the filters.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("all");
                setActivePriceRange("all");
              }}
              className="px-6 py-3 rounded-xl bg-ocean-600 text-white font-medium hover:bg-ocean-700 transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </motion.div>
        )}
      </section>
    </main>
  );
}
