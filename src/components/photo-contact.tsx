"use client";

import { ChevronDown, Copy, ExternalLink } from "lucide-react";
import { useRef, useState } from "react";
import { photoAttendance } from "@/content/photo-attendance";
import type { Locale } from "@/content/public-site";

const address = "soporte@gymindex.app";

export function PhotoContact({ locale }: { locale: Locale }) {
  const t = photoAttendance[locale];
  const email = useRef<HTMLParagraphElement>(null);
  const [status, setStatus] = useState("");
  const compose = new URLSearchParams({ view: "cm", fs: "1", to: address, su: t.title });

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus(t.emailCopied);
    } catch {
      if (email.current) {
        email.current.focus();
        const range = document.createRange();
        range.selectNodeContents(email.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setStatus(t.copyManually);
    }
  }

  return <details className="photo-contact" onToggle={event => { if (!event.currentTarget.open) setStatus(""); }}>
    <summary className="recognition-contact">{t.contact}<ChevronDown size={16} aria-hidden="true"/></summary>
    <div className="photo-contact-options">
      <p className="photo-contact-address" ref={email} tabIndex={-1}>{address}</p>
      <div className="photo-contact-actions">
        <button className="button button-outline" type="button" onClick={copyAddress}><Copy size={15} aria-hidden="true"/>{t.copyEmail}</button>
        <a className="button button-outline" href={`https://mail.google.com/mail/?${compose}`} target="_blank" rel="noopener noreferrer">{t.openGmail}<ExternalLink size={14} aria-hidden="true"/></a>
      </div>
      <p role="status" className="photo-contact-status">{status}</p>
    </div>
  </details>;
}
