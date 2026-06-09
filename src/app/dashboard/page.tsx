"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  Clock,
  Settings,
  CreditCard,
  User,
  History,
  AlertCircle,
  TrendingUp,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { userBookings } from "@/data/bookings";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function DashboardPage() {
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<"bookings" | "history" | "profile">("bookings");
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "Bandra West, Mumbai, Maharashtra",
    license: "MH02-2021-0089234",
  });
  const [showSavedMsg, setShowSavedMsg] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);

  // Sync profile when user loads
  useEffect(() => {
    if (user) {
      setProfileData((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
  }, [user]);

  // Fetch user bookings from backend (with fallback to mock data)
  useEffect(() => {
    async function fetchBookings() {
      try {
        const data = await apiRequest("/bookings/my");
        setBookings(data);
      } catch (err) {
        console.warn("Failed to fetch bookings, using mock data.", err);
        setBookings(userBookings);
      } finally {
        setIsLoadingBookings(false);
      }
    }
    fetchBookings();
  }, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        name: profileData.name,
        phone: profileData.phone,
      });
      setShowSavedMsg(true);
      setTimeout(() => setShowSavedMsg(false), 3000);
    } catch (err) {
      alert("Failed to save profile: " + (err as Error).message);
    }
  };

  const handleModifyDate = () => {
    alert("Modify Date: Please contact support via chatbot or phone to modify your ride dates.");
  };

  const handleGetInstructions = () => {
    alert("Get Instructions: Your ride is scheduled! Please carry your physical Driving License and Aadhaar/Passport copy to the pickup location.");
  };

  // Map bookings to ensure standard format
  const mappedBookings = bookings.map((b) => {
    const bikeName = b.bike?.name || b.bikeName || "Activa 6G";
    const bikeImage = b.bike?.image || b.bikeImage || "/bikes/activa.png";
    const pickupDate = b.pickup_date || b.pickupDate || "";
    const returnDate = b.return_date || b.returnDate || "";
    const pickupLocation = b.pickup_location || b.pickupLocation || "Goa Airport";
    const totalAmount = b.total_amount || b.totalAmount || 0;
    const paymentStatus = b.payment?.status || b.paymentStatus || "pending";
    const status = b.status || "pending";
    const id = b.id;
    return {
      id,
      bikeName,
      bikeImage,
      status,
      pickupDate,
      returnDate,
      pickupLocation,
      totalAmount,
      paymentStatus,
      duration: b.duration || 1
    };
  });

  const activeRentals = mappedBookings.filter((b) => b.status === "active");
  const upcomingRentals = mappedBookings.filter((b) => b.status === "upcoming" || b.status === "pending" || b.status === "confirmed");
  const completedRentals = mappedBookings.filter((b) => b.status === "completed");

  const totalSpent = mappedBookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + Number(b.totalAmount), 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "pending":
      case "confirmed":
      case "upcoming":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "completed":
        return "bg-slate-50 text-slate-700 border-slate-100";
      case "cancelled":
        return "bg-rose-50 text-rose-700 border-rose-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
                Hello, {profileData.name || "Explorer"}!
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Welcome back to your Goa ride console. Explore, track, and ride.
              </p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="glass rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Rentals</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{activeRentals.length}</h3>
              </div>
            </div>
            <div className="glass rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Upcoming Rides</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{upcomingRentals.length}</h3>
              </div>
            </div>
            <div className="glass rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-ocean-500/10 flex items-center justify-center text-ocean-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Spent</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">₹{totalSpent.toLocaleString("en-IN")}</h3>
              </div>
            </div>
            <div className="glass rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-sunset-500/10 flex items-center justify-center text-sunset-600">
                <History className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed Trips</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{completedRentals.length}</h3>
              </div>
            </div>
          </div>

          {/* Dashboard Tabs Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Nav */}
            <div className="lg:col-span-1 space-y-2">
              <button
                onClick={() => setActiveTab("bookings")}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "bookings"
                    ? "bg-ocean-600 text-white shadow-md shadow-ocean-500/15"
                    : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Calendar className="w-4 h-4" />
                Active Bookings
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "history"
                    ? "bg-ocean-600 text-white shadow-md shadow-ocean-500/15"
                    : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <History className="w-4 h-4" />
                Trips History
              </button>
              <button
                onClick={() => setActiveTab("profile")}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "profile"
                    ? "bg-ocean-600 text-white shadow-md shadow-ocean-500/15"
                    : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <User className="w-4 h-4" />
                Profile Details
              </button>
            </div>

            {/* Central Main Panel */}
            <div className="lg:col-span-3">
              {/* Bookings View */}
              {activeTab === "bookings" && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-slate-800">Your Current & Upcoming Rentals</h2>
                    <Link href="/bikes" className="text-sm font-semibold text-ocean-600 hover:text-ocean-700">
                      + Rent Another
                    </Link>
                  </div>

                  {isLoadingBookings ? (
                    <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center flex flex-col items-center">
                      <div className="w-10 h-10 border-4 border-ocean-100 border-t-ocean-600 rounded-full animate-spin mb-4" />
                      <p className="text-slate-500 text-sm">Loading your bookings...</p>
                    </div>
                  ) : mappedBookings.filter((b) => b.status === "active" || b.status === "upcoming" || b.status === "pending" || b.status === "confirmed").length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
                      <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">No current or upcoming rentals scheduled.</p>
                      <Link
                        href="/bikes"
                        className="mt-4 inline-block px-5 py-2.5 bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-semibold rounded-xl"
                      >
                        Browse Available Bikes
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6">
                      {mappedBookings
                        .filter((b) => b.status === "active" || b.status === "upcoming" || b.status === "pending" || b.status === "confirmed")
                        .map((booking) => (
                          <div
                            key={booking.id}
                            className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col md:flex-row gap-6 relative overflow-hidden"
                          >
                            {/* Bike Image */}
                            <div className="w-full md:w-44 h-28 bg-sand-50 rounded-2xl flex items-center justify-center flex-shrink-0 relative">
                              <Image
                                src={booking.bikeImage}
                                alt={booking.bikeName}
                                width={150}
                                height={100}
                                className="object-contain max-h-[85px] w-auto h-auto"
                              />
                            </div>

                            {/* Info */}
                            <div className="flex-1 space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">
                                    Booking ID: {booking.id}
                                  </span>
                                  <h3 className="text-lg font-bold text-slate-800 mt-0.5">{booking.bikeName}</h3>
                                </div>
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                                    booking.status
                                  )}`}
                                >
                                  {booking.status.toUpperCase()}
                                </span>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-2 border-t border-b border-slate-50 text-slate-600 text-xs">
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Pickup</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{booking.pickupDate}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Return</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{booking.returnDate}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 col-span-2 md:col-span-1">
                                  <MapPin className="w-4 h-4 text-slate-400" />
                                  <div>
                                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Location</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{booking.pickupLocation}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div>
                                    <p className="text-[10px] font-semibold text-slate-400 uppercase">Total Paid</p>
                                    <p className="text-lg font-bold text-ocean-700">₹{booking.totalAmount.toLocaleString("en-IN")}</p>
                                  </div>
                                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[10px] font-semibold uppercase">
                                    {booking.paymentStatus}
                                  </span>
                                </div>

                                <div className="flex gap-2">
                                  <button
                                    onClick={handleModifyDate}
                                    className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                                  >
                                    Modify Date
                                  </button>
                                  <button
                                    onClick={handleGetInstructions}
                                    className="px-4 py-2 bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                                  >
                                    Get Instructions
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* History View */}
              {activeTab === "history" && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-hidden">
                  <h2 className="text-xl font-bold text-slate-800 mb-6">Completed & Cancelled Rides</h2>

                  {isLoadingBookings ? (
                    <div className="p-12 text-center flex flex-col items-center">
                      <div className="w-10 h-10 border-4 border-ocean-100 border-t-ocean-600 rounded-full animate-spin mb-4" />
                      <p className="text-slate-500 text-sm">Loading trip history...</p>
                    </div>
                  ) : mappedBookings.filter((b) => b.status === "completed" || b.status === "cancelled").length === 0 ? (
                    <div className="text-center p-8">
                      <AlertCircle className="w-8 h-8 text-slate-350 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium text-sm">No historical rides found.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            <th className="py-4 px-4">Bike</th>
                            <th className="py-4 px-4">Dates</th>
                            <th className="py-4 px-4">Location</th>
                            <th className="py-4 px-4">Duration</th>
                            <th className="py-4 px-4">Total Price</th>
                            <th className="py-4 px-4 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                          {mappedBookings
                            .filter((b) => b.status === "completed" || b.status === "cancelled")
                            .map((booking) => (
                              <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-4 font-semibold text-slate-800">{booking.bikeName}</td>
                                <td className="py-4 px-4">
                                  {booking.pickupDate} to {booking.returnDate}
                                </td>
                                <td className="py-4 px-4">{booking.pickupLocation}</td>
                                <td className="py-4 px-4">{booking.duration} Days</td>
                                <td className="py-4 px-4 font-bold text-ocean-700">₹{booking.totalAmount.toLocaleString("en-IN")}</td>
                                <td className="py-4 px-4 text-center">
                                  <span
                                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                                      booking.status
                                    )}`}
                                  >
                                    {booking.status.toUpperCase()}
                                  </span>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Profile View */}
              {activeTab === "profile" && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8">
                  <h2 className="text-xl font-bold text-slate-800 mb-2">Profile Information</h2>
                  <p className="text-slate-500 text-xs mb-6">Manage your contact details and driver documentation verification.</p>

                  {showSavedMsg && (
                    <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-medium">
                      Profile successfully saved!
                    </div>
                  )}

                  <form onSubmit={handleProfileSave} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:border-ocean-500 focus:bg-white transition-all font-semibold text-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          disabled
                          value={profileData.email}
                          className="block w-full px-4 py-3 bg-slate-100 border border-slate-250 rounded-xl text-sm font-semibold text-slate-500 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:border-ocean-500 focus:bg-white transition-all font-semibold text-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                          Driving License Number
                        </label>
                        <input
                          type="text"
                          value={profileData.license}
                          onChange={(e) => setProfileData({ ...profileData, license: e.target.value })}
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:border-ocean-500 focus:bg-white transition-all font-semibold text-slate-700 uppercase"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                        Residential Address
                      </label>
                      <textarea
                        rows={3}
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:border-ocean-500 focus:bg-white transition-all font-semibold text-slate-700"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          if (user) {
                            setProfileData((prev) => ({
                              ...prev,
                              name: user.name || "",
                              phone: user.phone || "",
                            }));
                          }
                        }}
                        className="px-5 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-semibold rounded-xl shadow-lg shadow-ocean-500/15 transition-all cursor-pointer"
                      >
                        Save Profile
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
