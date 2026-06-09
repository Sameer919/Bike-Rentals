"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { categories, priceRanges } from "@/data/bikes";

interface BikeFiltersProps {
  search: string;
  activeCategory: string;
  activePriceRange: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onPriceRangeChange: (rangeId: string) => void;
}

export default function BikeFilters({
  search,
  activeCategory,
  activePriceRange,
  onSearchChange,
  onCategoryChange,
  onPriceRangeChange,
}: BikeFiltersProps) {
  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-5 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2 text-gray-700">
        <SlidersHorizontal className="w-5 h-5 text-ocean-600" />
        <h3 className="font-semibold text-lg">Filter Bikes</h3>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent text-sm text-gray-700 placeholder:text-gray-400 transition-shadow"
        />
      </div>

      {/* Category Filter */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
          Category
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none md:flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-ocean-600 text-white shadow-md shadow-ocean-600/25"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
          Price Range
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none md:flex-wrap">
          {priceRanges.map((range) => (
            <button
              key={range.id}
              onClick={() => onPriceRangeChange(range.id)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activePriceRange === range.id
                  ? "bg-ocean-600 text-white shadow-md shadow-ocean-600/25"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
