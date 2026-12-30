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
						<p>Mon offrande</p>

						
					</div>
					<PwaInstallButton />
				</header>
				<QrDonationScanner />
			</div>
		</div>
	);
}
