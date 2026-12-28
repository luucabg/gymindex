"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { tr } from "@/content/private-app";
import type { Locale } from "@/content/public-site";

type Choice = { outcome: "accepted" | "dismissed" };
type InstallEvent = Event & { prompt: () => Promise<Choice | void>; userChoice: Promise<Choice> };
const PwaContext = createContext<{ installed: boolean; canInstall: boolean; install: () => Promise<Choice["outcome"] | undefined> }>({ installed: false, canInstall: false, install: async () => undefined });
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
  const [updateBlocked, setUpdateBlocked] = useState(false);
  const updating = useRef<ServiceWorker | null>(null);

  useEffect(() => {
    // The on-screen keyboard shrinks the visual viewport, not always the layout.
    // Do not treat pinch zoom or a hardware keyboard as an on-screen keyboard.
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const resize = () => {
      const input = document.activeElement;
      const editing = input instanceof HTMLTextAreaElement ||
        (input instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'submit', 'file', 'range', 'color', 'hidden'].includes(input.type));
      const keyboard = editing && navigator.maxTouchPoints > 0 &&
        viewport.scale === 1 && window.innerHeight - viewport.height > 120;
      root.toggleAttribute('data-keyboard-open', keyboard);
      if (keyboard) {
        root.style.setProperty('--app-viewport-height', `${viewport.height}px`);
        root.style.setProperty('--app-viewport-top', `${viewport.offsetTop}px`);
      } else {
        root.style.removeProperty('--app-viewport-height');
        root.style.removeProperty('--app-viewport-top');
      }
    };
    viewport.addEventListener('resize', resize);
    viewport.addEventListener('scroll', resize);
    document.addEventListener('focusin', resize);
    document.addEventListener('focusout', resize);
    return () => {
      viewport.removeEventListener('resize', resize);
      viewport.removeEventListener('scroll', resize);
      document.removeEventListener('focusin', resize);
      document.removeEventListener('focusout', resize);
      root.removeAttribute('data-keyboard-open');
      root.style.removeProperty('--app-viewport-height');
      root.style.removeProperty('--app-viewport-top');
    };
  }, []);

  useEffect(() => {
    const media = matchMedia("(display-mode: standalone)");
    const installedNow = () => setInstalled(media.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const connection = () => setOffline(!navigator.onLine);
    const offer = (event: Event) => {
      if (!mobilePlatform() || media.matches) return;
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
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
    let observing: ServiceWorker | null = null;
    const check = () => {
      if (disposed) return;
      if (updating.current?.state === "redundant") updating.current = null;
      setWaiting(navigator.serviceWorker.controller ? registration?.waiting ?? null : null);
    };
    const found = () => {
      observing?.removeEventListener("statechange", check);
      observing = registration?.installing ?? registration?.waiting ?? null;
      observing?.addEventListener("statechange", check);
      check();
    };
    const changed = () => {
      const requested = updating.current;
      updating.current = null;
      check();
      if (requested && requested === navigator.serviceWorker.controller && navigator.onLine &&
          canReload()) window.location.reload();
    };
    let checkedAt = Date.now();
    let registering = false;
    const register = async () => {
      if (registering || registration) return;
      registering = true;
      try {
        const value = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
        if (disposed) return;
        registration = value;
        registration.addEventListener("updatefound", found);
        found();
      } catch {
        // The network may have dropped on first load. Retry on reconnection.
      } finally { registering = false; }
    };
    const checkOnReturn = () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      if (!registration) { void register(); return; }
      check();
      if (Date.now() - checkedAt > 60000) {
        checkedAt = Date.now();
        registration?.update().catch(() => {});
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", changed);
    document.addEventListener("visibilitychange", checkOnReturn);
    window.addEventListener("online", checkOnReturn);
    void register();
    return () => {
      disposed = true;
      observing?.removeEventListener("statechange", check);
      window.removeEventListener("online", checkOnReturn);
      registration?.removeEventListener("updatefound", found);
      document.removeEventListener("visibilitychange", checkOnReturn);
      navigator.serviceWorker.removeEventListener("controllerchange", changed);
    };
  }, []);

  async function install() {
    if (!prompt) return;
    try {
      const choice = await prompt.prompt() ?? await prompt.userChoice;
      return choice.outcome;
    } finally { setPrompt(current => current === prompt ? null : current); }
  }

  return <PwaContext.Provider value={{ installed, canInstall: Boolean(prompt), install }}>
    {offline && <div className="pwa-status" role="status"><WifiOff size={18} aria-hidden/><span>{tr(locale, "Sin conexión. Vuelve a guardar cuando se restablezca.", "Offline. Save again when your connection returns.", "Sem ligação. Volte a guardar quando a ligação regressar.")}</span></div>}
    {!offline && waiting && <div className="pwa-status" role="status"><RefreshCw size={18} aria-hidden/><span>{updateBlocked?tr(locale,"Guarda tus cambios y termina las subidas antes de actualizar.","Save your changes and finish uploads before updating.","Guarde as alterações e termine os envios antes de atualizar."):tr(locale,"Hay una actualización disponible.","An update is available.","Está disponível uma atualização.")}</span><button type="button" onClick={() => {
      if (updating.current || !navigator.onLine) return;
      if (!canReload()) {
        setUpdateBlocked(true);
        return;
      }
      setUpdateBlocked(false);
      if (window.confirm(tr(locale, "Se recargará gymindex. Guarda tus cambios y termina las subidas de fotos antes de continuar.", "gymindex will reload. Save your changes and finish photo uploads before continuing.", "O gymindex será recarregado. Guarde as alterações e termine o envio de fotografias antes de continuar."))) {
        updating.current = waiting;
        try { waiting.postMessage("ACTIVATE_UPDATE"); }
        catch { updating.current = null; setWaiting(null); }
      }
    }}>{tr(locale,"Actualizar","Update","Atualizar")}</button></div>}
    {children}
  </PwaContext.Provider>;
}

function canReload() {
  return window.dispatchEvent(new Event("gymindex:before-update", { cancelable: true })) &&
    !document.querySelector('form[data-unsaved="true"], form[aria-busy="true"]');
}
