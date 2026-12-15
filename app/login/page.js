'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '../components/LoginForm';
import { useFirebaseAuth } from '../components/FirebaseProvider';
import { useLanguage } from '../components/LanguageProvider';
import { getTranslations } from '../lib/i18n';

export default function LoginPage() {
  const router = useRouter();
  const { signInEmail, signInGoogle } = useFirebaseAuth();
  const { lang } = useLanguage();
  const t = getTranslations(lang).auth.login;
  const [error, setError] = useState('');

  const handleLogin = async (email, password) => {
    setError('');
    try {
      await signInEmail(email, password);
      router.push('/studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.signInFailed);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await signInGoogle();
      router.push('/studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.googleFailed);
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <LoginForm
        onLogin={handleLogin}
        onGoogleLogin={handleGoogleLogin}
        error={error}
      />
    </main>
  );
}