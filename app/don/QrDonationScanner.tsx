"use client";

import type { Html5Qrcode } from "html5-qrcode";
import { useEffect, useState } from "react";

type DonationSection = "EGLISE" | "MINISTERE" | "RADIO";
const sectionLabels: Record<DonationSection, string> = {
  EGLISE: "Église MC2G",
  MINISTERE: "Ministère FEA BENIDEDIEU",
  RADIO: "Radio Bonne Nouvelle",
};

export default function QrDonationScanner() {
  const [scanning, setScanning] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [section, setSection] = useState<DonationSection | null>(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!scanning) return;
    let disposed = false;
    let scanner: Html5Qrcode | undefined;
    let handled = false;

    void (async () => {
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
        if (disposed) return;
        scanner = new Html5Qrcode("mc2g-donation-qr-reader", {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            if (disposed || handled) return;
            handled = true;
            setScanning(false);
            setMessage("Vérification du QR code…");
            void resolveQr(decodedText);
          },
          () => undefined,
        );
      } catch {
        if (!disposed) {
          setMessage("Caméra indisponible. Autorisez son accès et vérifiez que le site est ouvert en HTTPS.");
          setScanning(false);
        }
      }
    })();

    return () => {
      disposed = true;
      if (scanner?.isScanning) {
        void scanner.stop().then(() => scanner?.clear()).catch(() => undefined);
      } else {
        scanner?.clear();
      }
    };
  }, [scanning]);

  async function resolveQr(value: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/donations/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve", qrCode: value }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Ce QR code n’est pas reconnu.");
      setQrCode(value);
      setSection(result.section as DonationSection);
      setMessage("");
    } catch (error) {
      setQrCode("");
      setSection(null);
      setMessage(error instanceof Error ? error.message : "Impossible de vérifier ce QR code.");
    } finally {
      setBusy(false);
    }
  }

  async function startPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!Number.isSafeInteger(parsedAmount) || parsedAmount < 100 || parsedAmount > 1_000_000_000) {
      setMessage("Saisissez un montant entier entre 100 et 1 000 000 000 FCFA.");
      return;
    }

    setBusy(true);
    setMessage("Création sécurisée du paiement…");
    try {
      const response = await fetch("/api/donations/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "checkout", qrCode, amount: parsedAmount }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Le paiement n’a pas pu être préparé.");
      window.location.assign(result.paymentUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Le paiement n’a pas pu être préparé.");
      setBusy(false);
    }
  }

  function reset() {
    setQrCode("");
    setSection(null);
    setAmount("");
    setMessage("");
  }

  return (
    <section style={{ background: "#fff", border: "1px solid #e3e9f2", borderRadius: 18, padding: 24, marginTop: 20 }}>
      <p style={{ color: "#d08b24", fontSize: 11, fontWeight: 900, letterSpacing: 1.6, margin: "0 0 8px" }}>PAIEMENT SÉCURISÉ</p>
      <h2 style={{ color: "#10234e", fontSize: 22, fontWeight: 900, margin: "0 0 8px" }}>Payer en scannant un QR officiel</h2>
      <p style={{ color: "#66758e", lineHeight: 1.65, marginTop: 0 }}>
        Scannez le QR de l’Église, du Ministère ou de la Radio, saisissez le montant puis continuez vers le même paiement sécurisé que dans l’application. Wave et les autres moyens disponibles s’afficheront sur la page de paiement.
      </p>

      {!section && !scanning && (
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", background: "linear-gradient(135deg, #f3f7fd 0%, #edf5f2 100%)", border: "1px solid #dde7f3", borderRadius: 16, padding: 16, maxWidth: 620 }}>
          <div style={{ width: 76, height: 76, flex: "0 0 76px", display: "grid", placeItems: "center", borderRadius: 18, background: "#102d68", boxShadow: "0 10px 24px rgba(16,45,104,.16)" }}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="6" y="12" width="36" height="27" rx="6" fill="#fff" />
              <path d="M17 12l3-5h8l3 5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="25.5" r="9" fill="#dfeafa" />
              <circle cx="24" cy="25.5" r="5.5" fill="#102d68" />
              <circle cx="36" cy="17" r="2" fill="#dca33d" />
            </svg>
          </div>
          <div style={{ flex: "1 1 260px" }}>
            <strong style={{ display: "block", color: "#10234e", fontSize: 15, marginBottom: 5 }}>Prêt à scanner ?</strong>
            <span style={{ display: "block", color: "#687994", fontSize: 13, lineHeight: 1.55, marginBottom: 10 }}>Placez le QR officiel devant la caméra.</span>
            <button type="button" disabled={busy} onClick={() => { setMessage(""); setScanning(true); }} style={{ ...primaryButton, display: "flex", alignItems: "center", gap: 8, opacity: busy ? 0.65 : 1 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="6" width="18" height="13" rx="3" stroke="currentColor" strokeWidth="2" />
                <path d="M8 6l1.5-2h5L16 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="12.5" r="3.5" stroke="currentColor" strokeWidth="2" />
              </svg>
              Ouvrir la caméra et scanner
            </button>
          </div>
        </div>
      )}
      {scanning && (
        <div style={{ maxWidth: 420 }}>
          <div style={{ position: "relative", background: "#10234e", border: "6px solid #10234e", borderRadius: 18, padding: 3, boxShadow: "0 14px 34px rgba(16,35,78,.18)", overflow: "hidden" }}>
            <div id="mc2g-donation-qr-reader" style={{ width: "100%", minHeight: 300, overflow: "hidden", borderRadius: 12, background: "#08182f" }} />
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 220, height: 220, transform: "translate(-50%, -50%)", border: "3px solid rgba(255,255,255,.92)", borderRadius: 18, boxShadow: "0 0 0 9999px rgba(8,24,47,.22)", pointerEvents: "none" }}>
              <span style={{ position: "absolute", left: -3, top: -3, width: 48, height: 48, borderLeft: "5px solid #f2c46d", borderTop: "5px solid #f2c46d", borderRadius: 14 }} />
              <span style={{ position: "absolute", right: -3, bottom: -3, width: 48, height: 48, borderRight: "5px solid #f2c46d", borderBottom: "5px solid #f2c46d", borderRadius: 14 }} />
            </div>
          </div>
          <p style={{ color: "#66758e", textAlign: "center", fontSize: 13, margin: "10px 0" }}>Cadrez entièrement le QR officiel dans le cadre.</p>
          <button type="button" onClick={() => setScanning(false)} style={secondaryButton}>Annuler le scan</button>
        </div>
      )}
      {section && (
        <form onSubmit={startPayment} style={{ display: "grid", gap: 13, maxWidth: 620 }}>
          <div style={{ background: "#eef5ff", borderRadius: 12, color: "#173e75", fontWeight: 800, padding: 13 }}>
            QR reconnu : {sectionLabels[section]}
          </div>
          <label style={{ display: "grid", gap: 7, color: "#263b5d", fontSize: 13, fontWeight: 800 }}>
            Montant (FCFA)
            <input type="number" min="100" max="1000000000" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Ex. : 10 000" style={inputStyle} />
          </label>
          <div className="qr-payment-details" aria-live="polite">
            <strong>Wave et les moyens de paiement en ligne</strong>
            <span>Le choix du moyen se fera sur la page de paiement sécurisée, après avoir continué.</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="submit" disabled={busy} style={{ ...primaryButton, opacity: busy ? 0.65 : 1 }}>
              {busy ? "Veuillez patienter…" : "Continuer vers le paiement →"}
            </button>
            <button type="button" disabled={busy} onClick={reset} style={secondaryButton}>Scanner un autre QR</button>
          </div>
        </form>
      )}
      {message && <p role="status" aria-live="polite" style={{ color: message.includes("n’est pas reconnu") || message.includes("indisponible") ? "#a32920" : "#425574", fontSize: 13, marginBottom: 0 }}>{message}</p>}
      <p style={{ color: "#718099", fontSize: 12, lineHeight: 1.55, marginBottom: 0, marginTop: 15 }}>
        Le paiement ouvre une page sécurisée où vous pourrez choisir Wave ou un autre moyen proposé. La caméra nécessite une connexion HTTPS.
      </p>
    </section>
  );
}

const primaryButton: React.CSSProperties = {
  background: "#0b3475", border: 0, borderRadius: 10, color: "#fff", cursor: "pointer", fontWeight: 900, padding: "13px 18px",
};
const secondaryButton: React.CSSProperties = {
  background: "#fff", border: "1px solid #d8e0ec", borderRadius: 10, color: "#263b5d", cursor: "pointer", fontWeight: 800, padding: "12px 15px",
};
const inputStyle: React.CSSProperties = {
  background: "#fff", border: "1px solid #d8e0ec", borderRadius: 9, color: "#172b4d", font: "inherit", padding: 12, width: "100%",
};
