"use client";

import { ChevronDown, Languages, Play, X } from "lucide-react";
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
    language: "Idioma del vídeo",
    description: "Horarios, asistencia, fichas, cuotas, progreso del alumno y gestión de sedes en 36 segundos. Música instrumental sin locución.",
    captions: "Español",
  },
  en: {
    title: "Meet gymindex",
    close: "Close video",
    interactive: "Try the interactive demo",
    error: "The video could not load.",
    retry: "Reload video",
    language: "Video language",
    description: "A 36-second tour of scheduling, attendance, student profiles, fees, progress and locations. Instrumental music with no narration.",
    captions: "English",
  },
  pt: {
    title: "Conheça o gymindex",
    close: "Fechar vídeo",
    interactive: "Testar a demonstração interativa",
    error: "Não foi possível carregar o vídeo.",
    retry: "Voltar a carregar",
    language: "Idioma do vídeo",
    description: "Horários, chamada, fichas, mensalidades, progresso do aluno e gestão de unidades em 36 segundos. Música instrumental sem narração.",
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
  const [language, setLanguage] = useState(locale);
  const closeButton = useRef<HTMLButtonElement>(null);
  const resume = useRef({ time: 0, captions: false });
  const media = introMediaBase + language;

  function loadVideo(next: Locale, keepPosition = false) {
    const video = player.current;
    if (!video) return;
    const continuing = keepPosition && !video.ended;
    const play = continuing ? !video.paused : !reduce;
    resume.current = {
      time: continuing ? video.currentTime || resume.current.time : 0,
      captions: keepPosition && video.textTracks[0]?.mode === "showing",
    };
    setLanguage(next);
    setFailed(false);
    video.src = introMediaBase + next + ".mp4";
    if (play) void video.play().catch(() => {});
    else video.load();
  }

  function restorePlayback() {
    const video = player.current;
    if (!video || !dialog.current?.open) return;
    if (resume.current.time) video.currentTime = Math.min(resume.current.time, video.duration);
    if (resume.current.captions && video.textTracks[0]) video.textTracks[0].mode = "showing";
    resume.current.time = 0;
  }

  function show(event: MouseEvent<HTMLButtonElement>) {
    if (!dialog.current?.showModal) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    dialog.current.showModal();
    setOpen(true);
    onOpenChange(true);
    closeButton.current?.focus({ preventScroll: true });
    loadVideo(locale);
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
    {/* A native GET keeps playback available while the landing page hydrates. */}
    <form method="get" action={introMediaBase + locale + ".mp4"}>
      <button className="hero-video-trigger" type="submit" aria-haspopup="dialog" aria-controls={id} onClick={show}>
        <Play size={15} aria-hidden="true"/>{copy[locale].secondary}
      </button>
    </form>
    <dialog className="intro-video" id={id} ref={dialog} aria-labelledby={id + "-title"}
      onClose={reset} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="intro-video-inner">
        <div className="intro-video-header">
          <h2 id={id + "-title"}>{t.title}</h2>
          <label className="intro-video-language">
            <Languages size={17} aria-hidden="true"/>
            <span aria-hidden="true">{language.toUpperCase()}</span>
            <ChevronDown size={14} aria-hidden="true"/>
            <select aria-label={t.language} value={language} onChange={event => loadVideo(event.currentTarget.value as Locale, true)}>
              {(["es", "en", "pt"] as const).map(code =>
                <option key={code} value={code} lang={code}>{intro[code].captions}</option>
              )}
            </select>
          </label>
          <button ref={closeButton} className="intro-video-close" type="button" aria-label={t.close} onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true"/></button>
        </div>
        <div className="intro-video-media">
          <video ref={player} controls playsInline preload="metadata" onLoadedMetadata={restorePlayback} poster={open ? media + ".webp" : undefined}
            aria-label={t.title} aria-describedby={id + "-description"} onError={() => { if (dialog.current?.open) setFailed(true); }}>
            {open && <track key={language} kind="captions" src={media + ".vtt"} srcLang={language === "pt" ? "pt-BR" : language} label={intro[language].captions}/>}
          </video>
          <p id={id + "-description"} className="sr-only">{t.description}</p>
          {failed && <div className="intro-video-error"><p role="alert">{t.error}</p><button className="button button-light" type="button" onClick={() => loadVideo(language)}>{t.retry}</button></div>}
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
