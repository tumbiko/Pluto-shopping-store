/**
 * Detect a Malawian mobile money operator from a phone number prefix.
 *
 *   099 / 098  → Airtel Money
 *   088 / 089  → TNM Mpamba
 *
 * Accepts the common ways people type numbers: "0991234567", "991234567",
 * "+265 991 234 567", "265991234567". Returns "" when the prefix is unknown
 * (or the number is still too short to tell), so callers leave the
 * operator unchanged instead of guessing.
 */
export type MalawiOperator = "airtel" | "tnm";

/** PayChangu ref_ids for the two networks */
export const OPERATOR_REF_IDS: Record<MalawiOperator, string> = {
  tnm: "27494cb5-ba9e-437f-a114-4e7a7686bcca",
  airtel: "20be6c20-adeb-4b5b-a7ba-0769820df4fb",
};

export function detectOperatorFromPhone(phone?: string | number | null): MalawiOperator | "" {
  let digits = String(phone ?? "").replace(/\D/g, "");
  if (digits.startsWith("265")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);

  if (digits.startsWith("99") || digits.startsWith("98")) return "airtel";
  if (digits.startsWith("88") || digits.startsWith("89")) return "tnm";
  return "";
}
