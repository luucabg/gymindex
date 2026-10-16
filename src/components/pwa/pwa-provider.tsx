"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { tr } from "@/content/private-app";
import type { Locale } from "@/content/public-site";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const PwaContext = createContext<{ installed: boolean; canInstall: boolean; install: () => Promise<void> }>({ installed: false, canInstall: false, install: async () => {} });
export const usePwa = () => useContext(PwaContext);

export function mobilePlatform(): "ios" | "android" | null {
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  return /Android/.test(navigator.userAgent) ? "android" : null;
}

export function PwaProvider({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [offline, setOffline] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const updating = useRef(false);

  useEffect(() => {
    const media = matchMedia("(display-mode: standalone)");
    const installedNow = () => setInstalled(media.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const connection = () => setOffline(!navigator.onLine);
    const offer = (event: Event) => { event.preventDefault(); if (mobilePlatform()) setPrompt(event as InstallEvent); };
    const complete = () => { setInstalled(true); setPrompt(null); };
    installedNow(); connection();
    media.addEventListener("change", installedNow);
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", complete);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    return () => {
      media.removeEventListener("change", installedNow);
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", complete);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    const check = () => { if (!disposed) setWaiting(navigator.serviceWorker.controller ? registration?.waiting ?? null : null); };
    const found = () => registration?.installing?.addEventListener("statechange", check);
    const changed = () => { check(); if (updating.current) window.location.reload(); };
    const checkOnReturn = () => { if (document.visibilityState === "visible") registration?.update().catch(() => {}); };
    navigator.serviceWorker.addEventListener("controllerchange", changed);
    document.addEventListener("visibilitychange", checkOnReturn);
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).then(value => {
      if (disposed) return;
      registration = value; check(); found();
      registration.addEventListener("updatefound", found);
    }).catch(() => { /* Installation is optional; the online app remains usable. */ });
    return () => {
      disposed = true;
      registration?.removeEventListener("updatefound", found);
      document.removeEventListener("visibilitychange", checkOnReturn);
      navigator.serviceWorker.removeEventListener("controllerchange", changed);
    };
  }, []);

  async function install() {
    if (!prompt) return;
    try { await prompt.prompt(); await prompt.userChoice; } finally { setPrompt(null); }
  }

  return <PwaContext.Provider value={{ installed, canInstall: Boolean(prompt), install }}>
    {offline && <div className="pwa-status" role="status"><WifiOff size={18}/><span>{tr(locale, "Sin conexión. Los cambios no se enviarán hasta que vuelvas a intentarlo con conexión.", "Offline. Changes will only be sent when you try again with a connection.", "Sem ligação. As alterações só serão enviadas quando tentar novamente com ligação.")}</span></div>}
    {!offline && waiting && <div className="pwa-status" role="status"><RefreshCw size={18}/><span>{tr(locale,"Hay una actualización disponible.","An update is available.","Está disponível uma atualização.")}</span><button type="button" onClick={() => {
      if (window.confirm(tr(locale, "Se recargará gymindex. Guarda tus cambios y termina las subidas de fotos antes de continuar.", "gymindex will reload. Save your changes and finish photo uploads before continuing.", "O gymindex será recarregado. Guarde as alterações e termine o envio de fotografias antes de continuar."))) {
        updating.current = true; waiting.postMessage("ACTIVATE_UPDATE");
      }
    }}>{tr(locale,"Actualizar","Update","Atualizar")}</button></div>}
    {children}
  </PwaContext.Provider>;
}
