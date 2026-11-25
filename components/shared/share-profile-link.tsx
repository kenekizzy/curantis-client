"use client";

export function ShareProfileLink({
  caregiverId,
  caregiverName,
}: {
  caregiverId: string;
  caregiverName: string;
}) {
  const share = async () => {
    const url = `${window.location.origin}/caregivers/${caregiverId}`;
    if (navigator.share) {
      await navigator.share({ title: `${caregiverName} on CareGiverNG`, url });
    } else {
      await navigator.clipboard.writeText(url);
      alert("Link copied to clipboard");
    }
  };

  return (
    <button type="button" onClick={share} className="text-[11px] text-brand-600">
      Share with family
    </button>
  );
}
