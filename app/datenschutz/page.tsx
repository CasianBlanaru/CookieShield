import Link from 'next/link';
import type { Metadata } from 'next';
import BrandLogo from '../components/BrandLogo';

export const metadata: Metadata = {
  title: 'Datenschutzerklärung',
  description: 'Informationen zur Verarbeitung personenbezogener Daten gemäß DSGVO bei KlarGate (Casian Blanaru).',
};

export default function DatenschutzPage() {
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#0f1115]">
      <a href="#datenschutz-content" className="skip-link">
        Zum Hauptinhalt springen
      </a>

      <header className="pointer-events-none sticky top-3 z-40 px-3 pt-3 sm:top-4 sm:px-4 sm:pt-4">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 sm:gap-3">
          <Link
            href="/"
            className="pointer-events-auto inline-flex h-11 items-center rounded-full border border-[#0f1115]/12 bg-white/90 px-3.5 text-[#0f1115] shadow-md backdrop-blur-xl whitespace-nowrap sm:h-12 sm:px-5"
          >
            <BrandLogo size={20} variant="light" />
          </Link>
          <nav
            aria-label="Rechtliche Navigation"
            className="pointer-events-auto inline-flex h-11 items-center gap-1 rounded-full border border-[#0f1115]/12 bg-white/90 p-1 text-xs font-semibold text-[#374151] shadow-md backdrop-blur-xl sm:h-12 sm:p-1.5 sm:text-[13px]"
          >
            <Link href="/studio" className="rounded-full px-3 py-1.5 hover:bg-[#0f1115]/5 hover:text-[#0f1115] whitespace-nowrap sm:px-4 sm:py-2">
              Studio
            </Link>
            <Link href="/impressum" className="rounded-full px-3 py-1.5 hover:bg-[#0f1115]/5 hover:text-[#0f1115] whitespace-nowrap sm:px-4 sm:py-2">
              Impressum
            </Link>
            <Link href="/datenschutz" aria-current="page" className="rounded-full bg-[#0f1115] px-3 py-1.5 text-white whitespace-nowrap sm:px-4 sm:py-2">
              Datenschutz
            </Link>
          </nav>
          <Link
            href="/studio"
            className="pointer-events-auto hidden md:inline-flex h-12 items-center rounded-full bg-[#0f1115] px-5 text-[13px] font-bold text-white shadow-md hover:bg-[#1f2937] whitespace-nowrap"
          >
            Zum Studio
          </Link>
        </div>
      </header>

      <main id="datenschutz-content" className="mx-auto max-w-4xl px-6 py-14">
        <div className="rounded-2xl border border-[#0f1115]/10 bg-white p-8 sm:p-12">
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#0f1115] sm:text-5xl">
            Datenschutzerklärung
          </h1>
          <p className="mt-3 text-base text-[#4b5563]">
            Informationen gemäß Art. 13 und 14 Datenschutz-Grundverordnung (DSGVO)
          </p>

          <div className="mt-8 space-y-8 border-t border-[#0f1115]/10 pt-8 text-base leading-relaxed text-[#1f2937] sm:text-[17px]">
            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                1. Verantwortlicher
              </h2>
              <p className="mt-2">
                Verantwortlich für die Datenverarbeitung im Rahmen dieser Webanwendung ist{' '}
                <strong>Casian Blanaru</strong> (PixelCoda · KlarGate), Kontakt:{' '}
                <a
                  href="mailto:casian@me.com"
                  className="font-medium text-[#1d4ed8] underline underline-offset-2"
                >
                  casian@me.com
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                2. Lokale Speicherung (ohne Anmeldung)
              </h2>
              <p className="mt-2">
                Wenn du das KlarGate Studio ohne Benutzerkonto nutzt, werden deine Banner-Entwürfe ausschließlich lokal im <span className="font-mono text-[15px]">localStorage</span> deines Browsers gespeichert (Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO / § 25 Abs. 2 Nr. 2 TDDDG). Es findet hierbei keine Übertragung deiner Entwürfe an Dritte statt.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                3. Multi-User-Konten &amp; Cloud-Datenbank (Firebase)
              </h2>
              <p className="mt-2">
                Bei freiwilliger Registrierung oder Anmeldung über Google Sign-In bzw. E-Mail/Passwort nutzen wir <strong>Firebase Authentication</strong> und <strong>Cloud Firestore</strong> (Google Cloud). Verarbeitet werden deine E-Mail-Adresse, dein Anzeigename sowie deine gespeicherten Banner-Konfigurationen, getrennt nach öffentlichen Profilmetadaten und ausschließlich für dich zugänglichen privaten Kontodaten. Rechtsgrundlage ist die Vertragserfüllung gemäß Art. 6 Abs. 1 lit. b DSGVO.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                4. Keine Werbe- oder Tracking-Cookies im Studio
              </h2>
              <p className="mt-2">
                Das KlarGate Studio selbst setzt keine Werbe-, Reichweiten- oder Drittanbieter-Tracking-Cookies ein. Exportierte Banner-Skripte laufen autark auf deiner eigenen Website ohne Rückmeldung an unsere Server.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#0f1115] sm:text-2xl">
                5. Deine Rechte nach der DSGVO
              </h2>
              <ul className="mt-2 list-disc space-y-2 pl-5">
                <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
                <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
                <li>Recht auf Löschung (Art. 17 DSGVO)</li>
                <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
                <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
                <li>Widerspruchs- und Widerrufsrecht (Art. 21, Art. 7 Abs. 3 DSGVO)</li>
                <li>Beschwerderecht bei einer Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO)</li>
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
