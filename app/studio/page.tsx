import type { Metadata } from 'next';
import CookieDashboard from '../components/CookieDashboard';

export const metadata: Metadata = {
  title: 'Banner Studio',
  description:
    'Configure accessible BITV 2.0 & GDPR cookie banners with live contrast checks, floating reopen button, Firestore sync, and zero-dependency exports.',
};

export default function StudioPage() {
  return (
    <main className="min-h-screen bg-[#0b0d12] text-white">
      <CookieDashboard />
    </main>
  );
}
