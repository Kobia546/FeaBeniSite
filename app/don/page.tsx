import QrDonationScanner from "./QrDonationScanner";

export const metadata = { title: "Mon offrande | MC2G" };
export const dynamic = "force-dynamic";

export default function DonationPage() {
	return (
		<div className="mc2g-event-donation-page">
			<div className="mc2g-event-donation-content">
				<header className="mc2g-event-donation-heading">
					<h1 style={{ width: "100%", margin: 0, textAlign: "center", color: "#ffd44d", letterSpacing: 2, fontSize: "clamp(1.5rem, 7vw, 2.5rem)", lineHeight: 1.2 }}>
	MON OFFRANDE
</h1>
				</header>
				<QrDonationScanner />
			</div>
		</div>
	);
}