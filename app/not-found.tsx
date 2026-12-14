import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] p-6 text-[#0f1115]">
      <div className="w-full max-w-md rounded-xl border border-[#0f1115]/12 bg-white p-8">
        <p className="font-mono text-xs font-semibold text-[#4b5563]">404 · Not Found</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0f1115]">
          Seite nicht gefunden
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#374151]">
          Die angeforderte Seite existiert nicht oder wurde verschoben.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/studio"
            className="min-h-[40px] inline-flex items-center rounded-lg bg-[#0f1115] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f2937]"
          >
            Zurück zum Studio
          </Link>
          <Link
            href="/login"
            className="min-h-[40px] inline-flex items-center rounded-lg border border-[#0f1115]/18 px-4 py-2 text-xs font-semibold text-[#0f1115] hover:bg-[#f5f6f8]"
          >
            Anmelden
          </Link>
        </div>
      </div>
    </main>
  );
}