"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { appPath } from "@/lib/site";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register(appPath("/sw.js"), { scope: appPath("/") })
        .catch(() => undefined);
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let dismissed = false;
    let alreadyInstalled = isStandalone;

    try {
      dismissed = localStorage.getItem("hifznexa-install-dismissed") === "yes";
      alreadyInstalled =
        alreadyInstalled || localStorage.getItem("hifznexa-installed") === "yes";
    } catch {
      // Storage can be unavailable in private browsing.
    }

    if (alreadyInstalled) {
      setInstalled(true);
      return;
    }
    if (dismissed) return;

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      setVisible(true);
    };

    const onInstalled = () => {
      setInstalled(true);
      setVisible(false);
      setInstallPrompt(null);
      try {
        localStorage.setItem("hifznexa-installed", "yes");
      } catch {
        // Installation still succeeds when storage is unavailable.
      }
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    setInstallPrompt(null);
  }

  function dismiss() {
    setVisible(false);
    try {
      localStorage.setItem("hifznexa-install-dismissed", "yes");
    } catch {
      // The banner is hidden for this session even without storage.
    }
  }

  if (!visible || installed || !installPrompt) return null;

  return (
    <aside
      className="mx-3 mt-3 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-950 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-50 md:mx-8"
      aria-label="Install HifzNexa"
    >
      <span className="rounded-xl bg-emerald-800 p-2 text-white">
        <Smartphone size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">HifzNexa App install karein</p>
        <p className="mt-0.5 text-xs opacity-80">
          Mobile ya laptop par app ko apni app ki tarah kholein.
        </p>
      </div>
      <button
        onClick={() => void install()}
        className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white"
      >
        <Download size={14} />
        Install
      </button>
      <button
        onClick={dismiss}
        aria-label="Dismiss install suggestion"
        className="rounded-lg p-1 opacity-60"
      >
        <X size={16} />
      </button>
    </aside>
  );
}
