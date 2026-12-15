'use client';

import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';

export type ContactTopic = 'general' | 'agency' | 'accessibility' | 'backend' | 'bug';

export interface ContactSubmission {
  name: string;
  email: string;
  topic: ContactTopic;
  subject: string;
  message: string;
  lang: 'en' | 'de';
  uid?: string | null;
}

const VALID_TOPICS: ContactTopic[] = ['general', 'agency', 'accessibility', 'backend', 'bug'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitContactMessage(payload: ContactSubmission): Promise<string> {
  const cleanName = payload.name.trim().slice(0, 100);
  const cleanEmail = payload.email.trim().slice(0, 254);
  const cleanTopic: ContactTopic = VALID_TOPICS.includes(payload.topic) ? payload.topic : 'general';
  const cleanSubject = payload.subject.trim().slice(0, 140);
  const cleanMessage = payload.message.trim().slice(0, 3000);
  const cleanLang: 'en' | 'de' = payload.lang === 'de' ? 'de' : 'en';

  if (cleanName.length < 2) {
    throw new Error('INVALID_NAME');
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('INVALID_EMAIL');
  }
  if (cleanSubject.length < 2) {
    throw new Error('INVALID_SUBJECT');
  }
  if (cleanMessage.length < 10) {
    throw new Error('INVALID_MESSAGE');
  }

  const messageId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const path = `contact_messages/${messageId}`;

  const docData: Record<string, unknown> = {
    name: cleanName,
    email: cleanEmail,
    topic: cleanTopic,
    subject: cleanSubject,
    message: cleanMessage,
    lang: cleanLang,
    createdAt: serverTimestamp(),
  };

  if (payload.uid && /^[a-zA-Z0-9_\-]+$/.test(payload.uid)) {
    docData.uid = payload.uid;
  }

  try {
    await setDoc(doc(db, 'contact_messages', messageId), docData);
    return messageId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
