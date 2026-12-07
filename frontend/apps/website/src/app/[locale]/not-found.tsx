import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">404</p>
      <h1 className="mt-3 text-3xl font-bold text-stone-900">Page not found</h1>
      <p className="mt-3 text-stone-600">The page you asked for does not exist.</p>
      <Link
        href="/en"
        className="mt-8 rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
      >
        Go to homepage
      </Link>
    </div>
  );
}
