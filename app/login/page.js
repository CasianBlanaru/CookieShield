'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '../components/LoginForm';
import { useFirebaseAuth } from '../components/FirebaseProvider';

export default function LoginPage() {
  const router = useRouter();
  const { signInEmail, signInGoogle } = useFirebaseAuth();
  const [error, setError] = useState('');

  const handleLogin = async (email, password) => {
    setError('');
    try {
      await signInEmail(email, password);
      router.push('/studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await signInGoogle();
      router.push('/studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign in failed.');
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