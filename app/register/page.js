'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import RegisterForm from '../components/RegisterForm';
import SuccessAlert from '../components/SuccessAlert';

export default function RegisterPage() {
  const router = useRouter();
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  const handleRegistrationSuccess = () => {
    setShowSuccessAlert(true);
  };

  const handleCloseAlert = () => {
    setShowSuccessAlert(false);
    router.push('/login');
  };

  return (
    <main className="min-h-screen bg-white">
      <RegisterForm onRegistrationSuccess={handleRegistrationSuccess} />
      {showSuccessAlert && (
        <SuccessAlert
          message="Your account has been created. Please sign in to continue."
          onClose={handleCloseAlert}
          autoClose={true}
          autoCloseTime={3000}
        />
      )}
    </main>
  );
}