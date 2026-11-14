"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy, type Locale } from "@/content/public-site";
import { sportPoses, type Pose } from "@/content/sport-poses";
import { blendPose, drawSport } from "./sport-illustration";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

const sports: readonly (keyof typeof sportPoses)[] = ["jiuJitsu", "judo", "muayThai", "mma", "grappling", "karate",
  "taekwondo", "kickboxing", "aikido", "wrestling", "fitness"];
const hold = 3400;
const transition = 620;

export function SportMotion({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = copy[locale];
  const reduce = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<Pose>(sportPoses.jiuJitsu);
  const last = index === sports.length - 1;
  const playing = !paused && !last;

  useEffect(() => {
    const element = canvas.current;
    if (!element || reduce || typeof IntersectionObserver === "undefined") return;
    let onScreen = false;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [reduce]);

  useEffect(() => {
    if (reduce || !visible || !playing) return;
    const timer = window.setTimeout(() => setIndex(value => value === index ? index + 1 : value), hold);
    return () => window.clearTimeout(timer);
  }, [index, playing, reduce, visible]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const from = current.current;
    const target = sportPoses[sports[index]];
    if (from === target || reduce || document.hidden) {
      current.current = target;
      drawSport(element, target);
      element.dataset.painted = "true";
      return;
    }
    let frame: number;
    const started = performance.now();
    const render = (now: number) => {
      const time = Math.min(1, (now - started) / transition);
      const amount = time * time * (3 - 2 * time);
      current.current = time === 1 ? target : blendPose(from, target, amount);
      drawSport(element, current.current);
      if (time < 1) frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [index, reduce]);

  function toggle() {
    if (last) setIndex(0);
    setPaused(playing);
  }

  return <>
    <div className="hero-stage">
      {children}
      <div className="sport-illustration">
        <canvas width={768} height={464} ref={canvas} aria-hidden="true"/>
        <div className="sport-illustration-caption">
          <span aria-hidden="true">{t.disciplines[index]}</span>
          <button type="button" className="sport-motion-toggle" aria-label={playing ? t.sportMotion.pause : t.sportMotion.play} onClick={toggle}>
            {playing ? <Pause size={16} aria-hidden="true"/> : <Play size={16} aria-hidden="true"/>}
          </button>
        </div>
      </div>
    </div>
    <div id="disciplinas" className="discipline-strip">
      <ul role="list" aria-label={t.labels.disciplines}>{t.disciplines.map((label, position) =>
        <li key={label}><button type="button" aria-pressed={position === index} onClick={() => {
          setPaused(true);
          setIndex(position);
        }}>{label}</button></li>
      )}</ul>
    </div>
  </>;
}
