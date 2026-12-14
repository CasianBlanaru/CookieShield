'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import RegisterForm from '../components/RegisterForm';
import SuccessAlert from '../components/SuccessAlert';
import { useFirebaseAuth } from '../components/FirebaseProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { registerUser, signInGoogle } = useFirebaseAuth();
  const [error, setError] = useState('');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  const handleRegister = async (name, email, password, passwordConfirmation) => {
    setError('');
    try {
      await registerUser(name, email, password, passwordConfirmation);
      setShowSuccessAlert(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await signInGoogle();
      router.push('/studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google registration failed.');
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
          message="Konto erstellt! Wir haben dir eine Bestätigungs-E-Mail gesendet, damit Cloud-Sync in Firestore freigeschaltet wird."
          onClose={handleCloseAlert}
          autoClose={true}
          autoCloseTime={4500}
        />
      )}
    </main>
  );
}