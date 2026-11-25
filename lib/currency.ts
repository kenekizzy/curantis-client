const KOBO_PER_NAIRA = BigInt(100);
const ZERO = BigInt(0);

export function koboToNaira(kobo: string | bigint): string {
  const value = typeof kobo === "bigint" ? kobo : BigInt(kobo);
  const naira = value / KOBO_PER_NAIRA;
  const remainderKobo = value % KOBO_PER_NAIRA;

  const formatted = `₦${naira.toLocaleString("en-NG")}`;
  return remainderKobo === ZERO
    ? formatted
    : `${formatted}.${remainderKobo.toString().padStart(2, "0")}`;
}
