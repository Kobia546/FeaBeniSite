import Link from "next/link";

const destinationLabels: Record<string, string> = {
  EGLISE: "Église MC2G",
  MINISTERE: "Ministère FEA BENIDEDIEU",
  RADIO: "Radio Bonne Nouvelle",
};

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; amount?: string; destination?: string }>;
}) {
  const params = await searchParams;
  const success = params.status === "success";
  const cancelled = params.status === "cancelled";
  const amount = Number(params.amount);
  const destination = destinationLabels[params.destination || ""] || "MC2G";

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 16px 70px", minHeight: "70vh" }}>
      <section style={{ background: "#fff", border: "1px solid #e3e9f2", borderRadius: 22, padding: "38px 24px", textAlign: "center", boxShadow: "0 12px 32px rgba(13,39,82,.08)" }}>
        <div style={{ width: 82, height: 82, margin: "0 auto 18px", borderRadius: "50%", display: "grid", placeItems: "center", background: success ? "#eaf7ef" : cancelled ? "#fff1ef" : "#fff6d9", color: success ? "#18854a" : cancelled ? "#a62b22" : "#9a6b00", fontSize: 42, fontWeight: 900 }}>
          {success ? "✓" : cancelled ? "×" : "•"}
        </div>

        <p style={{ color: success ? "#18854a" : "#9a6b00", fontSize: 11, fontWeight: 900, letterSpacing: 1.8, margin: "0 0 8px" }}>
          {success ? "PAIEMENT SOUMIS" : cancelled ? "PAIEMENT ANNULÉ" : "INFORMATION"}
        </p>
        <h1 style={{ color: "#10234e", fontSize: "clamp(25px,5vw,34px)", margin: "0 0 12px" }}>
          {success ? "Merci pour votre offrande" : cancelled ? "Votre paiement n’a pas été finalisé" : "Votre paiement est en cours de traitement"}
        </h1>

        {success ? (
          <>
            <p style={{ color: "#687992", lineHeight: 1.75, maxWidth: 520, margin: "0 auto 16px" }}>
              Votre transaction a été reçue par la page de paiement. Votre don reste <strong>en attente de vérification</strong> jusqu’à confirmation officielle.
            </p>
            {Number.isFinite(amount) && amount > 0 && (
              <div style={{ maxWidth: 430, margin: "18px auto", background: "#f4f7fc", border: "1px solid #dde7f3", borderRadius: 14, padding: 14 }}>
                <strong style={{ display: "block", color: "#10234e", fontSize: 20 }}>{amount.toLocaleString("fr-FR")} FCFA</strong>
                <span style={{ color: "#687992", fontSize: 13 }}>{destination}</span>
              </div>
            )}
          </>
        ) : cancelled ? (
          <p style={{ color: "#687992", lineHeight: 1.75, maxWidth: 520, margin: "0 auto 16px" }}>
            Aucun montant ne doit être considéré comme payé. Vous pouvez reprendre la procédure quand vous êtes prêt.
          </p>
        ) : (
          <p style={{ color: "#687992", lineHeight: 1.75, maxWidth: 520, margin: "0 auto 16px" }}>
            Ne fermez pas cette page si Jeko vous demande encore une confirmation. Un paiement réel peut prendre quelques instants avant validation.
          </p>
        )}

        <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
          <Link href="/don" style={{ minWidth: 180, background: "#0b3475", color: "#fff", borderRadius: 10, padding: "13px 18px", fontWeight: 900 }}>
            Retourner aux dons
          </Link>
          <Link href="/" style={{ minWidth: 180, background: "#fff", color: "#263b5d", border: "1px solid #d8e0ec", borderRadius: 10, padding: "13px 18px", fontWeight: 900 }}>
            Retour à l’accueil
          </Link>
        </div>
      </section>
    </main>
  );
}
