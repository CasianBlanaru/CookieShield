import type { Metadata } from 'next';
import CookieDashboard from '../components/CookieDashboard';

export const metadata: Metadata = {
  title: 'Banner-Studio',
  description:
    'Konfiguriere barrierefreie BITV 2.0 & DSGVO Cookie-Banner mit Echtzeit-Kontrastprüfung, Floating Reopen Button, Firestore-Sync und Zero-Dependency-Export.',
};

export default function StudioPage() {
  return (
    <main className="min-h-screen bg-[#0b0d12] text-white">
      <CookieDashboard />
    </main>
  );
}
