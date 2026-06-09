"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { apiRequest, setStoredToken, getStoredToken } from "@/lib/api";

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: "user" | "admin";
  is_verified: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: loginPassword) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: { name: string; phone: string }) => Promise<void>;
}

// We use type aliases or helper interfaces for clean types
type loginPassword = string;
export interface RegisterData {
  email: string;
  name: string;
  phone: string;
  password: loginPassword;
  confirm_password: loginPassword;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Auth state: try to load the current authenticated profile via cookies
  useEffect(() => {
    async function loadUser() {
      try {
        const userData = await apiRequest<User>("/auth/me");
        setUser(userData);
        // Storing a simple dummy/indicator token locally to sync frontend routes
        const stored = getStoredToken() || "active-session-cookie";
        setToken(stored);
        setStoredToken(stored);
      } catch (err) {
        console.info("No active secure session found.");
        setStoredToken(null);
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();

    // Listen to automatic logout events from API client
    const handleUnauthorized = () => {
      setToken(null);
      setStoredToken(null);
      setUser(null);
    };

    window.addEventListener("auth_unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth_unauthorized", handleUnauthorized);
    };
  }, []);

  const login = async (email: string, password: loginPassword) => {
    setIsLoading(true);
    const cleanEmail = email.toLowerCase().trim();
    try {
      const response = await apiRequest<{ access_token: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      setToken(response.access_token);
      setStoredToken(response.access_token);
      setUser(response.user);
    } catch (err: any) {
      setIsLoading(false);
      throw err;
    }
    setIsLoading(false);
  };

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    const cleanData = { 
      ...data, 
      email: data.email.toLowerCase().trim() 
    };
    try {
      const response = await apiRequest<{ access_token: string; user: User }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(cleanData),
      });

      setToken(response.access_token);
      setStoredToken(response.access_token);
      setUser(response.user);
    } catch (err: any) {
      setIsLoading(false);
      throw err;
    }
    setIsLoading(false);
  };

  const googleLogin = async (credential: string) => {
    setIsLoading(true);
    try {
      const response = await apiRequest<{ access_token: string; user: User }>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential }),
      });

      setToken(response.access_token);
      setStoredToken(response.access_token);
      setUser(response.user);
    } catch (err: any) {
      setIsLoading(false);
      throw err;
    }
    setIsLoading(false);
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (err) {
      console.warn("Logout endpoint failed, executing client-side cleanup:", err);
    } finally {
      setToken(null);
      setStoredToken(null);
      setUser(null);
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: { name: string; phone: string }) => {
    if (!user) return;
    const updatedUser = await apiRequest<User>("/auth/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    setUser(updatedUser);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        isLoading,
        login,
        register,
        googleLogin,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
