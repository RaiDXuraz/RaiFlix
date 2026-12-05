export default function Loading() {
  return (
    <div className="wrap flex min-h-[60vh] items-center justify-center py-10" role="status" aria-label="Loading page">
      <div className="flex items-center gap-3 text-sm text-mute">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-panel-3 border-t-accent" aria-hidden />
        <span>Loading…</span>
      </div>
    </div>
  );
}
