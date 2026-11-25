import type { CaregiverCredential } from "@/store/api/endpoints/caregivers.endpoints";

export function ProfileCredentials({
  credentials,
}: {
  credentials: CaregiverCredential[];
}) {
  if (!credentials.length) return null;

  return (
    <div className="rounded-card border border-border p-4">
      <h2 className="mb-2 text-sm font-semibold">Credentials</h2>
      <ul className="space-y-1.5">
        {credentials.map((credential) => (
          <li key={credential.id} className="text-sm text-muted-foreground">
            {credential.title}
            {credential.issuer ? ` — ${credential.issuer}` : ""}
            {credential.issuedAt
              ? ` (${new Date(credential.issuedAt).getFullYear()})`
              : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
