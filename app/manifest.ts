import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		id: "/",
		name: "MC2G Église en Ligne",
		short_name: "Soutien MC2G",
		description: "Accès rapide à la page de soutien et aux paiements sécurisés MC2G.",
		start_url: "/",
		scope: "/",
		display: "standalone",
		background_color: "#f4f7fc",
		theme_color: "#10234e",
		lang: "fr",
		icons: [
			{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
		],
		shortcuts: [
			{ name: "Faire un don", short_name: "Don", url: "/don#paiement-rapide", icons: [{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml" }] },
		],
	};
}