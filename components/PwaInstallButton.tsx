"use client";

import { useEffect, useRef, useState } from "react";
import { getInstallPrompt, subscribeToInstallPrompt, type InstallPromptEvent } from "../lib/pwa-install-prompt";

export default function PwaInstallButton() {
	const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
	const installPromptRef = useRef<InstallPromptEvent | null>(null);
	const [showHelp, setShowHelp] = useState(false);
	const [showBanner, setShowBanner] = useState(false);
	const [instructions, setInstructions] = useState("Ouvrez le menu de votre navigateur, puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». ");
	const [installed, setInstalled] = useState(false);

	useEffect(() => {
		const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
		setInstalled(isStandalone);
		const unsubscribe = subscribeToInstallPrompt((event) => {
			installPromptRef.current = event;
			setInstallPrompt(event);
		});
		const dismissed = window.sessionStorage.getItem("mc2g-install-banner-dismissed") === "1";
		const bannerTimer = window.setTimeout(() => {
			if (!isStandalone && !dismissed) setShowBanner(true);
		}, 1100);

		const onAppInstalled = () => {
			setInstalled(true);
			setShowBanner(false);
			installPromptRef.current = null;
			setInstallPrompt(null);
		};

		window.addEventListener("appinstalled", onAppInstalled);
		return () => {
			window.clearTimeout(bannerTimer);
			unsubscribe();
			window.removeEventListener("appinstalled", onAppInstalled);
		};
	}, []);

	async function install() {
		const promptEvent = installPromptRef.current || installPrompt || getInstallPrompt();
		if (promptEvent) {
			try {
				await promptEvent.prompt();
				const choice = await promptEvent.userChoice;
				if (choice.outcome === "accepted") {
					setInstalled(true);
					setShowBanner(false);
				}
			} catch {
				showInstallHelp();
			} finally {
				installPromptRef.current = null;
				setInstallPrompt(null);
			}
			return;
		}
		if (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
			setInstructions("Sur iPhone ou iPad, Safari ne permet pas à un site d’ouvrir directement la fenêtre d’installation. Touchez Partager, puis « Sur l’écran d’accueil » et « Ajouter ». ");
			setShowHelp(true);
			return;
		}
		showInstallHelp();
	}

	function showInstallHelp() {
		const userAgent = navigator.userAgent;
		if (/iPhone|iPad|iPod/i.test(userAgent)) {
			setInstructions("Sur iPhone ou iPad : ouvrez cette page dans Safari, touchez le bouton Partager, puis « Sur l’écran d’accueil » et « Ajouter ». ");
		} else if (/Android/i.test(userAgent)) {
			setInstructions("Sur Android : ouvrez le menu ⋮ de Chrome, puis touchez « Installer l’application » ou « Ajouter à l’écran d’accueil ». ");
		} else {
			setInstructions("Dans Chrome ou Edge, utilisez l’icône Installer dans la barre d’adresse. Vous pouvez aussi ouvrir le menu du navigateur et choisir « Installer l’application ». ");
		}
		setShowHelp(true);
	}

	function dismissBanner() {
		window.sessionStorage.setItem("mc2g-install-banner-dismissed", "1");
		setShowBanner(false);
	}

	if (installed) return null;

	return (
		<>
			{showBanner && (
				<aside className="mc2g-pwa-install-banner" role="region" aria-label="Installer l’application MC2G">
					<span aria-hidden="true">✦</span>
					<p><strong>Accédez à MC2G plus facilement</strong><small>Ajoutez l’application à votre écran d’accueil.</small></p>
					<button className="mc2g-pwa-banner-install" type="button" onClick={install}>Installer</button>
					<button className="mc2g-pwa-banner-close" type="button" aria-label="Fermer la suggestion d’installation" onClick={dismissBanner}>×</button>
				</aside>
			)}
			<button className="mc2g-pwa-install-button" type="button" onClick={install}>
				Installer l’application
			</button>
			{showHelp && (
				<div className="mc2g-pwa-help-backdrop" onClick={() => setShowHelp(false)}>
					<section className="mc2g-pwa-help-dialog" role="dialog" aria-modal="true" aria-labelledby="mc2g-pwa-help-title" onClick={(event) => event.stopPropagation()}>
						<button className="mc2g-pwa-help-close" type="button" aria-label="Fermer" onClick={() => setShowHelp(false)}>×</button>
						<h2 id="mc2g-pwa-help-title">Ajouter MC2G à votre écran</h2>
						<p>{instructions}</p>
						<p>L’installation est gratuite. Le navigateur vous demandera de confirmer.</p>
					</section>
				</div>
			)}
		</>
	);
}
