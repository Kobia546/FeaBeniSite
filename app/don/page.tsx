import PwaInstallButton from "../../components/PwaInstallButton";
import QrDonationScanner from "./QrDonationScanner";

export const metadata = { title: "Mon offrande | MC2G" };
export const dynamic = "force-dynamic";

export default function DonationPage() {
	return (
		<div className="mc2g-event-donation-page">
			<div className="mc2g-event-donation-content">
				<header className="mc2g-event-donation-heading">
					<div>
						<p>SOUTENIR LA VISION MC2G</p>
						<h1>Mon offrande</h1>
						<span>Votre générosité contribue à soutenir les actions, les œuvres et la mission de la Maison Charismatique de la 2nde Gloire.</span>
					</div>
					<PwaInstallButton />
				</header>
				<QrDonationScanner />
			</div>
		</div>
	);
}
