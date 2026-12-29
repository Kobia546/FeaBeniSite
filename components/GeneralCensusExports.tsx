"use client";

type Person = {
  id: string; full_name: string; category: string; department: string | null;
  departments?: string[] | null; residence: string | null; phone: string | null;
  birth_date: string | null; email: string | null; created_at: string;
};
type Passage = {
  id: string; person_id: string; attendance_reason: string; detail: string | null;
  created_at: string; person: { full_name: string; category: string; phone: string | null } | null;
};

const categories: Record<string, string> = {
  member: "Membre", visitor: "Visiteur", passing: "De passage",
  new_convert: "Nouveau converti", new_visitor: "Nouveau visiteur",
  regular_visitor: "Visiteur régulier", responsible: "Responsable", pastor: "Pasteur MC2G"
};
const reasons: Record<string, string> = {
  culte: "Culte", programme: "Programme", formation: "Formation",
  seminaire: "Séminaire", rendez_vous_prophete: "Rendez-vous avec le Prophète"
};
function formatDate(value: string | null | undefined, withTime = false) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short", ...(withTime ? { timeStyle: "short" } : {}),
    timeZone: "Africa/Abidjan"
  }).format(date);
}
function xml(value: unknown) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function downloadWorkbook(filename: string, sheetName: string, headers: string[], rows: unknown[][]) {
  const rowXml = (cells: unknown[], header = false) =>
    "<Row>" + cells.map(cell => '<Cell' + (header ? ' ss:StyleID="Header"' : '') +
      '><Data ss:Type="String">' + xml(cell) + "</Data></Cell>").join("") + "</Row>";
  const content = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<?mso-application progid="Excel.Sheet"?>' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ' +
    'xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" ' +
    'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    '<Styles><Style ss:ID="Header"><Font ss:Bold="1"/><Interior ss:Color="#DDEFE2" ss:Pattern="Solid"/></Style></Styles>' +
    '<Worksheet ss:Name="' + xml(sheetName.slice(0, 31)) + '"><Table>' +
    rowXml(headers, true) + rows.map(row => rowXml(row)).join("") +
    '</Table></Worksheet></Workbook>';
  const blob = new Blob(["\uFEFF", content], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  URL.revokeObjectURL(url);
}
export default function GeneralCensusExports({ people, passages }: { people: Person[]; passages: Passage[] }) {
  const button: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    border: "0", borderRadius: 10, padding: "11px 15px", background: "#126b3b",
    color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer"
  };
  const muted: React.CSSProperties = { ...button, background: "#eaf3ed", color: "#145b34" };
  const exportPeople = () => downloadWorkbook("MC2G-base-des-personnes.xls", "Personnes recensées",
    ["N°", "Nom et prénom", "Contact", "E-mail", "Date de naissance", "Résidence", "Catégorie", "Département(s)", "Date d'inscription"],
    people.map((p, i) => [i + 1, p.full_name, p.phone, p.email, formatDate(p.birth_date),
      p.residence, categories[p.category] || p.category, (p.departments?.length ? p.departments : (p.department ? [p.department] : [])).join(", "),
      formatDate(p.created_at, true)]));
  const exportPassages = () => downloadWorkbook("MC2G-historique-des-passages.xls", "Historique des passages",
    ["N°", "Date et heure", "Nom et prénom", "Contact", "Catégorie", "Raison de présence", "Motif / précision"],
    passages.map((p, i) => [i + 1, formatDate(p.created_at, true), p.person?.full_name || "Personne introuvable",
      p.person?.phone, p.person ? categories[p.person.category] || p.person.category : "",
      reasons[p.attendance_reason] || p.attendance_reason, p.detail]));
  return <section style={{ marginTop: 18, padding: 16, background: "#fff", border: "1px solid #dce9df", borderRadius: 14 }}>
    <h2 style={{ margin: "0 0 6px", color: "#183b2a", fontSize: 17 }}>Exporter les données Excel</h2>
    <p style={{ margin: "0 0 13px", color: "#64756a", fontSize: 12 }}>Téléchargez séparément le registre des personnes et l’historique des passages.</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <button type="button" style={button} onClick={exportPeople}>↓ Excel — Personnes ({people.length})</button>
      <button type="button" style={muted} onClick={exportPassages}>↓ Excel — Passages ({passages.length})</button>
    </div>
  </section>;
}
