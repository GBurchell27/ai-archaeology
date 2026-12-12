import { useEffect } from "react";

/** Leave development and other local previews free of persistent workers. */
export function useOfflineTour() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
      // Storage can be disabled. The online atlas remains usable.
    });
  }, []);
}
