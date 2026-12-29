"use server";
import { donationMethods } from "@/lib/donation-methods";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function declareDonation(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?next=/don");

  const amount = Number(String(formData.get("amount") || "").replace(",", "."));
  const donorName = String(formData.get("donor_name") || "").trim();
  const method = String(formData.get("payment_method") || "");
  const reference = String(formData.get("payment_reference") || "").trim();
  const purpose = String(formData.get("purpose") || "").trim();
  const date = String(formData.get("donation_date") || "");

  if (!donorName || donorName.length > 120 || !Number.isFinite(amount) || amount <= 0 || amount > 1000000000 || !donationMethods.some((option) => option.value === method) || reference.length > 120 || purpose.length > 240 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    redirect("/don?erreur=validation");
  }

  const { error } = await supabase.from("church_donations").insert({
    donor_id: user.id,
    donor_name: donorName,
    amount,
    payment_method: method,
    payment_reference: reference || null,
    donation_date: date,
    purpose: purpose || null,
    status: "pending",
  });
  if (error) redirect("/don?erreur=envoi");
  redirect("/don?envoye=1");
}
