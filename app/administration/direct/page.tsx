import { redirect } from "next/navigation";

export const metadata = { title: "MC2G TV | Administration" };

// Ancienne adresse conservée pour éviter les liens cassés.
export default function AdminLivePage() {
  redirect("/administration/television");
}
