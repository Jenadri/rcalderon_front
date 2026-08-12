import { useEffect, useState, useSyncExternalStore } from "react";

import { globalLoadingStore } from "@/shared/loading/globalLoadingStore";

const DISPLAY_DELAY_MS = 180;

export default function GlobalLoadingOverlay() {
  const isPending = useSyncExternalStore(
    globalLoadingStore.subscribe,
    globalLoadingStore.getSnapshot,
    globalLoadingStore.getSnapshot,
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isPending) {
      setVisible(false);
      document.body.removeAttribute("aria-busy");
      return;
    }

    document.body.setAttribute("aria-busy", "true");

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, DISPLAY_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isPending]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-[1px]"
      role="status"
      aria-live="polite"
      aria-label="Presto BBVA está procesando la solicitud"
    >
      <div className="flex flex-col items-center gap-2 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#072146] text-lg font-bold text-white shadow-lg">
            P
          </div>

          <span className="text-xl font-semibold tracking-wide">
            Presto BBVA
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm font-medium">
          <span>Procesando...</span>
          <i
            className="pi pi-spinner pi-spin text-base text-white"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
