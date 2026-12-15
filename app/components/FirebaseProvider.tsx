'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  loginWithGoogle,
  login as loginEmail,
  register as registerEmail,
  logout as logoutApi,
  resendVerificationEmail,
} from '../lib/api';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isVerified: boolean;
  signInGoogle: () => Promise<User>;
  signInEmail: (email: string, password: string) => Promise<User>;
  registerUser: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<User>;
  resendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const refreshUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser });
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isVerified: Boolean(user?.emailVerified),
        signInGoogle: loginWithGoogle,
        signInEmail: loginEmail,
        registerUser: registerEmail,
        resendVerification: resendVerificationEmail,
        refreshUser,
        signOutUser: logoutApi,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
