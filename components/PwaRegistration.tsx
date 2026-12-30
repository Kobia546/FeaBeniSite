"use client";

import { useEffect } from "react";
import "../lib/pwa-install-prompt";

export default function PwaRegistration() {
	useEffect(() => {
		if (!("serviceWorker" in navigator)) return;

		const register = () => {
			void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
				console.error("Impossible d’enregistrer le service worker MC2G :", error);
			});
		};

		if (document.readyState === "complete") register();
		else window.addEventListener("load", register, { once: true });
		return () => window.removeEventListener("load", register);
	}, []);

	return null;
}