export function ProfileReviews({ caregiverId }: { caregiverId: string }) {
  return (
    <div
      data-caregiver-id={caregiverId}
      className="rounded-card border border-border p-4"
    >
      <h2 className="mb-2 text-sm font-semibold">Reviews</h2>
      <p className="text-sm text-muted-foreground">
        Reviews are coming in a later phase.
      </p>
    </div>
  );
}
