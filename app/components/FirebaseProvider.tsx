'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { User } from 'firebase/auth';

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

function routeRequiresFirebase(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname.startsWith('/studio') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register')
  );
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const needsFirebase = routeRequiresFirebase(pathname);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!needsFirebase);

  useEffect(() => {
    if (!needsFirebase) {
      setAuthReady(true);
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      const [{ onAuthStateChanged }, { auth, testConnection }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);

      if (cancelled) return;

      if (pathname?.startsWith('/studio')) {
        void testConnection();
      }

      unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (!cancelled) {
          setUser(firebaseUser);
          setAuthReady(true);
        }
      });
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [needsFirebase, pathname]);

  const signInGoogle = async () => {
    const { loginWithGoogle } = await import('../lib/api');
    const signedIn = await loginWithGoogle();
    setUser(signedIn);
    return signedIn;
  };

  const signInEmail = async (email: string, password: string) => {
    const { login } = await import('../lib/api');
    const signedIn = await login(email, password);
    setUser(signedIn);
    return signedIn;
  };

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => {
    const { register } = await import('../lib/api');
    const created = await register(name, email, password, passwordConfirmation);
    setUser(created);
    return created;
  };

  const resendVerification = async () => {
    const { resendVerificationEmail } = await import('../lib/api');
    await resendVerificationEmail();
  };

  const refreshUser = async () => {
    const { auth } = await import('../lib/firebase');
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser });
    }
  };

  const signOutUser = async () => {
    const { logout } = await import('../lib/api');
    await logout();
    setUser(null);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isVerified: Boolean(user?.emailVerified),
        signInGoogle,
        signInEmail,
        registerUser,
        resendVerification,
        refreshUser,
        signOutUser,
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
