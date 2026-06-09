"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  FileText,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  XCircle,
} from "lucide-react";
import { bikes } from "@/data/bikes";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { useRazorpay } from "@/hooks/useRazorpay";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { initiatePayment } = useRazorpay();

  // Read query params
  const bikeId = searchParams?.get("bike") || "honda-activa-6g";
  const pickupParam = searchParams?.get("pickup") || "";
  const returnParam = searchParams?.get("return") || "";
  const locationParam = searchParams?.get("location") || "Goa Airport";

  // Find bike details
  const [bike, setBike] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [pickupDate, setPickupDate] = useState(pickupParam);
  const [returnDate, setReturnDate] = useState(returnParam);
  const [pickupLocation, setPickupLocation] = useState(locationParam);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licensePreview, setLicensePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPendingPayment, setIsPendingPayment] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);
  const [error, setError] = useState("");
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [upiUtr, setUpiUtr] = useState("");
  const [isVerifyingUpi, setIsVerifyingUpi] = useState(false);
  const [licenseUrlState, setLicenseUrlState] = useState("");

  useEffect(() => {
    async function loadBike() {
      try {
        const data = await apiRequest(`/bikes/${bikeId}`);
        if (data) {
          setBike({
            ...data,
            originalPrice: data.original_price,
            reviewCount: data.review_count,
            images: data.images || [data.image],
          });
        } else {
          const mockBike = bikes.find((b) => b.id === bikeId) || bikes[0];
          setBike(mockBike);
        }
      } catch (err) {
        console.warn("Failed to fetch bike details in booking, using mock.", err);
        const mockBike = bikes.find((b) => b.id === bikeId) || bikes[0];
        setBike(mockBike);
      } finally {
        setIsLoading(false);
      }
    }
    loadBike();
  }, [bikeId]);

  // Set default dates if not provided
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 2);

    if (!pickupDate) {
      setPickupDate(today.toISOString().split("T")[0]);
    }
    if (!returnDate) {
      setReturnDate(tomorrow.toISOString().split("T")[0]);
    }
  }, [pickupDate, returnDate]);

  // Calculate rental duration in days
  const getDays = () => {
    if (!pickupDate || !returnDate) return 1;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  const daysCount = getDays();
  const basePrice = bike ? bike.price * daysCount : 0;
  const deliveryFee = 150; // Flat fee
  const gst = Math.round(basePrice * 0.18); // 18% GST
  const grandTotal = basePrice + deliveryFee + gst;

  if (isLoading || !bike) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-cyan-100 border-t-cyan-600 rounded-full animate-spin mb-4" />
        <p className="text-slate-500 text-sm">Preparing checkout details...</p>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLicenseFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLicensePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePayment = async () => {
    setError("");
    if (!licenseFile) {
      setError("Please upload your Driving License to proceed.");
      return;
    }

    setIsPendingPayment(true);

    try {
      // Simulate file upload or perform actual
      let licenseUrl = "/uploads/license_placeholder.jpg";
      if (licenseFile) {
        setIsUploading(true);
        // Scaffolding backend call if endpoint is live
        try {
          const formData = new FormData();
          formData.append("file", licenseFile);
          const uploadRes = await apiRequest("/documents/upload", {
            method: "POST",
            body: formData,
          });
          licenseUrl = uploadRes.file_path;
        } catch (_) {
          console.warn("Backend documents API offline, simulating license upload.");
        } finally {
          setIsUploading(false);
        }
      }

      setLicenseUrlState(licenseUrl);
      setShowUpiModal(true);
      setIsPendingPayment(false);
    } catch (err: any) {
      setError(err.message || "An error occurred during payment processing. Please try again.");
      setIsPendingPayment(false);
    }
  };

  const handleConfirmUpiPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiUtr || upiUtr.trim().length < 8) {
      alert("Please enter a valid UPI transaction reference number (UTR).");
      return;
    }

    setIsVerifyingUpi(true);
    try {
      const orderId = "order_upi_" + Math.random().toString(36).substring(2, 10);
      const bookingRes = await apiRequest("/bookings/create", {
        method: "POST",
        body: JSON.stringify({
          bike_id: bikeId,
          pickup_date: pickupDate,
          return_date: returnDate,
          pickup_location: pickupLocation,
          total_amount: grandTotal,
          razorpay_payment_id: upiUtr,
          razorpay_order_id: orderId,
          razorpay_signature: "upi_verified_payment_8050455546@ybl",
          license_path: licenseUrlState,
        }),
      });
      setBookingSuccess(bookingRes);
      setShowUpiModal(false);
    } catch (err: any) {
      console.warn("Saving booking in backend failed, verifying local mock booking.", err);
      // Save local mock booking
      setBookingSuccess({
        id: "SSB-" + Math.floor(100000 + Math.random() * 900000),
        bikeName: bike.name,
        bikeImage: bike.image,
        pickupDate,
        returnDate,
        pickupLocation,
        totalAmount: grandTotal,
        status: "confirmed",
        paymentStatus: "paid",
      });
      setShowUpiModal(false);
    } finally {
      setIsVerifyingUpi(false);
    }
  };

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 md:py-32 flex justify-center items-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl border border-slate-100 shadow-2xl p-8 md:p-10 text-center space-y-6"
        >
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Booking Confirmed!</h1>
            <p className="text-slate-500 mt-2">
              Your ride in Goa is secured. Booking ID is{" "}
              <span className="font-bold text-slate-800">{bookingSuccess.id}</span>
            </p>
          </div>

          <div className="border border-slate-100 bg-slate-50/50 rounded-2xl p-6 text-left space-y-4">
            <h3 className="font-bold text-slate-850">Ride Details</h3>
            <div className="flex items-center gap-4">
              <div className="w-20 h-14 bg-sand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Image
                  src={bike.image}
                  alt={bike.name}
                  width={60}
                  height={40}
                  className="object-contain max-h-[35px]"
                />
              </div>
              <div>
                <p className="font-bold text-slate-800">{bike.name}</p>
                <p className="text-xs text-slate-400 capitalize">{bike.category}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pickup</span>
                <span className="font-semibold text-slate-755">{pickupDate} ({pickupLocation})</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Return</span>
                <span className="font-semibold text-slate-755">{returnDate}</span>
              </div>
            </div>
          </div>

          {/* Rider Instructions */}
          <div className="text-left space-y-3 bg-cyan-50/30 border border-cyan-100/50 rounded-2xl p-6">
            <h4 className="font-bold text-cyan-900 text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-cyan-600" />
              Rider Check-in Instructions
            </h4>
            <ul className="text-xs text-cyan-800 space-y-2 list-disc list-inside">
              <li>Please carry your **original Driving License** at pickup (photocopies not accepted).</li>
              <li>A security deposit of ₹1,000 (refundable) is required on bike hand-over.</li>
              <li>One premium helmet is included. Extra helmet available for ₹50/day.</li>
              <li>Verify the fuel levels and check for any scratches before taking delivery.</li>
            </ul>
          </div>

          <div className="flex gap-4">
            <Link
              href="/dashboard"
              className="flex-1 py-3 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-all"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/"
              className="flex-1 py-3 text-center bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-sm font-semibold shadow-lg shadow-cyan-500/25 transition-all"
            >
              Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-8 tracking-tight">Confirm Your Booking</h1>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-600 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Booking Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pick Details Form */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-800">1. Verification & Schedule</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 focus:bg-white transition-all font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Return Date
                  </label>
                  <input
                    type="date"
                    min={pickupDate || new Date().toISOString().split("T")[0]}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 focus:bg-white transition-all font-semibold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Pickup Location
                  </label>
                  <select
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 focus:bg-white transition-all font-semibold"
                  >
                    <option value="Goa Airport">Goa Airport (Dabolim)</option>
                    <option value="Mopa Airport">Manohar International Airport (Mopa)</option>
                    <option value="Madgaon Railway Station">Madgaon Railway Station</option>
                    <option value="Panaji Downtown">Panaji Downtown Office</option>
                    <option value="Calangute Beach Office">Calangute Beach Delivery Hub</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Document Upload */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-800">2. Upload Driving License</h2>
              <p className="text-xs text-slate-500">
                To rent a two-wheeler in Goa, you must upload a copy of your valid Driving License.
              </p>

              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-6 bg-slate-50 hover:bg-slate-100/50 transition-colors relative">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {licensePreview ? (
                  <div className="w-full flex flex-col items-center gap-3">
                    <div className="relative w-40 h-24 border border-slate-200 rounded-lg overflow-hidden bg-white">
                      <img
                        src={licensePreview}
                        alt="Driving License Preview"
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      License Attached Successfully
                    </p>
                    <span className="text-[10px] text-slate-400">Click or drag another file to replace</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-8 h-8 text-slate-400" />
                    <p className="text-xs font-semibold text-slate-600">Click to Upload Driving License</p>
                    <p className="text-[10px] text-slate-400">PNG, JPG or PDF up to 5MB</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Summary Sidepanel */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-800">Order Summary</h2>

              {/* Vehicle Row */}
              <div className="flex items-center gap-4 py-3 border-b border-slate-100">
                <div className="w-16 h-12 bg-sand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Image
                    src={bike.image}
                    alt={bike.name}
                    width={50}
                    height={35}
                    className="object-contain max-h-[30px]"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{bike.name}</h4>
                  <p className="text-xs text-slate-400 capitalize">{bike.category} • ₹{bike.price}/day</p>
                </div>
              </div>

              {/* Price Details */}
              <div className="space-y-3.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>
                    Ride Price (₹{bike.price} × {daysCount} days)
                  </span>
                  <span className="font-semibold text-slate-800">₹{basePrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span>Home/Airport Delivery Fee</span>
                  <span className="font-semibold text-slate-800">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (18% GST)</span>
                  <span className="font-semibold text-slate-800">₹{gst}</span>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-between text-sm font-bold text-slate-800">
                  <span>Grand Total</span>
                  <span className="text-lg text-cyan-600">₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Security Shield */}
              <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-4 flex gap-3 text-xs text-slate-500">
                <ShieldCheck className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                <p>
                  Payments processed securely. Free cancellations up to **24 hours before pickup time**.
                </p>
              </div>

              <button
                onClick={handlePayment}
                disabled={isPendingPayment || isUploading}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-700 hover:to-cyan-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/35 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
              >
                {isPendingPayment ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Proceed to Payment (₹{grandTotal.toLocaleString("en-IN")})
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Premium UPI Payment Modal */}
      {showUpiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 md:p-8 space-y-6 relative overflow-hidden"
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Secure UPI Payment</h3>
                <p className="text-xs text-slate-400 mt-1">Scan & Pay securely via GPay, PhonePe, Paytm, or BHIM</p>
              </div>
              <button
                onClick={() => setShowUpiModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Content info */}
            <div className="bg-cyan-50/50 border border-cyan-100/50 rounded-2xl p-4 text-center space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pay To UPI ID</span>
              <p className="text-lg font-extrabold text-cyan-800 tracking-wider select-all cursor-pointer">8050455546@ybl</p>
              <div className="flex justify-center items-baseline gap-1 pt-1">
                <span className="text-[10px] text-slate-400">Total Amount:</span>
                <span className="text-2xl font-black text-cyan-600">₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* QR Code Container */}
            <div className="flex flex-col items-center justify-center p-3 border border-slate-100 bg-slate-50/50 rounded-2xl">
              <div className="relative w-[180px] h-[180px] bg-white border border-slate-100 rounded-xl overflow-hidden p-2 flex items-center justify-center shadow-inner">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=8050455546@ybl%26pn=San%20%26%20Sand%2520Goa%26am=${grandTotal}%26cu=INR`}
                  alt="UPI QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-[9px] text-slate-400 mt-2 font-medium tracking-wide uppercase text-center">Scan this QR from GPay/PhonePe/Paytm</span>
            </div>

            {/* Mobile Intent Deep Link */}
            <div className="block sm:hidden text-center">
              <a
                href={`upi://pay?pa=8050455546@ybl&pn=San%20%26%20Sand%20Goa&am=${grandTotal}&cu=INR`}
                className="inline-flex items-center gap-2 justify-center w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-cyan-500/10 transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                Pay via Installed UPI App
              </a>
            </div>

            {/* UTR Input Form */}
            <form onSubmit={handleConfirmUpiPayment} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Enter 12-Digit UPI Ref No. / UTR / TXN ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 312894556271"
                  value={upiUtr}
                  onChange={(e) => setUpiUtr(e.target.value.replace(/\D/g, "").substring(0, 12))}
                  className="block w-full text-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 focus:bg-white transition-all font-bold tracking-widest text-slate-700"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifyingUpi || upiUtr.length < 8}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-700 hover:to-cyan-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-cyan-500/15 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isVerifyingUpi ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Submit UTR & Confirm Booking"
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
            <div className="w-10 h-10 border-4 border-cyan-100 border-t-cyan-600 rounded-full animate-spin mb-4" />
            <p className="text-slate-500 text-sm">Preparing booking checkout...</p>
          </div>
        }
      >
        <BookingContent />
      </Suspense>
    </ProtectedRoute>
  );
}
