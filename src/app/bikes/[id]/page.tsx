"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Star,
  Fuel,
  Users,
  Gauge,
  Weight,
  Settings2,
  Cog,
  Check,
  MapPin,
  Phone,
  Clock,
  ChevronDown,
  ChevronLeft,
  CalendarDays,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { bikes } from "@/data/bikes";
import type { Bike } from "@/data/bikes";
import BikeGallery from "@/components/bikes/BikeGallery";
import BikeCard from "@/components/bikes/BikeCard";
import { apiRequest } from "@/lib/api";


/* ─── FAQ Data ─── */
const faqs = [
  {
    question: "What documents are required to rent a bike?",
    answer:
      "You need a valid government-issued photo ID (Aadhaar, Passport, or Voter ID) and a valid driving license (original). For motorcycles above 125cc, a motorcycle-specific license is mandatory.",
  },
  {
    question: "Is there a security deposit?",
    answer:
      "Yes, a refundable security deposit of ₹2,000 for scooters and ₹5,000 for motorcycles/premium bikes is required. It is refunded upon safe return of the vehicle.",
  },
  {
    question: "What happens if the bike breaks down?",
    answer:
      "We provide 24/7 roadside assistance across Goa. Simply call our helpline and we'll send a mechanic or a replacement vehicle to your location within 60 minutes.",
  },
  {
    question: "Can I extend my rental period?",
    answer:
      "Absolutely! You can extend your rental by calling us or through WhatsApp at least 2 hours before your scheduled return time. Extensions are charged at the same daily rate.",
  },
  {
    question: "Is fuel included in the rental price?",
    answer:
      "The bike is provided with a full tank. You are expected to return it with a full tank as well. Fuel costs are not included in the rental price.",
  },
];

/* ─── Pickup Locations ─── */
const pickupLocations = [
  {
    name: "Calangute Beach Hub",
    address: "Shop 12, near Calangute Beach Road, Bardez, Goa 403516",
    hours: "7:00 AM – 10:00 PM",
    phone: "+91 98765 43210",
  },
  {
    name: "Panjim City Center",
    address: "Opposite Old GMC, MG Road, Panaji, Goa 403001",
    hours: "8:00 AM – 9:00 PM",
    phone: "+91 98765 43211",
  },
];

/* ─── Availability Calendar ─── */
function AvailabilityCalendar() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const monthName = new Date(viewYear, viewMonth).toLocaleString("default", {
    month: "long",
  });

  // Simulate some booked days
  const bookedDays = useMemo(() => {
    const set = new Set<number>();
    // Add some pseudo-random booked dates for display
    [5, 6, 12, 13, 14, 22, 23].forEach((d) => {
      if (d <= daysInMonth) set.add(d);
    });
    return set;
  }, [daysInMonth]);

  if (!mounted) {
    return <div className="h-48 flex items-center justify-center text-xs text-gray-400">Loading Calendar...</div>;
  }

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div>
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPrevMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
        <h4 className="font-semibold text-gray-800">
          {monthName} {viewYear}
        </h4>
        <button
          onClick={goToNextMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer rotate-180"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-medium text-gray-400 py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells for offset */}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday =
            day === today.getDate() &&
            viewMonth === today.getMonth() &&
            viewYear === today.getFullYear();
          const isBooked = bookedDays.has(day);
          const isPast =
            new Date(viewYear, viewMonth, day) <
            new Date(today.getFullYear(), today.getMonth(), today.getDate());

          return (
            <div
              key={day}
              className={`aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                isPast
                  ? "text-gray-300"
                  : isBooked
                  ? "bg-red-100 text-red-600"
                  : "bg-emerald-50 text-emerald-700"
              } ${isToday ? "ring-2 ring-ocean-500 ring-offset-1" : ""}`}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-50 border border-emerald-200" />
          Available
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-100 border border-red-200" />
          Booked
        </div>
      </div>
    </div>
  );
}

/* ─── FAQ Accordion ─── */
function FaqAccordion({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 p-4 text-left hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <span className="font-medium text-gray-800">{question}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-gray-400 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Main Page ─── */
export default function BikeDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const bikeId = params.id as string;

  const [bike, setBike] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function loadBike() {
      try {
        const data = await apiRequest(`/bikes/${bikeId}`);
        if (data) {
          setBike({
            ...data,
            originalPrice: data.original_price,
            reviewCount: data.review_count,
            images: data.images || [data.image],
            engine: data.engine || "125 cc",
            fuelType: data.fuelType || "Petrol",
            transmission: data.transmission || "Automatic",
            weight: data.weight || "110 kg",
          });
        } else {
          const mockBike = bikes.find((b) => b.id === bikeId);
          setBike(mockBike || null);
        }
      } catch (err) {
        console.warn("Failed to fetch bike details, using mock data.", err);
        const mockBike = bikes.find((b) => b.id === bikeId);
        setBike(mockBike || null);
      } finally {
        setIsLoading(false);
      }
    }
    loadBike();
  }, [bikeId]);

  const [pickupLocation, setPickupLocation] = useState("Goa Airport");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleBookNowClick = () => {
    if (!pickupDate || !returnDate) {
      alert("Please select pickup and return dates before booking.");
      return;
    }
    if (!isAuthenticated) {
      router.push(`/login?redirect=/booking?bike=${bike?.id}&pickup=${pickupDate}&return=${returnDate}&location=${pickupLocation}`);
      return;
    }
    router.push(`/booking?bike=${bike?.id}&pickup=${pickupDate}&return=${returnDate}&location=${pickupLocation}`);
  };

  const totalDays = useMemo(() => {
    if (!pickupDate || !returnDate) return 0;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diff = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff > 0 ? diff : 0;
  }, [pickupDate, returnDate]);

  const totalPrice = bike ? totalDays * bike.price : 0;

  const similarBikes = useMemo(() => {
    if (!bike) return [];
    return bikes
      .filter((b) => b.category === bike.category && b.id !== bike.id)
      .slice(0, 3);
  }, [bike]);

  if (!mounted || isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-ocean-600 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  /* 404 State */
  if (!bike) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-ocean-50/50 via-white to-sand-50/50 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 mb-6">
            <AlertTriangle className="w-9 h-9 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Bike Not Found
          </h1>
          <p className="text-gray-500 mb-6">
            The bike you&apos;re looking for doesn&apos;t exist in our fleet.
            It may have been removed or the URL is incorrect.
          </p>
          <Link
            href="/bikes"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-ocean-600 text-white font-medium hover:bg-ocean-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Fleet
          </Link>
        </motion.div>
      </main>
    );
  }

  const categoryLabels: Record<string, string> = {
    scooter: "Scooter",
    motorcycle: "Motorcycle",
    premium: "Premium",
  };

  const specs = [
    { icon: Cog, label: "Engine", value: bike.engine },
    { icon: Gauge, label: "Mileage", value: bike.mileage },
    { icon: Users, label: "Seating", value: `${bike.seating} Person` },
    { icon: Fuel, label: "Fuel Type", value: bike.fuelType },
    { icon: Settings2, label: "Transmission", value: bike.transmission },
    { icon: Weight, label: "Weight", value: bike.weight },
  ];

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <main className="min-h-screen bg-gradient-to-b from-ocean-50/50 via-white to-sand-50/50">
      {/* Breadcrumb */}
      <div className="pt-24 md:pt-28 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-sm text-gray-500 mb-8"
          >
            <Link
              href="/"
              className="hover:text-ocean-600 transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href="/bikes"
              className="hover:text-ocean-600 transition-colors"
            >
              Our Fleet
            </Link>
            <span>/</span>
            <span className="text-gray-800 font-medium">{bike.name}</span>
          </motion.nav>
        </div>
      </div>

      {/* Two Column Layout */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <BikeGallery images={bike.images} name={bike.name} />
          </motion.div>

          {/* Right: Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            {/* Name & Rating */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-ocean-100 text-ocean-700">
                  {categoryLabels[bike.category]}
                </span>
                {!bike.available && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
                    Currently Unavailable
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                {bike.name}
              </h1>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(bike.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-gray-200 text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-gray-700">
                  {bike.rating}
                </span>
                <span className="text-sm text-gray-400">
                  ({bike.reviewCount} reviews)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-ocean-700">
                ₹{bike.price}
              </span>
              <span className="text-gray-400">/day</span>
              {bike.originalPrice && (
                <span className="text-lg text-gray-400 line-through">
                  ₹{bike.originalPrice}
                </span>
              )}
              {bike.originalPrice && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                  Save ₹{bike.originalPrice - bike.price}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 leading-relaxed">{bike.description}</p>

            {/* Specifications Table */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Specifications
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"
                  >
                    <div className="w-9 h-9 rounded-lg bg-ocean-100 flex items-center justify-center shrink-0">
                      <spec.icon className="w-4 h-4 text-ocean-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">{spec.label}</p>
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {spec.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Features
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {bike.features.map((feature: string) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-sm text-gray-700"
                  >
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-emerald-600" />
                    </div>
                    {feature}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Booking + Calendar Section */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form (Glassmorphism) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white/70 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 md:p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Book This Ride
              </h3>

              <div className="space-y-5">
                {/* Pickup Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Pickup Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent text-sm text-gray-700 appearance-none cursor-pointer"
                    >
                      <option value="calangute">
                        Calangute Beach Hub
                      </option>
                      <option value="panjim">
                        Panjim City Center
                      </option>
                    </select>
                  </div>
                </div>

                {/* Date Pickers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Pickup Date
                    </label>
                    <div className="relative">
                      <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="date"
                        value={pickupDate}
                        min={todayStr}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent text-sm text-gray-700"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Return Date
                    </label>
                    <div className="relative">
                      <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="date"
                        value={returnDate}
                        min={pickupDate || todayStr}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent text-sm text-gray-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Total Price */}
                {totalDays > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-ocean-50 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                      <span>
                        ₹{bike.price} × {totalDays}{" "}
                        {totalDays === 1 ? "day" : "days"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900">
                        Total Amount
                      </span>
                      <span className="text-2xl font-bold text-ocean-700">
                        ₹{totalPrice.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Book Now Button */}
                 <button
                  onClick={handleBookNowClick}
                  disabled={!bike.available || totalDays === 0}
                  className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-lg transition-all duration-300 cursor-pointer ${
                    bike.available && totalDays > 0
                      ? "bg-gradient-to-r from-ocean-600 to-ocean-700 text-white hover:shadow-lg hover:shadow-ocean-600/25 hover:-translate-y-0.5"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {!bike.available ? (
                    "Currently Unavailable"
                  ) : totalDays === 0 ? (
                    "Select Dates to Book"
                  ) : (
                    <>
                      Book Now — ₹{totalPrice.toLocaleString("en-IN")}
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Availability Calendar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Availability
              </h3>
              <AvailabilityCalendar />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pickup / Drop Locations */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Pickup & Drop Locations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pickupLocations.map((loc) => (
              <div
                key={loc.name}
                className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-ocean-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-ocean-600" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-900">{loc.name}</h4>
                    <p className="text-sm text-gray-500">{loc.address}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {loc.hours}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        {loc.phone}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl space-y-3">
            {faqs.map((faq, i) => (
              <FaqAccordion
                key={i}
                question={faq.question}
                answer={faq.answer}
                isOpen={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}
          </div>
        </motion.div>
      </section>

      {/* Similar Bikes */}
      {similarBikes.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Similar Bikes
              </h2>
              <Link
                href="/bikes"
                className="flex items-center gap-1 text-sm font-medium text-ocean-600 hover:text-ocean-700 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarBikes.map((b, i) => (
                <BikeCard key={b.id} bike={b} index={i} />
              ))}
            </div>
          </motion.div>
        </section>
      )}
    </main>
  );
}
