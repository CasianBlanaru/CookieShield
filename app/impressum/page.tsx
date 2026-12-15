import type { Metadata } from 'next';
import LegalPageClient from '../components/LegalPageClient';

export const metadata: Metadata = {
  title: 'Imprint',
  description: 'Statutory provider disclosures pursuant to § 5 DDG for PixelCoda Shield by Casian Blanaru.',
};

export default function ImpressumPage() {
  return <LegalPageClient page="impressum" />;
}
