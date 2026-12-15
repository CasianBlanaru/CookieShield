'use client';

import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { getTranslations } from './i18n';

function resolveClientLang(explicitLang) {
  if (explicitLang === 'en' || explicitLang === 'de') return explicitLang;
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('pixelcoda_shield_lang');
      if (saved === 'de' || saved === 'en') return saved;
    } catch {
      // Ignore storage error
    }
  }
  return 'en';
}

function mapFirebaseAuthError(error, lang) {
  const errT = getTranslations(resolveClientLang(lang)).auth.errors;
  const code = error?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return errT.operationNotAllowed;
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return errT.invalidCredentials;
    case 'auth/email-already-in-use':
      return errT.emailInUse;
    case 'auth/weak-password':
      return errT.weakPassword;
    case 'auth/invalid-email':
      return errT.invalidEmail;
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return errT.popupClosed;
    case 'auth/popup-blocked':
      return errT.popupBlocked;
    case 'auth/unauthorized-domain':
      return errT.unauthorizedDomain;
    case 'auth/network-request-failed':
      return errT.networkError;
    case 'auth/too-many-requests':
      return errT.tooManyRequests;
    default:
      return error?.message || errT.generic;
  }
}

export async function loginWithGoogle(lang) {
  let timeoutId;
  try {
    const popupPromise = signInWithPopup(auth, googleProvider);
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        const err = new Error('Google popup timed out');
        err.code = 'auth/popup-blocked';
        reject(err);
      }, 25000);
    });
    const result = await Promise.race([popupPromise, timeoutPromise]);
    return result.user;
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error, lang));
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export async function login(email, password, lang) {
  try {
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    return result.user;
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error, lang));
  }
}

export async function register(name, email, password, passwordConfirmation, lang) {
  const resolvedLang = resolveClientLang(lang);
  if (password !== passwordConfirmation) {
    throw new Error(getTranslations(resolvedLang).auth.errors.passwordMismatch);
  }
  try {
    const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name && name.trim()) {
      await updateProfile(result.user, { displayName: name.trim().slice(0, 100) });
    }
    try {
      await sendEmailVerification(result.user);
    } catch {
      // Verification email send is best-effort
    }
    return result.user;
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error, resolvedLang));
  }
}

export async function resendVerificationEmail(lang) {
  if (!auth.currentUser) {
    throw new Error(getTranslations(resolveClientLang(lang)).auth.errors.noSignedInUser);
  }
  await sendEmailVerification(auth.currentUser);
}

export async function logout() {
  await signOut(auth);
}