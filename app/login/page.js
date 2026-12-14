'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '../components/LoginForm';
import { login } from '../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  const handleLogin = async (email, password) => {
    try {
      const token = await login(email, password);
      localStorage.setItem('auth_token', token);
      router.push('/');
    } catch {
      setError('Sign in failed. Please check your credentials.');
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <LoginForm onLogin={handleLogin} error={error} />
    </main>
  );
}