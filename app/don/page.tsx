import QrDonationScanner from "./QrDonationScanner";

export const metadata = { title: "Mon offrande | MC2G" };
export const dynamic = "force-dynamic";

export default function DonationPage() {
	return (
		<div className="mc2g-event-donation-page">
			<div className="mc2g-event-donation-content">
				<header className="mc2g-event-donation-heading">
					<div style={{width: "100%",height: "100%",display: "flex",justifyContent: "center",alignItems: "center"}}>
						<p style={{fontSize: "2rem",textAlign: "center",marginLeft:'35%',marginRight:'auto',alignContent:'center',alignItems:'center'}}>MON OFFRANDE</p>

						
					</div>
				</header>
				<QrDonationScanner />
			</div>
		</div>
	);
}
