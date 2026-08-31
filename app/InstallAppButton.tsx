"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type NavigatorWithStandalone = Navigator & { standalone?: boolean };

function installedAsApp() {
  return window.matchMedia("(display-mode: standalone)").matches
    || Boolean((navigator as NavigatorWithStandalone).standalone);
}

function platformInstructions() {
  const userAgent = navigator.userAgent;
  const isIPadOS = /Macintosh/.test(userAgent) && navigator.maxTouchPoints > 1;
  const isAppleMobile = /iPad|iPhone|iPod/.test(userAgent) || isIPadOS;
  const isMac = /Macintosh|Mac OS X/.test(userAgent) && !isIPadOS;
  const isAndroid = /Android/.test(userAgent);

  if (isAppleMobile) {
    return {
      title: "Instalar en iPhone o iPad",
      steps: [
        "Abra esta página en Safari.",
        "Toque el botón Compartir (el cuadrado con una flecha hacia arriba).",
        "Seleccione «Añadir a pantalla de inicio» y después toque «Añadir».",
      ],
    };
  }

  if (isMac) {
    return {
      title: "Instalar en Mac",
      steps: [
        "En Safari, abra el menú Archivo y seleccione «Añadir al Dock».",
        "En Chrome o Edge, abra el menú del navegador y elija «Instalar Ifá para la vida».",
        "Confirme la instalación para crear el icono de acceso directo.",
      ],
    };
  }

  if (isAndroid) {
    return {
      title: "Instalar en Android",
      steps: [
        "Abra el menú de Chrome (los tres puntos).",
        "Seleccione «Instalar aplicación» o «Añadir a pantalla principal».",
        "Confirme para crear el icono en su teléfono.",
      ],
    };
  }

  return {
    title: "Instalar en Windows",
    steps: [
      "Abra esta página en Chrome o Microsoft Edge.",
      "Seleccione el icono de instalación situado en la barra de direcciones, o abra el menú del navegador.",
      "Elija «Instalar Ifá para la vida» y confirme.",
    ],
  };
}

export default function InstallAppButton() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    setInstalled(installedAsApp());

    const capturePrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const markInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      setShowInstructions(false);
    };

    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", markInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);

  async function install() {
    if (installed) return;
    if (!prompt) {
      setShowInstructions(true);
      return;
    }

    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setPrompt(null);
  }

  const instructions = typeof navigator === "undefined" ? null : platformInstructions();

  return (
    <>
      <button
        className="install-button"
        type="button"
        onClick={install}
        disabled={installed}
        aria-label={installed ? "Ifá para la vida ya está instalada" : "Instalar Ifá para la vida"}
      >
        <span aria-hidden="true">{installed ? "✓" : "↓"}</span>
        {installed ? "Aplicación instalada" : "Instalar aplicación"}
      </button>

      {showInstructions && instructions && (
        <div className="install-dialog-backdrop" role="presentation" onMouseDown={() => setShowInstructions(false)}>
          <section
            className="install-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-dialog-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="install-dialog-close" type="button" onClick={() => setShowInstructions(false)} aria-label="Cerrar instrucciones">
              ×
            </button>
            <img src="/icons/icon-192.png" alt="" aria-hidden="true" />
            <p className="eyebrow">Acceso directo a Ifá para la vida</p>
            <h2 id="install-dialog-title">{instructions.title}</h2>
            <ol>
              {instructions.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <button className="primary-button" type="button" onClick={() => setShowInstructions(false)}>Entendido</button>
          </section>
        </div>
      )}
    </>
  );
}
