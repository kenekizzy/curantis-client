import { ProfileForm } from "@/features/profile/components/profile-form";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Care profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your location, care recipient details, and emergency contact.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs sm:p-8">
        <ProfileForm />
      </div>
    </div>
  );
}
