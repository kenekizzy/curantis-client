import { koboToNaira } from "@/lib/currency";

const USD_NGN_RATE = 1550;

function usdEstimate(kobo: string): string {
  // Static approximate rate for display only — never used for actual
  // payment calculation, and never wired into the Paystack charge amount.
  const nairaWhole = BigInt(kobo) / BigInt(100);
  return (Number(nairaWhole) / USD_NGN_RATE).toFixed(2);
}

export function NairaAmount({
  kobo,
  showUsdEstimate,
}: {
  kobo: string;
  showUsdEstimate?: boolean;
}) {
  return (
    <span>
      {koboToNaira(kobo)}
      {showUsdEstimate ? (
        <span className="ml-1 text-[10px] text-muted-foreground">
          (~${usdEstimate(kobo)})
        </span>
      ) : null}
    </span>
  );
}
