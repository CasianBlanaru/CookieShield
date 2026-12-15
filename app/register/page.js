'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import RegisterForm from '../components/RegisterForm';
import SuccessAlert from '../components/SuccessAlert';
import { useFirebaseAuth } from '../components/FirebaseProvider';
import { useLanguage } from '../components/LanguageProvider';
import { getTranslations } from '../lib/i18n';

export default function RegisterPage() {
  const router = useRouter();
  const { registerUser, signInGoogle } = useFirebaseAuth();
  const { lang } = useLanguage();
  const t = getTranslations(lang).auth.register;
  const [error, setError] = useState('');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  const handleRegister = async (name, email, password, passwordConfirmation) => {
    setError('');
    try {
      await registerUser(name, email, password, passwordConfirmation);
      setShowSuccessAlert(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.registerFailed);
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

  const handleCloseAlert = () => {
    setShowSuccessAlert(false);
    router.push('/studio');
  };

  return (
    <main className="min-h-screen bg-white">
      <RegisterForm
        onRegister={handleRegister}
        onGoogleLogin={handleGoogleLogin}
        error={error}
      />
      {showSuccessAlert && (
        <SuccessAlert
          message={t.successMessage}
          onClose={handleCloseAlert}
          autoClose={true}
          autoCloseTime={4500}
        />
      )}
    </main>
  );
}