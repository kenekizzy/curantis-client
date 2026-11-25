import { ProfileForm } from "@/features/profile/components/profile-form";

export default function ProfilePage() {
  return (
    <div className="p-6">
      <h1 className="mb-3 text-xl font-semibold">Your profile</h1>
      <ProfileForm />
    </div>
  );
}
