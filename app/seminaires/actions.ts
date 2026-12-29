"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function registerForSeminar(formData: FormData) {
  const seminarId = String(formData.get("seminar_id") || "");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "member") redirect("/seminaires?erreur=inscription");
  const { error } = await supabase.from("church_seminar_registrations").insert({ seminar_id: seminarId, member_id: user.id });
  if (error && error.code !== "23505") redirect("/seminaires?erreur=inscription");
  revalidatePath("/seminaires");
  redirect("/seminaires?inscription=ok");
}

export async function createSeminar(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/mon-espace");

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const startsAt = String(formData.get("starts_at") || "");
  const endsAt = String(formData.get("ends_at") || "");
  const meetingUrl = String(formData.get("meeting_url") || "").trim();
  const published = formData.get("published") === "on";
  const startDate = new Date(startsAt);
  const endDate = endsAt ? new Date(endsAt) : null;
  if (!title || !startsAt || Number.isNaN(startDate.getTime()) || (endDate && (Number.isNaN(endDate.getTime()) || endDate <= startDate)) || !meetingUrl || !/^https:\/\//i.test(meetingUrl)) redirect("/administration/seminaires?erreur=formulaire");

  const { data, error } = await supabase.from("church_seminars").insert({
    title, description: description || null, starts_at: startDate.toISOString(),
    ends_at: endDate ? endDate.toISOString() : null,
    published, created_by: user.id,
  }).select("id").single();
  if (error || !data) redirect("/administration/seminaires?erreur=creation");

  const { error: linkError } = await supabase.from("church_seminar_links").insert({ seminar_id: data.id, meeting_url: meetingUrl });
  if (linkError) {
    await supabase.from("church_seminars").delete().eq("id", data.id);
    redirect("/administration/seminaires?erreur=lien");
  }
  revalidatePath("/seminaires");
  revalidatePath("/administration/seminaires");
  redirect("/administration/seminaires?creation=ok");
}

export async function toggleSeminarPublication(formData: FormData) {
  const id = String(formData.get("seminar_id") || "");
  const published = formData.get("published") === "true";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/mon-espace");
  await supabase.from("church_seminars").update({ published }).eq("id", id);
  revalidatePath("/seminaires");
  revalidatePath("/administration/seminaires");
}
