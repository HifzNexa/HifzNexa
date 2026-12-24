"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { appPath } from "@/lib/site";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const ANDROID_APK_URL = "https://github.com/HifzNexa/HifzNexa/releases/download/android-latest/HifzNexa.apk";

export function PwaInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [message, setMessage] = useState("");
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    setIsAndroid(/Android/i.test(navigator.userAgent));
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register(appPath("/sw.js"), { scope: appPath("/") })
        .catch(() => undefined);
    }

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const isStandalone =
      standaloneQuery.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setInstalled(true);
      return;
    }

    setVisible(true);

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      setVisible(true);
      setMessage("");
    };

    const onInstalled = () => {
      setInstalled(true);
      setVisible(false);
      setInstallPrompt(null);
      setMessage("");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const onDisplayModeChange = () => {
      if (standaloneQuery.matches) {
        setInstalled(true);
        setVisible(false);
      }
    };
    standaloneQuery.addEventListener?.("change", onDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      standaloneQuery.removeEventListener?.("change", onDisplayModeChange);
    };
  }, []);

  async function install() {
    if (!installPrompt) {
      setMessage(
        "Is browser ne abhi direct PWA install prompt nahi diya. Android ke liye 'Download Android App' button se APK hasil karein. Laptop par browser ka install prompt available hone par yahi button app install karega."
      );
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setVisible(false);
        setInstalled(true);
      } else {
        setMessage("Installation cancel ho gayi. Jab chahein dobara Install dabayein.");
      }
    } catch {
      setMessage("Browser ka install prompt abhi available nahi. Android APK download button neeche maujood hai.");
    } finally {
      setInstallPrompt(null);
    }
  }

  if (!visible || installed) return null;

  return (
    <aside
      className="mx-3 mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-950 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-50 md:mx-8"
      aria-label="Install HifzNexa"
    >
      <span className="rounded-xl bg-emerald-800 p-2 text-white">
        <Smartphone size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">HifzNexa App download karein</p>
        <p className="mt-0.5 text-xs opacity-80">
          Android mobile ke liye asli app (APK) seedha download karein. Laptop par PWA install option bhi try kar sakte hain.
        </p>
        {message && <p role="status" className="mt-2 text-xs font-medium">{message}</p>}
      </div>
      <a
        href={ANDROID_APK_URL}
        className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
        download
      >
        <Download size={16} /> Download Android App
      </a>
      {!isAndroid && (
        <button
          onClick={() => void install()}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-800 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100 dark:text-emerald-50 dark:hover:bg-emerald-900"
        >
          <Smartphone size={16} /> Install on Laptop
        </button>
      )}
      <button
        onClick={() => setVisible(false)}
        aria-label="Close install suggestion"
        className="rounded-lg p-1 opacity-60"
      >
        <X size={16} />
      </button>
    </aside>
  );
}
