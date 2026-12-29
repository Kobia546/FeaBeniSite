export const donationMethods = [
	{ value: "orange_money", label: "Orange Money" },
	{ value: "wave", label: "Wave" },
	{ value: "bank_transfer", label: "Virement bancaire SGCI" },
] as const;

export type DonationMethod = (typeof donationMethods)[number]["value"];

export const donationMethodDetails: Record<DonationMethod, { title: string; lines: string[] }> = {
	orange_money: {
		title: "Envoyez votre don par Orange Money",
		lines: ["Numéro : +225 07 48 46 57 89"],
	},
	wave: {
		title: "Envoyez votre don par Wave",
		lines: ["Numéro : +225 07 48 46 57 89"],
	},
	bank_transfer: {
		title: "Coordonnées du virement SGCI",
		lines: [
			"Bénéficiaire : LA MAISON CHARISMATIQUE DE LA 2ÈME GLOIRE",
			"Code compte : CI008",
			"Compte : 01096 00964447885744",
			"IBAN : CI93 CI008 01096 00964447885744",
			"SWIFT / BIC : SGCICIAB",
		],
	},
};