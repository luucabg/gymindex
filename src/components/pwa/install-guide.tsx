"use client";
import { useState, useSyncExternalStore } from "react";
import { Check, Download, Share, Smartphone } from "lucide-react";
import type { Locale } from "@/content/public-site";
import { tr } from "@/content/private-app";
import { usePwa } from "./pwa-provider";

const subscribe = () => () => {};
function device() {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "ios" : /Android/.test(navigator.userAgent) ? "android" : "desktop";
}

export function InstallGuide({ locale }: { locale: Locale }) {
  const { installed, canInstall, install } = usePwa();
  const detected = useSyncExternalStore(subscribe, device, () => "ios");
  const [selected, setPlatform] = useState("");
  const platform = selected || detected;
  const [message, setMessage] = useState("");
  if (installed) return <p className="install-complete"><Check size={22}/>{tr(locale,"Ya estás usando gymindex como aplicación.","You are already using gymindex as an app.","Já está a utilizar o gymindex como aplicação.")}</p>;
  return <div className="install-guide">
    <p>{tr(locale,"Abre tu academia desde la pantalla de inicio, con su propia ventana y acceso a la cámara.","Open your academy from your home screen, in its own window with camera access.","Abra a sua academia a partir do ecrã principal, numa janela própria com acesso à câmara.")}</p>
    {canInstall && <button className="button button-blue" onClick={async () => {
      try { await install(); } catch { setMessage(tr(locale,"Abre el menú del navegador y sigue los pasos de abajo.","Open your browser menu and follow the steps below.","Abra o menu do navegador e siga os passos abaixo.")); }
    }}><Download size={18}/>{tr(locale,"Instalar gymindex","Install gymindex","Instalar gymindex")}</button>}
    <div className="install-platforms" role="group" aria-label={tr(locale,"Tu dispositivo","Your device","O seu dispositivo")}>{[["ios","iPhone / iPad"],["android","Android"],["desktop",tr(locale,"Ordenador","Computer","Computador")]].map(([value,label])=><button key={value} type="button" aria-pressed={platform===value} onClick={()=>setPlatform(value)}>{label}</button>)}</div>
    {platform==="ios" ? <ol><li>{tr(locale,"Abre gymindex en Safari.","Open gymindex in Safari.","Abra o gymindex no Safari.")}</li><li><Share size={17}/>{tr(locale,"Pulsa Compartir en el menú del navegador.","Tap Share in the browser menu.","Toque em Partilhar no menu do navegador.")}</li><li>{tr(locale,"Elige Añadir a pantalla de inicio. Si aparece Abrir como app, déjalo activado y pulsa Añadir.","Choose Add to Home Screen. If Open as Web App appears, leave it enabled and tap Add.","Escolha Adicionar ao ecrã principal. Se aparecer Abrir como aplicação web, mantenha a opção ativa e toque em Adicionar.")}</li></ol> : platform==="android" ? <ol><li>{tr(locale,"Abre gymindex en Chrome u otro navegador compatible.","Open gymindex in Chrome or another compatible browser.","Abra o gymindex no Chrome ou noutro navegador compatível.")}</li><li>{tr(locale,"En el menú, elige Instalar aplicación o Añadir a pantalla de inicio.","In the menu, choose Install app or Add to Home screen.","No menu, escolha Instalar aplicação ou Adicionar ao ecrã principal.")}</li><li>{tr(locale,"Confirma y abre gymindex desde su icono.","Confirm, then open gymindex from its icon.","Confirme e abra o gymindex a partir do respetivo ícone.")}</li></ol> : <p>{tr(locale,"En Chrome o Edge, usa el icono de instalación de la barra de direcciones o la opción Instalar del menú. En Safari para Mac, elige Archivo y Añadir al Dock.","In Chrome or Edge, use the install icon in the address bar or Install in the menu. In Safari for Mac, choose File and Add to Dock.","No Chrome ou Edge, utilize o ícone de instalação na barra de endereços ou a opção Instalar no menu. No Safari para Mac, escolha Ficheiro e Adicionar à Dock.")}</p>}
    <p className="install-note"><Smartphone size={18}/>{tr(locale,"Necesitas conexión para consultar y guardar datos. Puede que tengas que iniciar sesión al abrir la aplicación por primera vez.","You need a connection to view and save data. You may need to sign in the first time you open the app.","É necessária uma ligação para consultar e guardar dados. Poderá ter de iniciar sessão ao abrir a aplicação pela primeira vez.")}</p>
    {message&&<p role="status">{message}</p>}
  </div>;
}
