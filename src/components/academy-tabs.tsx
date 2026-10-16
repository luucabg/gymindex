"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CalendarDays, Users, MapPin } from "lucide-react";
import { copy, type Locale } from "@/content/public-site";

export function AcademyTabs({ locale }: { locale: Locale }) {
  const t = copy[locale].academy;
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();
  const item = t.items[active];
  const schedule = active === 0 ? ["BJJ Fundamentals", "No-Gi", "Open Mat"] : active === 1 ? ["Judo", "Karate", "Aikido"] : ["Muay Thai", "Kickboxing", "MMA"];
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowRight" ? (index + 1) % 3 : event.key === "ArrowLeft" ? (index + 2) % 3 : event.key === "Home" ? 0 : event.key === "End" ? 2 : null;
    if (next === null) return;
    event.preventDefault(); setActive(next); document.getElementById(`${id}-tab-${next}`)?.focus();
  };
  return <div className="academy-tabs">
    <div className="academy-tablist" role="tablist" aria-label={copy[locale].labels.academyType}>
      {t.items.map((tab, index) => <button key={tab.name} id={`${id}-tab-${index}`} type="button" role="tab" aria-selected={active === index} aria-controls={`${id}-panel`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => onKey(event, index)}>{tab.name}{active === index && <motion.span layoutId={`${id}-underline`} className="academy-tab-underline" transition={{ duration: reduce ? 0 : 0.25 }}/>}</button>)}
    </div>
    <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
      <AnimatePresence mode="wait" initial={false}><motion.div key={active} className="academy-panel" initial={{ opacity: 0.7 }} animate={{ opacity: 1 }} exit={{ opacity: 0.5 }} transition={{ duration: reduce ? 0 : 0.15 }}>
        <div className="academy-panel-copy"><h3>{item.title}</h3><p>{item.body}</p><ul>{item.details.map(detail => <li key={detail}><Check size={16}/>{detail}</li>)}</ul></div>
        <div className={`academy-schedule discipline-${active}`}><div className="academy-schedule-top"><CalendarDays size={20}/><span>{copy[locale].labels.nextWeek}</span></div><div className="calendar-days">{copy[locale].labels.weekdays.map((day, index) => <span className={index === 2 ? "current-day" : ""} key={index}>{day}<strong>{19 + index}</strong></span>)}</div>{schedule.map((name, index) => <div className="academy-class" key={name}><span>{["17:30", "18:45", "20:00"][index]}</span><strong>{name}</strong><Users size={15}/></div>)}<div className="academy-location"><MapPin size={13}/> {copy[locale].labels.academy}</div></div>
      </motion.div></AnimatePresence>
    </div>
  </div>;
}
