"use client";

import { useEffect, useState } from "react";

export function OfflineSupport() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
        console.error("Could not register offline support", error);
      });
    }

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-3 z-[80] mx-auto max-w-md border border-[#ffd352]/40 bg-[#1a180d] px-4 py-3 text-center font-mono text-[9px] tracking-[0.1em] text-[#ffd352] uppercase shadow-panel"
    >
      Offline mode · saved pages remain available
    </div>
  );
}
