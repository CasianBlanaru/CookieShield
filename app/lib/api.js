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

function mapFirebaseAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'E-Mail/Passwort-Anmeldung ist in der Firebase Console noch nicht aktiviert. Bitte nutze "Mit Google anmelden" oder aktiviere Email/Password unter Authentication > Sign-in method.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Ungültige E-Mail-Adresse oder falsches Passwort.';
    case 'auth/email-already-in-use':
      return 'Diese E-Mail-Adresse wird bereits verwendet.';
    case 'auth/weak-password':
      return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
    case 'auth/popup-closed-by-user':
      return 'Google-Anmeldefenster wurde geschlossen.';
    case 'auth/popup-blocked':
      return 'Popup wurde blockiert. Bitte Popups für diese Seite erlauben.';
    case 'auth/too-many-requests':
      return 'Zu viele Versuche. Bitte warte einen Moment und versuche es erneut.';
    default:
      return error?.message || 'Authentifizierung fehlgeschlagen.';
  }
}

export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error));
  }
}

export async function login(email, password) {
  try {
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    return result.user;
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error));
  }
}

export async function register(name, email, password, passwordConfirmation) {
  if (password !== passwordConfirmation) {
    throw new Error('Die Passwörter stimmen nicht überein.');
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
    throw new Error(mapFirebaseAuthError(error));
  }
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) {
    throw new Error('Kein angemeldeter Benutzer gefunden.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function logout() {
  await signOut(auth);
}