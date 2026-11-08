"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface GuestContextType {
  phone: string;
  fullName: string;
  email: string;
  setCustomerInfo: (info: { phone?: string; fullName?: string; email?: string }) => void;
  clearGuestSession: () => void;
}

const GUEST_STORAGE_KEY = "gazelle_luxury_guest_v1";

const GuestContext = createContext<GuestContextType | undefined>(undefined);

export function GuestProvider({ children }: { children: React.ReactNode }) {
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on client mount
  useEffect(() => {
    let cancelled = false;

    const restoreSession = () => {
      if (cancelled) return;

      try {
        const storedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
        if (storedGuest) {
          const parsed = JSON.parse(storedGuest);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.fullName) setFullName(parsed.fullName);
          if (parsed.email) setEmail(parsed.email);
        }
      } catch (e) {
        console.error("Failed to load guest data from storage", e);
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    };

    const restoreTimeout = window.setTimeout(restoreSession, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(restoreTimeout);
    };
  }, []);

  // Save guest details to localStorage
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(
          GUEST_STORAGE_KEY,
          JSON.stringify({
            phone,
            fullName,
            email,
          })
        );
      } catch (e) {
        console.error("Failed to save guest data to storage", e);
      }
    }
  }, [phone, fullName, email, isLoaded]);

  const setCustomerInfo = (info: { phone?: string; fullName?: string; email?: string }) => {
    if (info.phone !== undefined) setPhone(info.phone);
    if (info.fullName !== undefined) setFullName(info.fullName);
    if (info.email !== undefined) setEmail(info.email);
  };

  const clearGuestSession = () => {
    setPhone("");
    setFullName("");
    setEmail("");
    try {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {}
  };

  return (
    <GuestContext.Provider
      value={{
        phone,
        fullName,
        email,
        setCustomerInfo,
        clearGuestSession,
      }}
    >
      {children}
    </GuestContext.Provider>
  );
}

export function useGuest() {
  const context = useContext(GuestContext);
  if (!context) {
    throw new Error("useGuest must be used within a GuestProvider");
  }
  return context;
}
