import type { Metadata } from 'next';
import LegalPageClient from '../components/LegalPageClient';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Information on personal data processing under the GDPR for PixelCoda Shield (Casian Blanaru).',
};

export default function DatenschutzPage() {
  return <LegalPageClient page="datenschutz" />;
}
