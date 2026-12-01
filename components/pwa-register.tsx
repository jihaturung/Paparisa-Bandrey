"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaRegister() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!deferred || dismissed) return null;

  const install = async () => {
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setDeferred(null);
  };

  return (
    <div className="fixed bottom-4 left-4 z-[95] card shadow-pop p-3 flex items-center gap-3 max-w-xs animate-slide-in">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-extrabold text-forest-900">Install Paparisa POS</p>
        <p className="text-[11px] text-stone-500">Pasang di layar utama untuk akses cepat.</p>
      </div>
      <button onClick={install} className="btn-primary h-8 px-3 text-xs shrink-0">
        <Download className="size-3.5" />Install
      </button>
      <button onClick={() => setDismissed(true)} aria-label="Tutup" className="text-stone-400 hover:text-stone-700 cursor-pointer">
        <X className="size-4" />
      </button>
    </div>
  );
}
