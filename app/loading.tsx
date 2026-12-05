export default function Loading() {
  return (
    <div className="wrap py-6" role="status" aria-label="Loading page">
      <div className="skeleton mb-6 h-48 w-full rounded" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton aspect-[2/3] rounded" />)}
      </div>
      <span className="sr-only">Loading page...</span>
    </div>
  );
}
