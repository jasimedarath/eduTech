"use client";

import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/brand/Logo";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "equipai-install-dismissed-at";

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(false);

  const isIOS = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }, []);

  useEffect(() => {
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) ?? "0");
    const withinSevenDays = Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone;

    if (withinSevenDays || standalone) {
      setInstalled(Boolean(standalone));
      return;
    }

    const timer = window.setTimeout(() => setVisible(true), 30000);
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setVisible(false);
      window.alert("EquipAI installed! Find it on your home screen.");
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setVisible(false);
    }
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  }

  if (!visible || installed) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md rounded-t-[28px] border border-stone-200 bg-white p-5 shadow-2xl">
      <div className="mb-4 flex items-center gap-3">
        <Logo compact />
        <div>
          <p className="font-semibold">Install EquipAI on your phone</p>
          <p className="text-sm text-stone-500">Works offline. No app store needed.</p>
        </div>
      </div>
      {isIOS && !deferredPrompt ? (
        <div className="rounded-2xl bg-[var(--card-strong)] p-4 text-sm text-stone-700">
          Tap the Share button, then choose <strong>Add to Home Screen</strong>.
          <div className="mt-3 flex items-center gap-2 text-[var(--primary-dark)]">
            <span className="animate-bounce text-xl">^</span>
            <span>Safari Share menu</span>
          </div>
        </div>
      ) : null}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={handleInstall} className="brand-button rounded-2xl px-4 py-3 font-semibold">
          Install Now
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-2xl border border-stone-200 px-4 py-3 font-semibold text-stone-700"
        >
          Maybe Later
        </button>
      </div>
    </div>
  );
}
