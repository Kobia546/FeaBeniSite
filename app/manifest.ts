import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		id: "/",
		name: "MC2G Église en Ligne",
		short_name: "MC2G",
		description: "Accès rapide à la page de soutien et aux paiements sécurisés MC2G.",
		start_url: "/",
		scope: "/",
		display: "standalone",
		background_color: "#ffffff",
		theme_color: "#267b45",
		lang: "fr",
		icons: [
			{ src: "/pwa-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
			{ src: "/pwa-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
			{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
		],
		shortcuts: [
			{ name: "Faire un don", short_name: "Don", url: "/don#paiement-rapide", icons: [{ src: "/pwa-icon-192.png", sizes: "192x192", type: "image/png" }] },
		],
	};
}