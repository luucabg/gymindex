"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { Check, Download, Share, Smartphone } from "lucide-react";
import type { Locale } from "@/content/public-site";
import { tr } from "@/content/private-app";
import { usePwa, mobilePlatform } from "./pwa-provider";

const subscribe = () => () => {};

export function InstallGuide({ locale }: { locale: Locale }) {
  const { installed, canInstall, install } = usePwa();
  const detected = useSyncExternalStore(subscribe, mobilePlatform, () => null);
  const [selected, setPlatform] = useState("");
  const [choosing, setChoosing] = useState(false);
  const deviceButton = useRef<HTMLButtonElement>(null);
  const platform = selected || detected || "ios";
  const [message, setMessage] = useState("");
  const [installing, setInstalling] = useState(false);
  if (installed) return <p className="install-complete" role="status"><Check size={22} aria-hidden/>{tr(locale,"gymindex ya está instalada. Puedes abrirla desde su icono.","gymindex is installed. Open it from its icon.","O gymindex já está instalado. Abra-o a partir do respetivo ícone.")}</p>;
  return <div className="install-guide">
    <p>{tr(locale,"Añade gymindex a tu pantalla de inicio para abrirlo con un toque.","Add gymindex to your home screen to open it with a tap.","Adicione o gymindex ao ecrã principal para abrir com um toque.")}</p>
    {canInstall && platform === detected && <button type="button" className="button button-blue" disabled={installing} aria-busy={installing} onClick={async () => {
      setInstalling(true);setMessage("");
      try {
        const outcome = await install();
        if (outcome === "dismissed") setMessage(tr(locale,
          "Has cancelado la instalación. Puedes retomarla desde el menú del navegador.",
          "You cancelled installation. You can try again from your browser menu.",
          "Cancelou a instalação. Pode voltar a tentar no menu do navegador."));
        if (outcome === "accepted") setMessage(tr(locale,
          "Comprueba si aparece el icono de gymindex cuando termine la instalación.",
          "Look for the gymindex icon when installation finishes.",
          "Procure o ícone do gymindex quando a instalação terminar."));
      } catch {
        setMessage(tr(locale,"Abre el menú del navegador y sigue los pasos de abajo.","Open your browser menu and follow the steps below.","Abra o menu do navegador e siga os passos abaixo."));
      } finally { setInstalling(false); }
    }}><Download size={18} aria-hidden/>{tr(locale,"Instalar gymindex","Install gymindex","Instalar gymindex")}</button>}
    {platform === detected && message && !canInstall && <p className="install-feedback" role="status">{message}</p>}
    {!detected&&<p className="install-browser-note">{tr(locale,"Para instalarla, abre esta página desde tu iPhone o Android. En el ordenador puedes usar gymindex desde la web.","To install, open this page on your iPhone or Android. On your computer, use gymindex on the web.","Para instalar, abra esta página no seu iPhone ou Android. No computador, utilize o gymindex na web.")}</p>}
    <div className="install-device"><h2>{platform==='ios'?tr(locale,'En tu iPhone o iPad','On your iPhone or iPad','No seu iPhone ou iPad'):tr(locale,'En tu Android','On your Android','No seu Android')}</h2>{detected&&<button ref={deviceButton} type="button" aria-expanded={choosing} onClick={()=>setChoosing(value=>!value)}>{tr(locale,'Otro dispositivo','Another device','Outro dispositivo')}</button>}</div>
    {(!detected||choosing)&&<div className="install-platforms" role="group" aria-label={tr(locale,"Tu dispositivo","Your device","O seu dispositivo")}>{[["ios","iPhone / iPad"],["android","Android"]].map(([value,label])=><button key={value} type="button" aria-pressed={platform===value} onClick={()=>{setPlatform(value);setChoosing(false);deviceButton.current?.focus();}}>{label}</button>)}</div>}
    {platform==="ios" ? <ol><li>{tr(locale,"Abre gymindex en Safari.","Open gymindex in Safari.","Abra o gymindex no Safari.")}</li><li><Share size={17}/>{tr(locale,"Pulsa Compartir en el menú del navegador.","Tap Share in the browser menu.","Toque em Partilhar no menu do navegador.")}</li><li>{tr(locale,"Elige Añadir a pantalla de inicio. Si aparece Abrir como app, déjalo activado y pulsa Añadir.","Choose Add to Home Screen. If Open as Web App appears, leave it enabled and tap Add.","Escolha Adicionar ao ecrã principal. Se aparecer Abrir como aplicação web, mantenha a opção ativa e toque em Adicionar.")}</li></ol> : <ol><li>{tr(locale,"Abre gymindex en Chrome u otro navegador compatible.","Open gymindex in Chrome or another compatible browser.","Abra o gymindex no Chrome ou noutro navegador compatível.")}</li><li>{tr(locale,"En el menú, elige Instalar aplicación o Añadir a pantalla de inicio.","In the menu, choose Install app or Add to Home screen.","No menu, escolha Instalar aplicação ou Adicionar ao ecrã principal.")}</li><li>{tr(locale,"Confirma y abre gymindex desde su icono.","Confirm, then open gymindex from its icon.","Confirme e abra o gymindex a partir do respetivo ícone.")}</li></ol>}
    <p className="install-note"><Smartphone size={18} aria-hidden/>{tr(locale,"Necesitas conexión. Entra con tu cuenta habitual; no hace falta registrarse otra vez.","A connection is required. Use your existing account; there is no need to register again.","É necessária uma ligação. Entre com a sua conta habitual; não precisa de se registar novamente.")}</p>
  </div>;
}
