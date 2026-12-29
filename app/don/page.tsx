import { donationMethods } from "@/lib/donation-methods";
import { createClient } from "@/lib/supabase/server";
import { declareDonation } from "./actions";
import QrDonationScanner from "./QrDonationScanner";

export const metadata = { title: "Mon offrande | MC2G" };
export const dynamic = "force-dynamic";

export default async function DonationPage({
	searchParams,
}: {
	searchParams: Promise<{
		envoye?: string;
		erreur?: string;
		affectation?: string;
		moyen?: string;
		montant?: string;
		purpose?: string;
	}>;
}) {
	const params = await searchParams;
	const selectedPurpose = ["Ministère", "Église", "Radio"].includes(
		params.affectation || ""
	)
		? params.affectation!
		: "";
	const selectedMethod = donationMethods.find((method) => method.value === params.moyen)?.value || "";
	const parsedAmount = Number(params.montant);
	const selectedAmount = Number.isSafeInteger(parsedAmount) && parsedAmount >= 1 && parsedAmount <= 1_000_000_000 ? parsedAmount : undefined;
	const allowedPurposes = ["Église MC2G", "Ministère FEA BENIDEDIEU", "Radio Bonne Nouvelle"];
	const selectedDonationPurpose = params.purpose && allowedPurposes.some((purpose) => params.purpose === `Don par QR — ${purpose}`)
		? params.purpose
		: selectedPurpose;
	const declarationQuery = new URLSearchParams();
	if (selectedPurpose) declarationQuery.set("affectation", selectedPurpose);
	if (selectedMethod) declarationQuery.set("moyen", selectedMethod);
	if (selectedAmount) declarationQuery.set("montant", String(selectedAmount));
	if (selectedDonationPurpose.startsWith("Don par QR — ")) declarationQuery.set("purpose", selectedDonationPurpose);
	const declarationPath = `/don${declarationQuery.size ? `?${declarationQuery.toString()}` : ""}#declaration-don`;
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();
	const { data: profile } = user
		? await supabase
				.from("profiles")
				.select("full_name")
				.eq("id", user.id)
				.maybeSingle()
		: { data: null };
	const { data: donations } = user
		? await supabase
				.from("church_donations")
				.select(
					"id,amount,currency,payment_method,status,donation_date,created_at"
				)
				.eq("donor_id", user.id)
				.order("created_at", { ascending: false })
				.limit(10)
		: { data: [] };
	const money = (amount: number) =>
		new Intl.NumberFormat("fr-FR", {
			style: "currency",
			currency: "XOF",
			maximumFractionDigits: 0,
		}).format(amount);
	const statusLabel: Record<string, string> = {
		pending: "En attente de vérification",
		verified: "Don vérifié",
		rejected: "Non confirmé",
	};
	return (
		<main
			style={{
				background: "#f4f7fc",
				minHeight: "70vh",
				padding: "42px 18px 64px",
			}}
		>
			<div style={{ maxWidth: 980, margin: "0 auto" }}>
				<header
					style={{
						background: "linear-gradient(120deg,#071b49,#16478b)",
						color: "#fff",
						padding: "clamp(25px,5vw,48px)",
						borderRadius: 22,
					}}
				>
					<p
						style={{
							color: "#ffd44d",
							fontWeight: 900,
							letterSpacing: 2,
							fontSize: 11,
						}}
					>
						SOUTENIR LA VISION MC2G
					</p>
					<h1
						style={{
							fontSize: "clamp(30px,5vw,44px)",
							fontWeight: 900,
							margin: "8px 0",
						}}
					>
						Mon offrande
					</h1>
					<p
						style={{
							maxWidth: 680,
							color: "#e1eafb",
							lineHeight: 1.7,
						}}
					>
						Votre générosité contribue à soutenir les actions, les œuvres et la
						mission de la Maison Charismatique de la 2nde Gloire.
					</p>
				</header>
				<QrDonationScanner />
				<section
					style={{
						background: "#fff",
						border: "1px solid #e3e9f2",
						borderRadius: 18,
						padding: 24,
						marginTop: 20,
					}}
				>
					<h2
						style={{
							fontSize: 21,
							color: "#10234e",
							fontWeight: 900,
						}}
					>
						Comment effectuer votre don
					</h2>
					<p
						style={{
							color: "#66758e",
							lineHeight: 1.7,
						}}
					>
						Effectuez votre transfert avec l’un des moyens officiels ci-dessous,
						puis déclarez votre don afin que l’équipe puisse le vérifier.
					</p>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
							gap: 14,
							margin: "18px 0",
						}}
					>
						<article
							style={{
								border: "1px solid #e3e9f2",
								borderRadius: 15,
								padding: 18,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: 12,
							}}
						>
							<div
								role="img"
								aria-label="Logo Orange Money"
								style={{
									height: 76,
									display: "flex",
									alignItems: "center",
									gap: 10,
								}}
							>
								<svg
									viewBox="0 0 80 64"
									width="80"
									height="64"
									aria-hidden="true"
								>
									<path
										d="M9 50 43 16M12 16h31v31"
										fill="none"
										stroke="#111"
										strokeWidth="12"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
									<path
										d="M48 50 72 26M48 26v24h24"
										fill="none"
										stroke="#ff7900"
										strokeWidth="12"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
								<span
									style={{
										fontSize: 22,
										fontWeight: 900,
										lineHeight: 1.02,
										color: "#111",
									}}
								>
									Orange
									<br />
									Money
								</span>
							</div>
							<strong style={{ color: "#e87513", fontSize: 19 }}>
								+225 07 48 46 57 89
							</strong>
							<span style={{ fontSize: 12, color: "#66758e" }}>
								Paiement par Orange Money
							</span>
						</article>
						<article
							style={{
								border: "1px solid #e3e9f2",
								borderRadius: 15,
								padding: 18,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: 12,
							}}
						>
							<div
								role="img"
								aria-label="Logo Wave"
								style={{
									height: 76,
									display: "flex",
									alignItems: "center",
									gap: 12,
								}}
							>
								<svg
									viewBox="0 0 72 72"
									width="72"
									height="72"
									aria-hidden="true"
								>
									<rect width="72" height="72" rx="16" fill="#19b9e8" />
									<path
										d="M23 53c-8-8-10-20-5-29 4-8 13-12 21-9 9 3 13 12 13 24v14H23Z"
										fill="#050505"
									/>
									<ellipse cx="33" cy="31" rx="3" ry="4" fill="#fff" />
									<ellipse cx="45" cy="31" rx="3" ry="4" fill="#fff" />
									<path
										d="M34 38q7 7 14 0"
										stroke="#f58220"
										strokeWidth="4"
										strokeLinecap="round"
										fill="none"
									/>
									<ellipse cx="38" cy="51" rx="7" ry="10" fill="#fff" />
								</svg>
								<span
									style={{
										fontSize: 34,
										fontWeight: 900,
										color: "#19b9e8",
										letterSpacing: -1,
									}}
								>
									wave
								</span>
							</div>
							<strong style={{ color: "#168bd0", fontSize: 19 }}>
								+225 07 48 46 57 89
							</strong>
							<span style={{ fontSize: 12, color: "#66758e" }}>
								Paiement par Wave
							</span>
						</article>
						<article
							style={{
								border: "1px solid #e3e9f2",
								borderRadius: 15,
								padding: 18,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: 12,
							}}
						>
							<div
								role="img"
								aria-label="Logo Société Générale"
								style={{
									height: 76,
									display: "flex",
									alignItems: "center",
									gap: 12,
								}}
							>
								<svg
									viewBox="0 0 76 64"
									width="76"
									height="64"
									aria-hidden="true"
								>
									<rect
										x="2"
										y="2"
										width="72"
										height="60"
										rx="3"
										fill="#e60028"
									/>
									<rect x="2" y="32" width="72" height="30" fill="#111" />
									<rect x="13" y="28" width="50" height="9" fill="#fff" />
								</svg>
								<span
									style={{
										fontSize: 21,
										fontWeight: 900,
										lineHeight: 1.05,
										color: "#111",
									}}
								>
									Société
									<br />
									Générale
								</span>
							</div>
							<strong style={{ color: "#10234e", fontSize: 16 }}>
								VIREMENT BANCAIRE SGCI
							</strong>
							<div
								style={{
									width: "100%",
									display: "grid",
									gap: 10,
									textAlign: "left",
									background: "#f5f7fb",
									border: "1px solid #dce4ef",
									borderRadius: 12,
									padding: 14,
									color: "#172b4d",
									fontSize: 13,
									lineHeight: 1.5,
								}}
							>
								<div>
									<span
										style={{
											display: "block",
											fontSize: 11,
											fontWeight: 800,
											color: "#66758e",
											textTransform: "uppercase",
										}}
									>
										Code compte
									</span>
									<strong>CI008</strong>
								</div>
								<div>
									<span
										style={{
											display: "block",
											fontSize: 11,
											fontWeight: 800,
											color: "#66758e",
											textTransform: "uppercase",
										}}
									>
										Numéro de compte
									</span>
									<strong
										style={{
											fontSize: 15,
											overflowWrap: "anywhere",
										}}
									>
										01096 00964447885744
									</strong>
								</div>
								<div>
									<span
										style={{
											display: "block",
											fontSize: 11,
											fontWeight: 800,
											color: "#66758e",
											textTransform: "uppercase",
										}}
									>
										IBAN
									</span>
									<strong
										style={{
											fontSize: 14,
											overflowWrap: "anywhere",
										}}
									>
										CI93 CI008 01096 00964447885744
									</strong>
								</div>
								<div>
									<span
										style={{
											display: "block",
											fontSize: 11,
											fontWeight: 800,
											color: "#66758e",
											textTransform: "uppercase",
										}}
									>
										Code SWIFT / BIC
									</span>
									<strong>SGCICIAB</strong>
								</div>
								<div>
									<span
										style={{
											display: "block",
											fontSize: 11,
											fontWeight: 800,
											color: "#66758e",
											textTransform: "uppercase",
										}}
									>
										Bénéficiaire
									</span>
									<strong>
										LA MAISON CHARISMATIQUE DE LA 2ÈME GLOIRE
									</strong>
								</div>
							</div>
							<span
								style={{
									fontSize: 12,
									color: "#66758e",
									textAlign: "center",
								}}
							>
								Veuillez indiquer le nom de l’église comme bénéficiaire du
								virement.
							</span>
						</article>
					</div>
					<p
						style={{
							fontSize: 13,
							color: "#9a5b0b",
							background: "#fff8e7",
							padding: 13,
							borderRadius: 10,
						}}
					>
						Une déclaration n’est pas une preuve de paiement. Votre don reste « en
						attente » jusqu’à sa vérification par l’administration.
					</p>
				</section>
				{params.envoye === "1" && (
					<p
						role="status"
						style={{
							background: "#e9f8ef",
							padding: 15,
							borderRadius: 12,
							color: "#176b3a",
							marginTop: 18,
						}}
					>
						Votre déclaration a été enregistrée. Elle sera vérifiée par l’équipe
						autorisée.
					</p>
				)}
				{params.erreur && (
					<p
						role="alert"
						style={{
							background: "#fff0ef",
							padding: 15,
							borderRadius: 12,
							color: "#a32920",
							marginTop: 18,
						}}
					>
						La déclaration n’a pas pu être enregistrée. Vérifiez les champs puis
						réessayez.
					</p>
				)}
				{!user ? (
					<section
						id="declaration-don"
						style={{
							background: "#fff",
							padding: 24,
							borderRadius: 18,
							marginTop: 20,
						}}
					>
						<h2
							style={{
								fontSize: 21,
								color: "#10234e",
								fontWeight: 900,
							}}
						>
							Déclarer un don
						</h2>
						<p style={{ color: "#66758e" }}>
							Connectez-vous à votre espace membre pour enregistrer votre
							déclaration et suivre sa vérification.
						</p>
						<a
							href={
								"/connexion?next=" +
								encodeURIComponent(declarationPath)
							}
							style={{
								display: "inline-block",
								background: "#0b3475",
								color: "#fff",
								padding: "12px 20px",
								borderRadius: 10,
								fontWeight: 800,
								textDecoration: "none",
							}}
						>
							Se connecter →
						</a>
					</section>
				) : (
					<section
						id="declaration-don"
						style={{
							background: "#fff",
							padding: 24,
							borderRadius: 18,
							marginTop: 20,
						}}
					>
						<h2
							style={{
								fontSize: 21,
								color: "#10234e",
								fontWeight: 900,
							}}
						>
							Déclarer mon don
						</h2>
						<form
							action={declareDonation}
							id="declaration-don-form"
							style={{
								display: "grid",
								gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
								gap: 15,
								marginTop: 18,
							}}
						>
							<label style={label}>
								Nom et prénoms
								<input
									name="donor_name"
									defaultValue={
										profile?.full_name || user.user_metadata?.full_name || ""
									}
									required
									maxLength={120}
									style={field}
								/>
							</label>
							<label style={label}>
								Montant (FCFA)
								<input
									name="amount"
									type="number"
									min="1"
									max="1000000000"
									step="1"
									required
									defaultValue={selectedAmount}
									placeholder="Ex. : 10000"
									style={field}
								/>
							</label>
							<label style={label}>
								Moyen utilisé
								<select
									name="payment_method"
									required
									defaultValue={selectedMethod}
									style={field}
								>
									<option value="" disabled>
										Choisir un moyen
									</option>
									{donationMethods.map((m) => (
										<option value={m.value} key={m.value}>
											{m.label}
										</option>
									))}
								</select>
							</label>
							<label style={label}>
								Date du don
								<input
									name="donation_date"
									type="date"
									required
									defaultValue={new Date().toISOString().slice(0, 10)}
									style={field}
								/>
							</label>
							<label style={label}>
								Référence de transaction (facultatif)
								<input
									name="payment_reference"
									maxLength={120}
									placeholder="Référence fournie par l’opérateur"
									style={field}
								/>
							</label>
							<label style={label}>
								Affectation du don (facultatif)
								<input
									name="purpose"
									maxLength={240}
									defaultValue={selectedDonationPurpose}
									placeholder="Ex. : offrande, œuvre, projet…"
									style={field}
								/>
							</label>
							<div style={{ gridColumn: "1 / -1" }}>
								<button
									type="submit"
									style={{
										background: "#0b3475",
										color: "#fff",
										padding: "13px 22px",
										border: 0,
										borderRadius: 10,
										fontWeight: 900,
										cursor: "pointer",
									}}
								>
									Envoyer ma déclaration
								</button>
							</div>
						</form>
					</section>
				)}
				{user && (
					<section style={{ marginTop: 26 }}>
						<h2
							style={{
								fontSize: 22,
								color: "#10234e",
								fontWeight: 900,
							}}
						>
							Mes dernières déclarations
						</h2>
						{donations?.length ? (
							<div
								style={{
									display: "grid",
									gap: 10,
									marginTop: 12,
								}}
							>
								{donations.map((d: any) => (
									<article
										key={d.id}
										style={{
											background: "#fff",
											border: "1px solid #e3e9f2",
											borderRadius: 13,
											padding: 16,
											display: "flex",
											justifyContent: "space-between",
											gap: 12,
											flexWrap: "wrap",
										}}
									>
										<div>
											<strong
												style={{ color: "#10234e" }}
											>{`${money(Number(d.amount))}`}</strong>
											<p
												style={{
													margin: "5px 0 0",
													color: "#718099",
													fontSize: 12,
												}}
											>{`${donationMethods.find(
												(m) => m.value === d.payment_method
											)?.label ||
											  (d.payment_method === "jeko"
													? "Jeko (QR)"
													: d.payment_method)} · ${new Date(
												d.donation_date + "T12:00:00"
											).toLocaleDateString("fr-FR")}`}</p>
										</div>
										<span
											style={{
												fontSize: 12,
												fontWeight: 800,
												color:
													d.status === "verified"
														? "#16834a"
														: d.status === "rejected"
														? "#a32920"
														: "#9a5b0b",
											}}
										>
											{statusLabel[d.status] || d.status}
										</span>
									</article>
								))}
							</div>
						) : (
							<p style={{ color: "#718099" }}>
								Aucune déclaration pour le moment.
							</p>
						)}
					</section>
				)}
			</div>
		</main>
	);
}
const label: React.CSSProperties = {
	display: "grid",
	gap: 7,
	fontSize: 13,
	fontWeight: 800,
	color: "#263b5d",
};
const field: React.CSSProperties = {
	width: "100%",
	padding: "12px",
	border: "1px solid #d8e0ec",
	borderRadius: 9,
	color: "#172b4d",
	background: "#fff",
	font: "inherit",
};
