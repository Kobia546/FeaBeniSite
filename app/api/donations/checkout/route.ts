import { donationSections, resolveDonationQr, type DonationSection } from "@/lib/donation-qr";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const paymentEntities: Record<DonationSection, { storeId?: string; apiKeyId?: string; apiKey?: string; entityType: string; label: string }> = {
  EGLISE: {
    storeId: process.env.JEKO_EGLISE_STORE_ID,
    apiKeyId: process.env.JEKO_EGLISE_API_KEY_ID,
    apiKey: process.env.JEKO_EGLISE_API_KEY,
    entityType: "eglise",
    label: "EGLISE MC2G",
  },
  MINISTERE: {
    storeId: process.env.JEKO_MINISTERE_STORE_ID,
    apiKeyId: process.env.JEKO_MINISTERE_API_KEY_ID,
    apiKey: process.env.JEKO_MINISTERE_API_KEY,
    entityType: "ministere",
    label: "Ministère FEA BENIDEDIEU",
  },
  RADIO: {
    storeId: process.env.JEKO_RADIO_STORE_ID,
    apiKeyId: process.env.JEKO_RADIO_API_KEY_ID,
    apiKey: process.env.JEKO_RADIO_API_KEY,
    entityType: "radio",
    label: "RADIO BONNE NOUVELLE",
  },
};

export async function POST(request: Request) {
  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!parsedBody || typeof parsedBody !== "object") {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const body = parsedBody as { action?: string; qrCode?: string; section?: string; amount?: number };

  const directSections: DonationSection[] = ["EGLISE", "MINISTERE", "RADIO"];
  const directSection = directSections.includes(body.section as DonationSection)
    ? (body.section as DonationSection)
    : null;

  let section: DonationSection | null = directSection;

  if (!section) {
    const qrCode = typeof body.qrCode === "string" ? body.qrCode : "";
    if (!qrCode || qrCode.length > 4096) {
      return NextResponse.json({ error: "QR code invalide." }, { status: 400 });
    }

    section = resolveDonationQr(qrCode);
    if (!section) {
      return NextResponse.json({ error: "Ce QR code officiel n’est pas reconnu." }, { status: 400 });
    }
  }

  if (body.action === "resolve") {
    if (!body.qrCode) {
      return NextResponse.json({ error: "QR code requis." }, { status: 400 });
    }
    return NextResponse.json({ section, label: donationSections[section].label });
  }
  if (body.action !== "checkout") {
    return NextResponse.json({ error: "Action invalide." }, { status: 400 });
  }

  const amount = body.amount;
  if (!Number.isSafeInteger(amount) || Number(amount) < 100 || Number(amount) > 1_000_000_000) {
    return NextResponse.json({ error: "Le montant doit être un nombre entier entre 100 et 1 000 000 000 FCFA." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const entity = paymentEntities[section];
  if (!entity.storeId) {
    return NextResponse.json({ error: "Le paiement en ligne n’est pas encore configuré pour cette destination." }, { status: 503 });
  }
  if (!entity.apiKeyId || !entity.apiKey) {
    return NextResponse.json({ error: "Les identifiants Jeko de cette destination sont incomplets." }, { status: 503 });
  }

  const profile = user
    ? await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle()
    : { data: null };
  const donorName = String(profile.data?.full_name || user?.user_metadata?.full_name || user?.email || "Donateur Anonyme")
    .trim()
    .slice(0, 120);
  const reference = `QR_${section}_${randomUUID()}`;
  let paymentUrl = "";
  let paymentId = reference;

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const requestOrigin = forwardedHost
    ? `${forwardedProto === "http" ? "http" : "https"}://${forwardedHost}`
    : new URL(request.url).origin;
  const resultBase = `${requestOrigin}/don/paiement-result`;
  const resultParams = `amount=${encodeURIComponent(String(amount))}&destination=${encodeURIComponent(section)}`;

  try {
    // Utiliser le même endpoint que le paiement direct de l’application :
    // il crée le checkout Jeko avec les mêmes moyens disponibles (dont Wave).
    const providerResponse = await fetch("https://api.jeko.africa/partner_api/payment_links", {
      method: "POST",
      headers: {
        "X-API-KEY": entity.apiKey,
        "X-API-KEY-ID": entity.apiKeyId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        storeId: entity.storeId,
        title: ` ${donationSections[section].label}`,
        amountCents: Number(amount) * 100,
        currency: "XOF",
        allowMultiplePayments: false,
        successUrl: `${resultBase}?status=success&${resultParams}`,
        errorUrl: `${resultBase}?status=cancelled&${resultParams}`,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    const result = await providerResponse.json();
    if (!providerResponse.ok || typeof result?.link !== "string") {
      console.error("Échec de création du checkout Jeko", {
        status: providerResponse.status,
        message: result?.message || result?.error,
      });
      return NextResponse.json({ error: "Le paiement n’a pas pu être préparé. Réessayez plus tard." }, { status: 502 });
    }

    const parsedPaymentUrl = new URL(result.link);
    if (parsedPaymentUrl.protocol !== "https:") throw new Error("URL de paiement non sécurisée");
    if (typeof result.id === "string" || typeof result.id === "number") {
      paymentId = String(result.id).slice(0, 120);
    }
    paymentUrl = parsedPaymentUrl.toString();
  } catch (error) {
    console.error("Service de paiement indisponible", error instanceof Error ? error.message : "Erreur inconnue");
    return NextResponse.json({ error: "Le service de paiement est momentanément indisponible." }, { status: 502 });
  }

  if (user) {
    const { error: insertError } = await supabase.from("church_donations").insert({
      donor_id: user.id,
      donor_name: donorName || "Donateur",
      amount,
      currency: "XOF",
      payment_method: "jeko",
      payment_reference: paymentId,
      donation_date: new Date().toISOString().slice(0, 10),
      purpose: donationSections[section].purpose,
      status: "pending",
    });

    if (insertError) {
      console.error("Impossible d’enregistrer le paiement Jeko en attente", insertError.message);
      return NextResponse.json({ error: "Le lien a été préparé, mais le suivi du don n’a pas pu être enregistré. Contactez l’administration avant de recommencer." }, { status: 500 });
    }
  }

  return NextResponse.json({ paymentUrl });
}
