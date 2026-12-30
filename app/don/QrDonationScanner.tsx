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
  const [directChoiceOpen, setDirectChoiceOpen] = useState(false);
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
        body: JSON.stringify(qrCode
          ? { action: "checkout", qrCode, amount: parsedAmount }
          : { action: "checkout", section, amount: parsedAmount }),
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
    setDirectChoiceOpen(false);
  }

  return (
    <section id="paiement-rapide" style={{ background: "#fff", border: "1px solid #e3e9f2", borderRadius: 18, padding: 20, marginTop: 20}}>
      <p style={{ color: "#d08b24", fontSize: 11, fontWeight: 900, letterSpacing: 1.6, margin: "0 0 8px" }}>PAIEMENT SÉCURISÉ</p>
      <h2 style={{ color: "#10234e", fontSize: 22, fontWeight: 900, margin: "0 0 8px" }}>Payer en scannant un QR officiel</h2>
      <p style={{ color: "#66758e", lineHeight: 1.65, marginTop: 0 }}>
        Scannez le QR de l’Église, du Ministère ou de la Radio, saisissez le montant puis continuez vers le même paiement sécurisé que dans l’application. Wave et les autres moyens disponibles s’afficheront sur la page de paiement.
      </p>

      {!section && !scanning && (
        <div>
          <button
            type="button"
            disabled={busy}
            onClick={() => { setDirectChoiceOpen(false); setMessage(""); setScanning(true); }}
            aria-label="Scanner un QR code avec la caméra"
            style={{ width: "100%", maxWidth: 200, maxHeight: 280, border: 0, borderRadius: 22, background: "linear-gradient(145deg, #102d68 0%, #1d4e99 58%, #0a1f4e 100%)", color: "#fff", cursor: "pointer", display: "grid", placeItems: "center", padding: 24, boxShadow: "0 18px 38px rgba(16,45,104,.20)", opacity: busy ? 0.65 : 1, marginLeft: "auto", marginRight: "auto" }}
          >
            <span style={{ display: "grid", justifyItems: "center", gap: 14 }}>
              <span style={{ width: 150, height: 150, display: "grid", placeItems: "center", borderRadius: 28, background: "rgba(255,255,255,.10)", border: "1px solid rgba(255,255,255,.22)", boxShadow: "inset 0 0 30px rgba(255,255,255,.05)" }}>
                <svg width="118" height="118" viewBox="0 0 118 118" fill="none" aria-hidden="true">
                  <path d="M34 20H20v14M84 20h14v14M34 98H20V84M84 98h14V84" stroke="#f4c96b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="43" y="43" width="32" height="32" rx="7" stroke="#fff" strokeWidth="5" />
                  <circle cx="59" cy="59" r="7" fill="#fff" />
                  <path d="M59 31v5M59 82v5M31 59h5M82 59h5" stroke="#dfeafa" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
              <strong style={{ fontSize: 18, letterSpacing: 2.5, textTransform: "uppercase" }}>Scanner</strong>
              <span style={{ color: "#dfe8f8", fontSize: 15 }}> Touchez pour ouvrir la caméra</span>
            </span>
          </button>

          <div style={{ maxWidth: 620, marginTop: 18, paddingTop: 16, borderTop: "1px solid #e4eaf3", textAlign: "center",marginLeft: "auto", marginRight: "auto" }}>
            <p style={{ color: "#687992", fontSize: 13, margin: "0 0 11px" }}>Vous ne souhaitez pas scanner ?</p>
            <button type="button" onClick={() => { setMessage(""); setDirectChoiceOpen((open) => !open); }} style={{ ...primaryButton, width: "100%", maxWidth: 320 }}>
              Faire son offrande
            </button>
          </div>

          {directChoiceOpen && (
            <div style={{ maxWidth: 620, marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10,marginLeft: "auto", marginRight: "auto" }}>
              {(["EGLISE", "MINISTERE", "RADIO"] as DonationSection[]).map((choice) => (
                <button key={choice} type="button" onClick={() => { setQrCode(""); setSection(choice); setDirectChoiceOpen(false); setMessage(""); setAmount(""); }} style={{ minHeight: 92, border: "1px solid #dce5f2", borderRadius: 14, background: choice === "RADIO" ? "#f1f7ff" : choice === "MINISTERE" ? "#fff8e8" : "#eef4ff", color: "#10234e", cursor: "pointer", fontWeight: 900, padding: 10, lineHeight: 1.35 }}>
                  {choice === "EGLISE" ? "Église" : choice === "MINISTERE" ? "Ministère" : "Radio"}
                </button>
              ))}
            </div>
          )}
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
          <div style={{ background: "#eef5ff", borderRadius: 12, color: "#173e75", fontWeight: 800, padding: 13, textAlign: "center", fontSize: 13 }}>
            {sectionLabels[section]}
          </div>
          <label style={{ display: "grid", gap: 7, color: "#263b5d", fontSize: 13, fontWeight: 800 }}>
            Montant (FCFA)
            <input type="number" min="100" max="1000000000" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Ex. : 10 000" style={inputStyle} />
          </label>
          <div aria-label="Montants proposés" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {[1000, 5000, 10000, 25000].map((suggestedAmount) => (
              <button key={suggestedAmount} type="button" onClick={() => setAmount(String(suggestedAmount))} aria-pressed={amount === String(suggestedAmount)} style={{ ...secondaryButton, background: amount === String(suggestedAmount) ? "#e8f0ff" : "#fff", borderColor: amount === String(suggestedAmount) ? "#0b3475" : "#d8e0ec" }}>
                {new Intl.NumberFormat("fr-FR").format(suggestedAmount)} FCFA
              </button>
            ))}
          </div>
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
