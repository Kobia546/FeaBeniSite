"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateMemberProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion");

  const fullName = String(formData.get("full_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const department = String(formData.get("department") || "").trim();
  const gender = String(formData.get("gender") || "").trim();
  const nationality = String(formData.get("nationality") || "").trim();
  const profession = String(formData.get("profession") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const photo = formData.get("photo") as File | null;

  if (!fullName || fullName.length > 120) {
    throw new Error("Veuillez renseigner un nom valide (120 caractères maximum).");
  }
  if (phone.length > 30 || department.length > 100 || gender.length>20 || nationality.length>80 || profession.length>120 || address.length>200) {
    throw new Error("Certaines informations dépassent la longueur autorisée.");
  }

  let photoUrl: string | null = null;
  if(photo && photo.size>0){
    if(!["image/jpeg","image/png","image/webp"].includes(photo.type)||photo.size>5*1024*1024) throw new Error("Photo invalide : JPG, PNG ou WEBP, 5 Mo maximum.");
    const ext=photo.type==="image/png"?"png":photo.type==="image/webp"?"webp":"jpg";
    const path=user.id+"/"+Date.now()+"."+ext;
    const {error:uploadError}=await supabase.storage.from("member-photos").upload(path,photo,{contentType:photo.type,upsert:true});
    if(uploadError) throw new Error("Impossible de téléverser la photo : "+uploadError.message);
    photoUrl=supabase.storage.from("member-photos").getPublicUrl(path).data.publicUrl;
  }

  const profileData = {
    full_name: fullName, phone: phone || null, department: department || null,
    gender: gender || null, nationality: nationality || null, profession: profession || null,
    address: address || null, ...(photoUrl ? { photo_url: photoUrl } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data: updatedProfile, error: updateError } = await supabase.from("profiles")
    .update(profileData).eq("id", user.id).select("id").maybeSingle();
  if (updateError) redirect("/mon-espace?profil_erreur=" + encodeURIComponent(updateError.message));
  if (!updatedProfile) {
    const { error: insertError } = await supabase.from("profiles").insert({ id: user.id, ...profileData });
    if (insertError) redirect("/mon-espace?profil_erreur=" + encodeURIComponent(insertError.message));
  }

  const { error: metadataError } = await supabase.auth.updateUser({
    data: { full_name: fullName },
  });
  if (metadataError) {
    throw new Error("Profil enregistré, mais le nom du compte n'a pas pu être synchronisé.");
  }

  revalidatePath("/mon-espace");
  redirect("/mon-espace?profil_enregistre=1");
}
