"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getApiUrl } from "@/config";

const VISITOR_STORAGE_KEY = "thoranam_visitor_id";

export default function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    let visitorId = "";
    try {
      visitorId = localStorage.getItem(VISITOR_STORAGE_KEY) || "";
      if (!visitorId) {
        visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(VISITOR_STORAGE_KEY, visitorId);
      }
    } catch (e) {
      visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    // Record visit in MySQL database silently
    fetch(getApiUrl("/api/visitors"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        visitorId,
        pagePath: pathname || "/",
        userAgent: navigator.userAgent,
      }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
