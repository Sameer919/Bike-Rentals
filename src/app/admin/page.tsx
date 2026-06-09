"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Calendar,
  Bike,
  Search,
  Check,
  X,
  Plus,
  Trash2,
  Edit,
  DollarSign,
  Menu,
} from "lucide-react";
import { adminBookings, adminStats } from "@/data/bookings";
import { bikes as initialBikes } from "@/data/bikes";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function AdminDashboardPage() {
  const { logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<"dashboard" | "bookings" | "bikes" | "customers">("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState<any>(adminStats);
  const [bookings, setBookings] = useState<any[]>([]);
  const [bikes, setBikes] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [newBike, setNewBike] = useState({
    name: "",
    category: "scooter",
    price: 399,
    mileage: "50 km/l",
    seating: 2,
    available: true,
  });
  const [showAddBike, setShowAddBike] = useState(false);
  const [editingBike, setEditingBike] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newBikeImageFile, setNewBikeImageFile] = useState<File | null>(null);
  const [newBikeImagePreview, setNewBikeImagePreview] = useState<string | null>(null);
  const [selectedUserForDl, setSelectedUserForDl] = useState<any | null>(null);

  const handleVerifyCustomer = async (userId: string, verifyStatus: boolean) => {
    try {
      await apiRequest(`/admin/users/${userId}/verify`, {
        method: "PUT",
        body: JSON.stringify({ is_verified: verifyStatus }),
      });
      setUsers(users.map((u) => (u.id === userId ? { ...u, is_verified: verifyStatus } : u)));
      setSelectedUserForDl(null);
    } catch (err) {
      console.error("Failed to verify customer:", err);
    }
  };

  // Fetch admin data on mount
  useEffect(() => {
    async function fetchData() {
      try {
        const statsData = await apiRequest("/admin/stats");
        setStats(statsData);
      } catch (err) {
        console.warn("Failed to fetch admin stats, using mock.", err);
      }

      try {
        const bookingsData = await apiRequest("/bookings/all");
        setBookings(bookingsData);
      } catch (err) {
        console.warn("Failed to fetch all bookings, using mock.", err);
        setBookings(adminBookings);
      }

      try {
        const bikesData = await apiRequest("/bikes");
        setBikes(bikesData.length ? bikesData : initialBikes);
      } catch (err) {
        console.warn("Failed to fetch bikes, using mock.", err);
        setBikes(initialBikes);
      }

      try {
        const usersData = await apiRequest("/admin/users");
        setUsers(usersData);
      } catch (err) {
        console.warn("Failed to fetch users, mapping from bookings.", err);
        // Fallback customers list
        const uniqueCustomers = Array.from(new Set(adminBookings.map((b) => b.customerEmail))).map((email) => {
          const b = adminBookings.find((x) => x.customerEmail === email);
          return {
            name: b?.customerName || "Customer",
            email: email,
            phone: b?.customerPhone || "",
            role: "user",
            is_verified: true,
          };
        });
        setUsers(uniqueCustomers);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  // Stats Card data mapping
  const statCards = [
    {
      title: "Total Revenue",
      value: `₹${(stats?.totalRevenue || stats?.total_revenue || 0).toLocaleString("en-IN")}`,
      change: "+12.5% this month",
      icon: DollarSign,
      color: "bg-emerald-500/10 text-emerald-600",
    },
    {
      title: "Total Bookings",
      value: stats?.totalBookings || stats?.total_bookings || 0,
      change: "+8.2% this month",
      icon: Calendar,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Active Rentals",
      value: stats?.activeRentals || stats?.active_rentals || 0,
      change: "+15.3% this week",
      icon: Bike,
      color: "bg-sunset-500/10 text-sunset-600",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers || stats?.total_customers || 0,
      change: "+6.4% this month",
      icon: Users,
      color: "bg-ocean-500/10 text-ocean-600",
    },
  ];

  // Map bookings objects dynamically
  const mappedBookings = bookings.map((b) => {
    const customerName = b.user?.name || b.customerName || "Customer Name";
    const customerEmail = b.user?.email || b.customerEmail || "customer@email.com";
    const customerPhone = b.user?.phone || b.customerPhone || "";
    const bikeName = b.bike?.name || b.bikeName || "Activa 6G";
    const pickupDate = b.pickup_date || b.pickupDate || "";
    const returnDate = b.return_date || b.returnDate || "";
    const totalAmount = b.total_amount || b.totalAmount || 0;
    const status = b.status || "pending";
    const id = String(b.id);
    const duration = b.duration || 1;
    return {
      id,
      customerName,
      customerEmail,
      customerPhone,
      bikeName,
      pickupDate,
      returnDate,
      totalAmount,
      status,
      duration,
    };
  });

  // Filtering Recent Bookings
  const filteredBookings = mappedBookings.filter(
    (b) =>
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.bikeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddBike = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBike.name) return;

    let uploadedImageUrl = "/images/bikes/activa.png";
    if (newBikeImageFile) {
      try {
        const formData = new FormData();
        formData.append("file", newBikeImageFile);
        const uploadRes = await apiRequest("/documents/upload", {
          method: "POST",
          body: formData,
        });
        uploadedImageUrl = uploadRes.file_path;
      } catch (_) {
        console.warn("Failed to upload vehicle photo, using default placeholder.");
      }
    }

    const bikeObj = {
      id: newBike.name.toLowerCase().replace(/\s+/g, "-"),
      name: newBike.name,
      category: newBike.category,
      price: Number(newBike.price),
      mileage: newBike.mileage || "45 km/l",
      seating: Number(newBike.seating) || 2,
      available: newBike.available,
      features: ["Premium Seats", "USB Charger"],
      image: uploadedImageUrl,
      description: "Added recently through Admin Portal Panel.",
    };

    try {
      const addedBike = await apiRequest("/bikes", {
        method: "POST",
        body: JSON.stringify(bikeObj),
      });
      setBikes([addedBike, ...bikes]);
    } catch (err) {
      console.warn("Failed to save bike on backend, updating locally.", err);
      const mockAddedBike = {
        ...bikeObj,
        rating: 4.8,
        reviewCount: 0,
        images: [uploadedImageUrl],
        engine: "110 cc",
        fuelType: "Petrol",
        transmission: "Automatic",
        weight: "105 kg",
      };
      setBikes([mockAddedBike, ...bikes]);
    }

    setNewBike({
      name: "",
      category: "scooter",
      price: 399,
      mileage: "50 km/l",
      seating: 2,
      available: true,
    });
    setNewBikeImageFile(null);
    setNewBikeImagePreview(null);
    setShowAddBike(false);
  };

  const handleDeleteBike = async (id: string) => {
    try {
      await apiRequest(`/bikes/${id}`, {
        method: "DELETE",
      });
      setBikes(bikes.filter((b) => b.id !== id));
    } catch (err) {
      console.warn("Failed to delete bike on backend, deleting locally.", err);
      setBikes(bikes.filter((b) => b.id !== id));
    }
  };

  const handleUpdateBike = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBike || !editingBike.name) return;

    const bikeObj = {
      id: editingBike.id,
      name: editingBike.name,
      category: editingBike.category,
      price: Number(editingBike.price),
      mileage: editingBike.mileage,
      seating: Number(editingBike.seating),
      available: editingBike.available,
      features: editingBike.features || ["Premium Seats", "USB Charger"],
      image: editingBike.image || "/bikes/activa.png",
      description: editingBike.description || "Updated recently through Admin Portal Panel.",
    };

    try {
      const updated = await apiRequest(`/bikes/${editingBike.id}`, {
        method: "PUT",
        body: JSON.stringify(bikeObj),
      });
      setBikes(bikes.map((b) => (b.id === editingBike.id ? updated : b)));
      setShowEditModal(false);
      setEditingBike(null);
    } catch (err) {
      console.warn("Failed to update bike on backend, updating locally.", err);
      setBikes(bikes.map((b) => (b.id === editingBike.id ? { ...b, ...bikeObj } : b)));
      setShowEditModal(false);
      setEditingBike(null);
    }
  };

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

  const monthlyRevenueData = stats?.monthlyRevenue || stats?.monthly_revenue || [
    { month: "Jan", revenue: 15000 },
    { month: "Feb", revenue: 22000 },
    { month: "Mar", revenue: 28000 },
    { month: "Apr", revenue: 35000 },
    { month: "May", revenue: 42000 },
  ];

  return (
    <ProtectedRoute adminOnly={true}>
      <div className="min-h-screen bg-slate-50 flex">
        {/* Sidebar Navigation */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-ocean-950 text-white flex flex-col transform ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 transition-transform duration-300 ease-in-out border-r border-ocean-900/50`}
        >
          <div className="p-6 border-b border-ocean-900/50 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-ocean-500 to-ocean-700 flex items-center justify-center">
                <Bike className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold leading-tight">San & Sand</span>
                <span className="text-[9px] text-ocean-400 font-medium tracking-widest uppercase">Admin console</span>
              </div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-ocean-300 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 py-6 px-4 space-y-1.5">
            {[
              { id: "dashboard", label: "Dashboard Hub", icon: TrendingUp },
              { id: "bookings", label: "Bookings List", icon: Calendar },
              { id: "bikes", label: "Manage Fleet", icon: Bike },
              { id: "customers", label: "Riders Directory", icon: Users },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id as any);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeMenu === item.id
                    ? "bg-ocean-600 text-white shadow-lg shadow-ocean-500/15"
                    : "text-ocean-200 hover:bg-ocean-900/40 hover:text-white"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-ocean-900/50">
            <button
              onClick={logout}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-xs font-semibold text-rose-400 bg-rose-950/20 border border-rose-900/30 rounded-xl hover:bg-rose-950/40 transition-all cursor-pointer"
            >
              Exit Console
            </button>
          </div>
        </aside>

        {/* Main Container */}
        <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
          {/* Top Header */}
          <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold text-slate-800 capitalize">
                {activeMenu} Management
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200/50 px-2.5 py-1 rounded-full uppercase">
                Goa - Live
              </span>
            </div>
          </header>

          {/* Content View */}
          <main className="flex-1 p-6 space-y-8">
            {/* VIEW: Dashboard Hub */}
            {activeMenu === "dashboard" && (
              <>
                {/* Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {statCards.map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.title}</span>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                          <stat.icon className="w-5 h-5" />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
                        <p className="text-[10px] text-emerald-600 font-semibold mt-1">{stat.change}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chart & Highlights */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Revenue Bar Chart (CSS-based) */}
                  <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                    <h2 className="text-base font-bold text-slate-800 mb-6">Monthly Revenue Growth (2025)</h2>
                    <div className="h-56 flex items-end justify-between gap-3 pt-6">
                      {monthlyRevenueData.map((item: any, i: number) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                          <div className="w-full relative flex flex-col items-center justify-end h-40">
                            <span className="opacity-0 group-hover:opacity-100 absolute -top-6 text-[10px] font-bold text-ocean-700 bg-ocean-50 px-1.5 py-0.5 rounded transition-opacity duration-200">
                              ₹{(item.revenue / 1000).toFixed(1)}k
                            </span>
                            <div
                              style={{ height: `${(item.revenue / 45000) * 100}%` }}
                              className="w-full bg-gradient-to-t from-ocean-600 to-ocean-400 rounded-t-lg group-hover:from-ocean-700 group-hover:to-ocean-500 transition-all duration-300"
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-400">{item.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Operations Checklist */}
                  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col">
                    <h2 className="text-base font-bold text-slate-800 mb-4">Operations Console</h2>
                    <div className="flex-1 space-y-4">
                      <div className="p-3.5 bg-emerald-50/50 border border-emerald-100/50 rounded-2xl flex gap-3 text-emerald-800 text-xs">
                        <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white flex-shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="font-bold">Verified Documents</p>
                          <p className="mt-0.5 opacity-90">All active rentals currently verified license files.</p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-blue-50/50 border border-blue-100/50 rounded-2xl flex gap-3 text-blue-800 text-xs">
                        <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white flex-shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="font-bold">Fleet Maintenance</p>
                          <p className="mt-0.5 opacity-90">All active scooters cleared safety inspections.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Bookings Panel */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-hidden">
                  <h2 className="text-base font-bold text-slate-800 mb-6">Recent Booking Transactions</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                          <th className="py-4 px-4">Booking ID</th>
                          <th className="py-4 px-4">Customer</th>
                          <th className="py-4 px-4">Rented Vehicle</th>
                          <th className="py-4 px-4">Pickup Date</th>
                          <th className="py-4 px-4 text-center">Status</th>
                          <th className="py-4 px-4 text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                        {mappedBookings.slice(0, 4).map((booking) => (
                          <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-4 font-bold text-slate-800">{booking.id}</td>
                            <td className="py-4 px-4">{booking.customerName}</td>
                            <td className="py-4 px-4">{booking.bikeName}</td>
                            <td className="py-4 px-4">{booking.pickupDate}</td>
                            <td className="py-4 px-4 text-center">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusColor(
                                  booking.status
                                )}`}
                              >
                                {booking.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right font-bold text-ocean-700">₹{booking.totalAmount.toLocaleString("en-IN")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* VIEW: Bookings List */}
            {activeMenu === "bookings" && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <h2 className="text-base font-bold text-slate-800">Global Booking Ledger</h2>
                  <div className="relative max-w-sm w-full">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by customer, bike, ID..."
                      className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:border-ocean-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        <th className="py-4 px-4">Booking ID</th>
                        <th className="py-4 px-4">Customer</th>
                        <th className="py-4 px-4">Mobile / Contact</th>
                        <th className="py-4 px-4">Bike Model</th>
                        <th className="py-4 px-4">Duration</th>
                        <th className="py-4 px-4 text-center">Status</th>
                        <th className="py-4 px-4 text-right">Paid Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                      {filteredBookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-4 font-bold text-slate-800">{booking.id}</td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="font-semibold text-slate-800">{booking.customerName}</p>
                              <p className="text-xs text-slate-400">{booking.customerEmail}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4">{booking.customerPhone}</td>
                          <td className="py-4 px-4">{booking.bikeName}</td>
                          <td className="py-4 px-4">{booking.duration} Days</td>
                          <td className="py-4 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusColor(
                                booking.status
                              )}`}
                            >
                              {booking.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right font-bold text-ocean-700">₹{booking.totalAmount.toLocaleString("en-IN")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW: Manage Fleet */}
            {activeMenu === "bikes" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-base font-bold text-slate-800">Vehicles in Fleet ({bikes.length})</h2>
                  <button
                    onClick={() => setShowAddBike(!showAddBike)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Vehicle
                  </button>
                </div>

                {/* Add Bike Form */}
                {showAddBike && (
                  <form
                    onSubmit={handleAddBike}
                    className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">Model Name</label>
                      <input
                        type="text"
                        value={newBike.name}
                        onChange={(e) => setNewBike({ ...newBike, name: e.target.value })}
                        placeholder="Honda Activa 125cc"
                        required
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">Category</label>
                      <select
                        value={newBike.category}
                        onChange={(e) => setNewBike({ ...newBike, category: e.target.value })}
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white"
                      >
                        <option value="scooter">Scooter</option>
                        <option value="motorcycle">Motorcycle</option>
                        <option value="premium">Premium</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">Price Per Day (₹)</label>
                      <input
                        type="number"
                        value={newBike.price}
                        onChange={(e) => setNewBike({ ...newBike, price: Number(e.target.value) })}
                        placeholder="499"
                        required
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">Mileage (km/l)</label>
                      <input
                        type="text"
                        value={newBike.mileage}
                        onChange={(e) => setNewBike({ ...newBike, mileage: e.target.value })}
                        placeholder="50 km/l"
                        required
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">Seating Capacity</label>
                      <input
                        type="number"
                        value={newBike.seating}
                        onChange={(e) => setNewBike({ ...newBike, seating: Number(e.target.value) })}
                        placeholder="2"
                        required
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs font-semibold text-slate-500 mb-2">Upload Vehicle Photo</label>
                      <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-200 border-dashed rounded-xl">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setNewBikeImageFile(file);
                              setNewBikeImagePreview(URL.createObjectURL(file));
                            }
                          }}
                          className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-ocean-50 file:text-ocean-700 hover:file:bg-ocean-100 cursor-pointer"
                        />
                        {newBikeImagePreview && (
                          <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0">
                            <img src={newBikeImagePreview} alt="Preview" className="object-cover w-full h-full" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="md:col-span-3 flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddBike(false)}
                        className="px-4 py-2 bg-slate-50 text-slate-600 border border-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-ocean-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Register Vehicle
                      </button>
                    </div>
                  </form>
                )}

                {/* Fleet Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bikes.map((bike) => (
                    <div
                      key={bike.id}
                      className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col gap-4 relative overflow-hidden"
                    >
                      <div className="w-full h-32 bg-slate-50 rounded-2xl flex items-center justify-center">
                        <Image
                          src={bike.image}
                          alt={bike.name}
                          width={140}
                          height={90}
                          className="object-contain max-h-[80px] w-auto h-auto"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-slate-800">{bike.name}</h3>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              bike.available
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-rose-50 text-rose-700 border border-rose-100"
                            }`}
                          >
                            {bike.available ? "Available" : "Booked"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 capitalize mt-0.5">{bike.category}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                        <div>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase">Pricing</p>
                          <p className="text-base font-bold text-ocean-700">₹{bike.price}/day</p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingBike({ ...bike });
                              setShowEditModal(true);
                            }}
                            className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition-colors cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteBike(bike.id)}
                            className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW: Riders Directory */}
            {activeMenu === "customers" && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-base font-bold text-slate-800 mb-6 font-sans">Verified Customer Directory</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        <th className="py-4 px-4">Name</th>
                        <th className="py-4 px-4">Email</th>
                        <th className="py-4 px-4">Phone</th>
                        <th className="py-4 px-4">Driving License (DL)</th>
                        <th className="py-4 px-4 text-center">Status</th>
                        <th className="py-4 px-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                      {users.map((customer, i) => {
                        const hasDl = customer.documents && customer.documents.length > 0;
                        const isVerified = customer.is_verified;
                        return (
                          <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-4 font-bold text-slate-800">{customer.name}</td>
                            <td className="py-4 px-4">{customer.email}</td>
                            <td className="py-4 px-4">{customer.phone || "N/A"}</td>
                            <td className="py-4 px-4">
                              {hasDl ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                  License Uploaded
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100">
                                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                                  No DL Uploaded
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-center">
                              {isVerified ? (
                                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-semibold uppercase">
                                  Verified
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-full text-xs font-semibold uppercase">
                                  Pending Access
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-center">
                              <button
                                onClick={() => setSelectedUserForDl(customer)}
                                className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5 mx-auto"
                              >
                                Review & Verify DL
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Driving License Verification Preview Modal */}
            {selectedUserForDl && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 space-y-6 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 font-sans">Verify Driving License</h3>
                      <p className="text-xs text-slate-400 mt-1">Review the customer's uploaded document to grant rental access</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUserForDl(null)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Customer Info Card */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1.5 text-slate-600 font-medium">
                    <p className="text-slate-800 font-bold text-sm mb-1">{selectedUserForDl.name}</p>
                    <p><span className="text-slate-400 font-semibold">Email: </span>{selectedUserForDl.email}</p>
                    <p><span className="text-slate-400 font-semibold">Mobile: </span>{selectedUserForDl.phone || "N/A"}</p>
                    <p>
                      <span className="text-slate-400 font-semibold">Current Access Status: </span>
                      <span className={selectedUserForDl.is_verified ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>
                        {selectedUserForDl.is_verified ? "VERIFIED & ALLOWED" : "PENDING VERIFICATION"}
                      </span>
                    </p>
                  </div>

                  {/* Driving License Image Preview */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Uploaded License Document</label>
                    <div className="w-full h-56 bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden relative flex items-center justify-center shadow-inner">
                      {selectedUserForDl.documents && selectedUserForDl.documents.length > 0 ? (
                        <img
                          src={selectedUserForDl.documents[0].file_path || selectedUserForDl.documents[0].document_url}
                          alt="Driving License Preview"
                          className="object-contain w-full h-full p-2"
                        />
                      ) : (
                        <div className="text-center p-6 space-y-2">
                          <span className="text-3xl">🪪</span>
                          <p className="text-xs font-bold text-slate-500">No Driving License file uploaded by customer.</p>
                          <p className="text-[10px] text-slate-400">Awaiting user upload. You can still manually toggle booking permission below.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Verification Actions */}
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => handleVerifyCustomer(selectedUserForDl.id, false)}
                      className="px-4 py-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-700 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                    >
                      Reject / Revoke Access
                    </button>
                    <button
                      onClick={() => handleVerifyCustomer(selectedUserForDl.id, true)}
                      className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/15 transition-all cursor-pointer text-center"
                    >
                      Approve & Grant Access
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
            {/* Premium Edit Bike Modal */}
            {showEditModal && editingBike && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="max-w-lg w-full bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 space-y-6 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">Edit Vehicle Specifications</h3>
                      <p className="text-xs text-slate-400 mt-1">Modify details for {editingBike.name} in the live fleet</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditModal(false);
                        setEditingBike(null);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateBike} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Model Name</label>
                        <input
                          type="text"
                          required
                          value={editingBike.name}
                          onChange={(e) => setEditingBike({ ...editingBike, name: e.target.value })}
                          className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Category</label>
                        <select
                          value={editingBike.category}
                          onChange={(e) => setEditingBike({ ...editingBike, category: e.target.value })}
                          className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                        >
                          <option value="scooter">Scooter</option>
                          <option value="motorcycle">Motorcycle</option>
                          <option value="premium">Premium</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Price Per Day (₹)</label>
                        <input
                          type="number"
                          required
                          value={editingBike.price}
                          onChange={(e) => setEditingBike({ ...editingBike, price: Number(e.target.value) })}
                          className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Mileage (km/l)</label>
                        <input
                          type="text"
                          required
                          value={editingBike.mileage}
                          onChange={(e) => setEditingBike({ ...editingBike, mileage: e.target.value })}
                          className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Seating capacity</label>
                        <input
                          type="number"
                          required
                          value={editingBike.seating}
                          onChange={(e) => setEditingBike({ ...editingBike, seating: Number(e.target.value) })}
                          className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Fleet Status</label>
                        <select
                          value={editingBike.available ? "true" : "false"}
                          onChange={(e) => setEditingBike({ ...editingBike, available: e.target.value === "true" })}
                          className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                        >
                          <option value="true">Active & Available</option>
                          <option value="false">Booked / Unavailable</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Model Description</label>
                      <textarea
                        rows={2}
                        required
                        value={editingBike.description || ""}
                        onChange={(e) => setEditingBike({ ...editingBike, description: e.target.value })}
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500/20 focus:bg-white text-slate-700 font-semibold"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setShowEditModal(false);
                          setEditingBike(null);
                        }}
                        className="px-5 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-xl cursor-pointer hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-semibold rounded-xl shadow-lg shadow-ocean-500/15 cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
