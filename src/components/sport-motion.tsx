"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { copy, type Locale } from "@/content/public-site";
import { mediaOrigin } from "@/content/intro-media";
import type { createSportRenderer, SportClip } from "./sport-illustration";
import { useCompactMotion, usePrefersReducedMotion } from "./use-prefers-reduced-motion";

const sports = ["jiu-jitsu", "judo", "muay-thai", "mma", "grappling", "karate",
  "taekwondo", "kickboxing", "aikido", "wrestling", "fitness"];
const hold = 3500;
const frameInterval = 1000 / 30;
const sportSource = (index: number) => mediaOrigin + "/sports/" + sports[index] + "-v1.webp";

export function SportMotion({ locale, children, suspended }: { locale: Locale; children: ReactNode; suspended: boolean }) {
  const t = copy[locale];
  const reduce = usePrefersReducedMotion();
  const compact = useCompactMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycling, setCycling] = useState(true);
  const rotate = cycling && !compact;
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(-1);
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createSportRenderer>>(undefined);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const clock = useRef({ index: 0, elapsed: 0 });
  const clips = useRef(new Map<number, Promise<SportClip>>());

  useEffect(() => {
    const element = canvas.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    let onScreen = false;
    const update = () => {
      const shouldDraw = onScreen && !document.hidden;
      if (!shouldDraw) pointer.current = null;
      setVisible(shouldDraw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= .04;
      update();
    }, { threshold: .04 });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (suspended) pointer.current = null;
    if (!element || !visible || suspended || (reduce && index === 0 && !renderer.current)) return;
    let active = true;
    let frame = 0;
    let nextTimer = 0;
    const timer = clock.current;
    const cache = clips.current;
    void import("./sport-illustration").then(async ({ createSportRenderer, loadSportClip }) => {
      if (!active) return;
      // Touch and narrow layouts keep animating the selected clip without fetching the rest.
      const getClip = (position: number) => {
        const cached = cache.get(position);
        if (cached) return cached;
        const request = loadSportClip(sportSource(position)).catch(error => {
          cache.delete(position);
          throw error;
        });
        cache.set(position, request);
        return request;
      };
      const clip = await getClip(index);
      if (!active) return;
      const art = renderer.current ??= createSportRenderer(element);
      if (!art) return;
      if (timer.index !== index) {
        timer.index = index;
        timer.elapsed = 0;
      }
      art.draw(clip, reduce ? 0 : timer.elapsed / 1000, paused ? null : pointer.current, paused || reduce);
      element.dataset.sport = sports[index];
      setLoaded(index);
      setFailed(false);
      if (paused || reduce) {
        return;
      }

      const next = (index + 1) % sports.length;
      if (rotate) nextTimer = window.setTimeout(() => { void getClip(next).catch(() => {}); }, 1250);
      let previous = performance.now();
      const tick = (now: number) => {
        const delta = now - previous;
        if (delta >= frameInterval - 1) {
          timer.elapsed += Math.min(delta, 70);
          previous = now;
          if (rotate && timer.elapsed >= hold) {
            setIndex(next);
            return;
          }
          art.draw(clip, timer.elapsed / 1000, pointer.current, false);
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }).catch(() => {
      if (!active) return;
      element.removeAttribute("data-painted");
      renderer.current = undefined;
      element.getContext("2d")?.clearRect(0, 0, element.width, element.height);
      setLoaded(-1);
      setFailed(true);
      setPaused(true);
    });
    return () => {
      active = false;
      window.clearTimeout(nextTimer);
      cancelAnimationFrame(frame);
    };
  }, [index, paused, reduce, rotate, suspended, visible]);

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const box = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(box.width / 232, box.height / 152);
    const width = 232 * scale, height = 152 * scale;
    pointer.current = {
      x: (event.clientX - box.left - (box.width - width) / 2) / width,
      y: (event.clientY - box.top - (box.height - height) / 2) / height,
    };
  }

  function clearPointer() {
    pointer.current = null;
  }

  function toggle() {
    if (paused) {
      if (!compact && (!cycling || index !== loaded)) setIndex(0);
      setCycling(true);
    }
    setPaused(value => !value);
  }

  return <>
    <div className="hero-stage">
      {children}
      <div className="sport-illustration">
        <canvas width={696} height={456} ref={canvas} aria-hidden="true"
          onPointerMove={move} onPointerLeave={clearPointer} onPointerCancel={clearPointer}/>
        <div className="sport-illustration-caption">
          <span aria-hidden="true">{t.disciplines[Math.max(0, loaded)]}</span>
          <button type="button" className="sport-motion-toggle" aria-label={paused ? t.sportMotion.play : t.sportMotion.pause} onClick={toggle}>
            {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}
          </button>
        </div>
      </div>
    </div>
    <div id="disciplinas" className="discipline-strip">
      <ul role="list" aria-label={t.labels.disciplines}>{t.disciplines.map((label, position) =>
        <li key={label}><button type="button" aria-pressed={position === index} onClick={() => {
          if (failed) setPaused(false);
          setCycling(false);
          setIndex(position);
        }}>{label}</button></li>
      )}</ul>
    </div>
  </>;
}
