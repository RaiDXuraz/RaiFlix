import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[50vh] place-items-center py-16 text-center">
      <div>
        <p className="text-5xl">🎬</p>
        <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-mute">The title or page you&apos;re looking for isn&apos;t here.</p>
        <div className="mt-5 flex justify-center gap-3"><Link href="/" className="btn">Go home</Link><Link href="/search" className="btn-soft">Search</Link></div>
      </div>
    </div>
  );
}
