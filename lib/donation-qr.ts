import { createDecipheriv, createHash } from "node:crypto";

export const donationSections = {
  EGLISE: { label: "Église MC2G", purpose: "Don par QR — Église MC2G" },
  MINISTERE: { label: "Ministère FEA BENIDEDIEU", purpose: "Don par QR — Ministère FEA BENIDEDIEU" },
  RADIO: { label: "Radio Bonne Nouvelle", purpose: "Don par QR — Radio Bonne Nouvelle" },
} as const;

export type DonationSection = keyof typeof donationSections;

// Les codes officiels présents dans qr_codes_generated/qr_codes_data.txt.
// Le contenu d’un QR est public par nature ; ces valeurs servent uniquement
// à reconnaître les QR déjà distribués sans publier de clé AES dans le navigateur.
const officialQrCodes: Record<string, DonationSection> = {
  "RBN_ENCRYPTED_U2FsdGVkX19pwl4caK7vbINGHQIt23tcUUFq4X5n5218vrnwox+fPBL5ErlSeNfkkeV+we0nJXjlMBuOuttExfVYN1a4hF03Eecv31had906RErgrW18A2w/NPlQYt8q3e/4ZXB5Nx54kYIBVyhridL++vdICWkTfqMtP+nxxcFBmwvTy08hkBRpnNdrYFMEj7DMTOYhOcJUSwZrwXtFTBqnctqxJflrzTvVXe1oKE4i0Ln/gZ7I0GNbFc8W+9VyuTUSJI+jzgpEueSKGbV5HG3uS7xkHcCcmlLNLomQc482QlcUYKmNNMZ6lPcELzeCltGVwBPr1q/nqVC7W5JHLL6G5QnCJMb7s178xN+KBOo=": "EGLISE",
  "RBN_ENCRYPTED_U2FsdGVkX1+6fT/in1aACAmRN+Pn1v8wd7WOOC1udyDVWuRT9LoEVMlxfJuyNyfbEHB+JcjmBT4CtmsVEHnwenSaS/60kc4oEBa30qbeCsdAIp/9kxm8y/hgMAd4XZIPggd/pn3i4K8zx5ejVXTJoVQeOzqJFnyrrz7JBE5rnAwu5CwDVt7VoXCe6pGxwST1tXNtaB89l4BFlKClzBr7jgjaQLprPBVZ6z738RLD64mz9rZtIb1+ZC12OmnLaOV4ylmtTMB472Kd1w4/vzkU7/78PUu3f+9lI/w0Qv+6U7HNNaFZLzwDePZ4kbS3E3IN": "MINISTERE",
  "RBN_ENCRYPTED_U2FsdGVkX19YNHlT4E5iafxGsSBzCnW+C6DMbXaT8mPdxNkjlnxOLAdpvQS0kkIFhaXjADWqSjYHQe2Fq98p9G9q3B8BxK/M547Pt8+FQ+g+cgu5LHDUrCFYh2Wpq7ZyIPIoMpfxqqhRX81usqDbyPOFrJSTwmcQbzxb1A0f+5u4Gd6N51EuHVDGHzntY50Swj+G9FjPHKOHi6oeFhhwnXbY2MF8Jz/UvOP53Ug0ihTCSbQQGgud3onw/oC9hRTIglBAIdOO2Z23QVlCzo4B33lNga8+G5arswWd8Me3b+/mXG8PlQfEEMFsheliSsqy": "RADIO",
};

const legacyQrCodes: Record<string, DonationSection> = {
  "545676C6973655": "EGLISE",
  "44D696E6973746572655": "MINISTERE",
  "9526164696F6": "RADIO",
};

export function resolveDonationQr(value: string): DonationSection | null {
  let normalized = value.trim();
  // QR des portes : une adresse du site qui porte le code dans « destination ».
  if (/^https?:\/\//i.test(normalized)) {
    try {
      normalized = new URL(normalized).searchParams.get("destination") ?? normalized;
    } catch {
      return null;
    }
  }
  const legacy = legacyQrCodes[normalized];
  if (legacy) return legacy;
  if (normalized.length > 4096) return null;
  const knownCode = officialQrCodes[normalized];
  if (knownCode) return knownCode;

  // Compatibilité avec les autres QR v1.0 générés par l’application mobile.
  // La clé reste côté serveur ; le payload ne sert qu’à choisir une destination
  // parmi les trois comptes définis ici, jamais à prouver qu’un paiement est réel.
  const secret = process.env.RBN_QR_SECRET_KEY;
  if (!secret || !normalized.startsWith("RBN_ENCRYPTED_")) return null;

  try {
    const saltedCiphertext = Buffer.from(normalized.slice("RBN_ENCRYPTED_".length), "base64");
    if (saltedCiphertext.subarray(0, 8).toString("ascii") !== "Salted__" || saltedCiphertext.length < 32) return null;
    const salt = saltedCiphertext.subarray(8, 16);
    const encrypted = saltedCiphertext.subarray(16);
    let derived = Buffer.alloc(0);
    let previous = Buffer.alloc(0);
    while (derived.length < 48) {
      previous = createHash("md5").update(previous).update(secret, "utf8").update(salt).digest();
      derived = Buffer.concat([derived, previous]);
    }
    const decipher = createDecipheriv("aes-256-cbc", derived.subarray(0, 32), derived.subarray(32, 48));
    const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
    const payload = JSON.parse(plaintext);
    if (payload?.version !== "v1.0" || typeof payload?.data?.section !== "string") return null;
    const section = payload.data.section.toUpperCase();
    return Object.hasOwn(donationSections, section) ? section as DonationSection : null;
  } catch {
    return null;
  }
}
