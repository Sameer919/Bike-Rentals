"use client";

import { useState, useEffect } from "react";

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

export function useRazorpay() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ((window as any).Razorpay) {
      setIsLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setIsLoaded(true);
    script.onerror = () => console.error("Failed to load Razorpay SDK");
    document.body.appendChild(script);

    return () => {
      // Cleanup script is generally optional, but let's keep it clean
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const initiatePayment = async (
    options: Omit<RazorpayOptions, "key">,
    isMock: boolean = false
  ): Promise<boolean> => {
    if (isMock) {
      // Mock payment simulation
      return new Promise((resolve) => {
        console.log("Initiating simulated payment workflow...");
        setTimeout(() => {
          options.handler({
            razorpay_payment_id: "pay_mock_" + Math.random().toString(36).substring(2, 10),
            razorpay_order_id: options.order_id,
            razorpay_signature: "mock_signature_approved",
          });
          resolve(true);
        }, 2000);
      });
    }

    if (!isLoaded || !(window as any).Razorpay) {
      throw new Error("Razorpay SDK is not loaded. Please try again in a moment.");
    }

    const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_mockkey";

    return new Promise((resolve, reject) => {
      try {
        const fullOptions: RazorpayOptions = {
          ...options,
          key: rzpKey,
          modal: {
            ondismiss: () => {
              console.log("Razorpay checkout modal closed");
              resolve(false);
            },
          },
        };

        const rzp = new (window as any).Razorpay(fullOptions);
        rzp.on("payment.failed", function (response: any) {
          console.error("Payment failed", response.error);
          reject(new Error(response.error.description || "Payment failed"));
        });
        rzp.open();
      } catch (err) {
        reject(err);
      }
    });
  };

  return { isLoaded, initiatePayment };
}
