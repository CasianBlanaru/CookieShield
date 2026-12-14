import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Impressum',
  description: 'Gesetzliche Anbieterkennzeichnung gemäß § 5 DDG für CookieShield von Casian Blanaru.',
};

export default function ImpressumPage() {
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#0f1115]">
      <a href="#impressum-content" className="skip-link">
        Zum Hauptinhalt springen
      </a>

      <header className="pointer-events-none sticky top-4 z-40 px-4 pt-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <Link
            href="/"
            className="pointer-events-auto inline-flex h-12 items-center rounded-full border border-[#0f1115]/12 bg-white/90 px-5 font-display text-[15px] font-bold tracking-tight text-[#0f1115] shadow-md backdrop-blur-xl whitespace-nowrap"
          >
            CookieShield
          </Link>
          <nav
            aria-label="Rechtliche Navigation"
            className="pointer-events-auto inline-flex h-12 items-center gap-1 rounded-full border border-[#0f1115]/12 bg-white/90 p-1.5 text-[13px] font-semibold text-[#374151] shadow-md backdrop-blur-xl"
          >
            <Link href="/studio" className="rounded-full px-4 py-2 hover:bg-[#0f1115]/5 hover:text-[#0f1115] whitespace-nowrap">
              Studio
            </Link>
            <Link href="/impressum" aria-current="page" className="rounded-full bg-[#0f1115] px-4 py-2 text-white whitespace-nowrap">
              Impressum
            </Link>
            <Link href="/datenschutz" className="rounded-full px-4 py-2 hover:bg-[#0f1115]/5 hover:text-[#0f1115] whitespace-nowrap">
              Datenschutz
            </Link>
          </nav>
          <Link
            href="/studio"
            className="pointer-events-auto hidden sm:inline-flex h-12 items-center rounded-full bg-[#0f1115] px-5 text-[13px] font-bold text-white shadow-md hover:bg-[#1f2937] whitespace-nowrap"
          >
            Zum Studio
          </Link>
        </div>
      </header>

      <main id="impressum-content" className="mx-auto max-w-4xl px-6 py-14">
        <div className="rounded-2xl border border-[#0f1115]/10 bg-white p-8 sm:p-12">
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#0f1115] sm:text-5xl">
            Impressum
          </h1>
          <p className="mt-3 text-base text-[#4b5563]">
            Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)
          </p>

          <div className="mt-8 space-y-8 border-t border-[#0f1115]/10 pt-8 text-base leading-relaxed text-[#1f2937] sm:text-[17px]">
            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                Verantwortlicher Diensteanbieter
              </h2>
              <p className="mt-2">
                <strong>Casian Blanaru</strong>
                <br />
                PixelCoda · CookieShield
                <br />
                [Straße und Hausnummer bitte ergänzen]
                <br />
                [PLZ und Ort, Deutschland]
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">Kontakt</h2>
              <p className="mt-2">
                E-Mail:{' '}
                <a
                  href="mailto:casian@me.com"
                  className="font-medium text-[#1d4ed8] underline underline-offset-2"
                >
                  casian@me.com
                </a>
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                Redaktionell Verantwortlicher (§ 18 Abs. 2 MStV)
              </h2>
              <p className="mt-2">
                Casian Blanaru, Anschrift wie oben.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                Barrierefreiheit (BITV 2.0 / WCAG 2.1)
              </h2>
              <p className="mt-2">
                CookieShield wird nach den Vorgaben der Barrierefreie-Informationstechnik-Verordnung (BITV 2.0) und der WCAG 2.1 Konformitätsstufe AA/AAA entwickelt. Solltest du auf Barrieren stoßen, melde dich bitte direkt per E-Mail.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                Haftungshinweis &amp; Urheberrecht
              </h2>
              <p className="mt-2">
                Die bereitgestellten Cookie-Banner-Exporte dienen als technische Umsetzungshilfe und ersetzen keine individuelle Rechtsberatung. Alle Inhalte und Quelltexte unterliegen der jeweiligen Projektlizenz.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
