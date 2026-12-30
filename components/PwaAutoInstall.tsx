"use client";

import { useEffect, useState } from "react";
import { subscribeToInstallPrompt, type InstallPromptEvent } from "../lib/pwa-install-prompt";

const DISMISSED_KEY = "mc2g-install-banner-dismissed";
type Mode = "ios" | "inapp" | "android" | null;

export default function PwaAutoInstall() {
	const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
	const [mode, setMode] = useState<Mode>(null);
	const [closed, setClosed] = useState(true);

	useEffect(() => {
		const ua = navigator.userAgent;
		const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
		const android = /Android/i.test(ua);
		const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
		if (standalone || (!ios && !android)) return;

		setClosed(window.sessionStorage.getItem(DISMISSED_KEY) === "1");
		setMode(/FBAN|FBAV|Instagram|; wv\)/i.test(ua) ? "inapp" : ios ? "ios" : "android");

		const unsubscribe = subscribeToInstallPrompt(setPromptEvent);
		const onInstalled = () => setClosed(true);
		window.addEventListener("appinstalled", onInstalled);
		return () => {
			unsubscribe();
			window.removeEventListener("appinstalled", onInstalled);
		};
	}, []);

	function close() {
		window.sessionStorage.setItem(DISMISSED_KEY, "1");
		setClosed(true);
	}

	// Le navigateur exige que prompt() soit déclenché par un appui de l'utilisateur.
	async function install() {
		if (!promptEvent) return;
		try {
			await promptEvent.prompt();
			await promptEvent.userChoice;
		} finally {
			close();
		}
	}

	// Android : le premier appui, n'importe où sur la page, ouvre la fenêtre native.
	useEffect(() => {
		if (closed || mode !== "android" || !promptEvent) return;
		const onFirstTap = (event: MouseEvent) => {
			if ((event.target as Element).closest(".mc2g-pwa-install-banner")) return;
			event.preventDefault();
			event.stopPropagation();
			document.removeEventListener("click", onFirstTap, true);
			void install();
		};
		document.addEventListener("click", onFirstTap, true);
		return () => document.removeEventListener("click", onFirstTap, true);
	}, [closed, mode, promptEvent]);

	function openInChrome() {
		const { host, pathname, search } = window.location;
		window.location.href = `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`;
	}

	// Sur Android, attendre que Chrome confirme que l'installation est disponible.
	if (closed || !mode || (mode === "android" && !promptEvent)) return null;

	const isAndroid = /Android/i.test(navigator.userAgent);
	const text = mode === "ios"
		? "Touchez Partager, puis « Sur l’écran d’accueil » et « Ajouter »."
		: mode === "inapp"
			? "Pour installer, ouvrez cette page dans " + (isAndroid ? "Chrome." : "Safari.")
			: "Un seul appui, puis confirmez.";

	return (
		<aside className="mc2g-pwa-install-banner" role="region" aria-label="Installer l’application MC2G">
			<span aria-hidden="true">✦</span>
			<p><strong>Installez l’application MC2G</strong><small>{text}</small></p>
			{mode === "android" && <button className="mc2g-pwa-banner-install" type="button" onClick={install}>Installer</button>}
			{mode === "inapp" && isAndroid && <button className="mc2g-pwa-banner-install" type="button" onClick={openInChrome}>Ouvrir</button>}
			<button className="mc2g-pwa-banner-close" type="button" aria-label="Fermer" onClick={close}>×</button>
		</aside>
	);
}