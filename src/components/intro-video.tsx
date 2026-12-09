"use client";

import { Play, X } from "lucide-react";
import { useId, useRef, useState, type MouseEvent } from "react";
import { copy, type Locale } from "@/content/public-site";
import { introMediaBase } from "@/content/intro-media";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

const intro = {
  es: {
    title: "Conoce gymindex",
    close: "Cerrar vídeo",
    interactive: "Probar la demo interactiva",
    error: "No se ha podido cargar el vídeo.",
    retry: "Volver a cargar",
    description: "El vídeo muestra cómo guardar la asistencia, revisar cuotas y consultar los ascensos en la cuenta del alumno. Incluye una demostración simulada del piloto de asistencia por foto.",
    captions: "Español",
  },
  en: {
    title: "Meet gymindex",
    close: "Close video",
    interactive: "Try the interactive demo",
    error: "The video could not load.",
    retry: "Reload video",
    description: "The video shows how to take attendance, review outstanding fees and see promotions in a student account. It includes a simulated demonstration of the photo attendance pilot.",
    captions: "English",
  },
  pt: {
    title: "Conheça o gymindex",
    close: "Fechar vídeo",
    interactive: "Testar a demonstração interativa",
    error: "Não foi possível carregar o vídeo.",
    retry: "Voltar a carregar",
    description: "O vídeo mostra como fazer a chamada, conferir mensalidades pendentes e ver graduações na conta do aluno. Inclui uma demonstração simulada do piloto de chamada por foto.",
    captions: "Português do Brasil",
  },
};

export function IntroVideo({ locale, onInteractive, onOpenChange }: {
  locale: Locale;
  onInteractive: (event: MouseEvent<HTMLAnchorElement>) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const t = intro[locale];
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const media = introMediaBase + locale;

  function loadVideo() {
    const video = player.current;
    if (!video) return;
    setFailed(false);
    video.src = media + ".mp4";
    if (reduce) video.load();
    else void video.play().catch(() => {});
  }

  function show(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true });
    dialog.current?.showModal();
    setOpen(true);
    onOpenChange(true);
    loadVideo();
  }

  function reset() {
    setOpen(false);
    onOpenChange(false);
    const video = player.current;
    video?.pause();
    video?.removeAttribute("src");
    video?.load();
  }

  return <>
    <button className="hero-video-trigger" type="button" aria-haspopup="dialog" aria-controls={id} onClick={show}>
      <Play size={15} aria-hidden="true"/>{copy[locale].secondary}
    </button>
    <dialog className="intro-video" id={id} ref={dialog} aria-labelledby={id + "-title"}
      onClose={reset} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="intro-video-inner">
        <div className="intro-video-header">
          <h2 id={id + "-title"}>{t.title}</h2>
          <button className="intro-video-close" type="button" aria-label={t.close} onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true"/></button>
        </div>
        <div className="intro-video-media">
          <video ref={player} controls playsInline preload="none" crossOrigin="anonymous" poster={open ? media + ".webp" : undefined}
            aria-label={t.title} aria-describedby={id + "-description"} onError={() => { if (dialog.current?.open) setFailed(true); }}>
            {open && <track kind="captions" src={media + ".vtt"} srcLang={locale === "pt" ? "pt-BR" : locale} label={t.captions}/>}
          </video>
          <p id={id + "-description"} className="sr-only">{t.description}</p>
          {failed && <div className="intro-video-error"><p role="alert">{t.error}</p><button className="button button-light" type="button" onClick={loadVideo}>{t.retry}</button></div>}
        </div>
        <div className="intro-video-actions">
          <a className="button button-outline" href="#asistencia" onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            dialog.current?.close();
            onInteractive(event);
          }}>{t.interactive}</a>
          <a className="button button-blue" href={`/${locale}/register`}>{copy[locale].primary}</a>
        </div>
      </div>
    </dialog>
  </>;
}
