'use client';

import { useState, type FormEvent } from 'react';
import {
  EnvelopeIcon,
  CheckCircleIcon,
  PaperAirplaneIcon,
  CodeBracketSquareIcon,
} from '@heroicons/react/24/outline';
import { useLanguage } from './LanguageProvider';
import { useFirebaseAuth } from './FirebaseProvider';
import { getTranslations } from '../lib/i18n';
import type { ContactTopic } from '../lib/contactService';
import SectionLines from './SectionLines';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection() {
  const { lang } = useLanguage();
  const { user } = useFirebaseAuth();
  const t = getTranslations(lang).contact;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setErrorMsg(t.errorName);
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMsg(t.errorEmail);
      return;
    }
    if (trimmedSubject.length < 2) {
      setErrorMsg(t.errorSubject);
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg(t.errorMessage);
      return;
    }

    setSubmitting(true);
    try {
      const { submitContactMessage } = await import('../lib/contactService');
      const id = await submitContactMessage({
        name: trimmedName,
        email: trimmedEmail,
        topic,
        subject: trimmedSubject,
        message: trimmedMessage,
        lang,
        uid: user?.uid || null,
      });
      setSubmittedId(id);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setTopic('general');
    } catch {
      setErrorMsg(t.errorSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 relative overflow-hidden border-t border-[#090b10]/10 bg-[#f7f6f3] py-16 text-[#090b10] dark:border-white/10 dark:bg-[#0d111a] dark:text-white sm:py-24 lg:py-32"
    >
      <SectionLines variant="contact" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="contact-stagger lg:col-span-5 space-y-6">
          <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8] dark:text-[#93c5fd]">
            {t.eyebrow}
          </p>
          <h2
            id="contact-heading"
            className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl"
          >
            {t.headline}
          </h2>
          <p className="text-base leading-relaxed text-[#374151] dark:text-white/75 sm:text-lg">{t.subtitle}</p>

          <div className="space-y-4 border-t border-[#090b10]/12 pt-6 dark:border-white/12">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#090b10]/12 bg-white text-[#1d4ed8] dark:border-white/12 dark:bg-[#121622] dark:text-[#60a5fa]">
                <EnvelopeIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#4b5563] dark:text-white/60">
                  {t.directEmailLabel}
                </p>
                <a
                  href="mailto:casian@me.com"
                  className="mt-0.5 inline-block text-base font-semibold text-[#090b10] underline decoration-[#090b10]/25 underline-offset-4 hover:text-[#1d4ed8] hover:decoration-[#1d4ed8] dark:text-white dark:decoration-white/25 dark:hover:text-[#93c5fd] dark:hover:decoration-[#93c5fd]"
                >
                  casian@me.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#090b10]/12 bg-white text-[#1d4ed8] dark:border-white/12 dark:bg-[#121622] dark:text-[#60a5fa]">
                <CodeBracketSquareIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#4b5563] dark:text-white/60">
                  {t.directBackendLabel}
                </p>
                <a
                  href="https://github.com/CasianBlanaru/CookieShield-Backend"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-block text-sm font-semibold text-[#090b10] underline decoration-[#090b10]/25 underline-offset-4 hover:text-[#1d4ed8] hover:decoration-[#1d4ed8] dark:text-white dark:decoration-white/25 dark:hover:text-[#93c5fd] dark:hover:decoration-[#93c5fd]"
                >
                  CasianBlanaru/CookieShield-Backend
                </a>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/60">{t.responseHint}</p>
          </div>
        </div>

        <div className="contact-card lg:col-span-7">
          <div className="rounded-2xl border border-[#090b10]/12 bg-white p-5 shadow-[0_24px_70px_-32px_rgba(9,11,16,0.18)] dark:border-white/12 dark:bg-[#121622] dark:shadow-[0_24px_70px_-32px_rgba(0,0,0,0.7)] sm:rounded-3xl sm:p-10">
            {submittedId ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-start gap-4 py-8"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ecfdf5] text-[#047857] dark:bg-[#047857]/20 dark:text-[#6ee7b7]">
                  <CheckCircleIcon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#090b10] dark:text-white">
                  {t.successTitle}
                </h3>
                <p className="max-w-lg text-base leading-relaxed text-[#374151] dark:text-white/75">
                  {t.successDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="mt-2 inline-flex min-h-[44px] items-center rounded-full border border-[#090b10]/20 bg-white px-6 py-2.5 text-sm font-semibold text-[#090b10] transition-colors hover:bg-[#f5f6f8] dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
                >
                  {t.sendAnotherBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#b91c1c]/25 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#991b1b] dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-[13px] font-semibold text-[#1f2937] dark:text-white/85"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="min-h-[48px] w-full rounded-xl border border-[#090b10]/16 bg-[#fafbfc] px-3.5 py-2.5 text-base text-[#090b10] placeholder:text-[#6b7280] focus:border-[#1d4ed8] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0b0d12] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] dark:focus:bg-[#0b0d12] sm:min-h-[46px] sm:text-[15px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-[13px] font-semibold text-[#1f2937] dark:text-white/85"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="min-h-[48px] w-full rounded-xl border border-[#090b10]/16 bg-[#fafbfc] px-3.5 py-2.5 text-base text-[#090b10] placeholder:text-[#6b7280] focus:border-[#1d4ed8] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0b0d12] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] dark:focus:bg-[#0b0d12] sm:min-h-[46px] sm:text-[15px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="mb-1.5 block text-[13px] font-semibold text-[#1f2937] dark:text-white/85"
                    >
                      {t.topicLabel}
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as ContactTopic)}
                      className="min-h-[48px] w-full rounded-xl border border-[#090b10]/16 bg-[#fafbfc] px-3.5 py-2.5 text-base text-[#090b10] focus:border-[#1d4ed8] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0b0d12] dark:text-white dark:focus:border-[#60a5fa] dark:focus:bg-[#0b0d12] sm:min-h-[46px] sm:text-[15px]"
                    >
                      <option value="general">{t.topics.general}</option>
                      <option value="agency">{t.topics.agency}</option>
                      <option value="accessibility">{t.topics.accessibility}</option>
                      <option value="backend">{t.topics.backend}</option>
                      <option value="bug">{t.topics.bug}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block text-[13px] font-semibold text-[#1f2937] dark:text-white/85"
                    >
                      {t.subjectLabel}
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      maxLength={140}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.subjectPlaceholder}
                      className="min-h-[48px] w-full rounded-xl border border-[#090b10]/16 bg-[#fafbfc] px-3.5 py-2.5 text-base text-[#090b10] placeholder:text-[#6b7280] focus:border-[#1d4ed8] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0b0d12] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] dark:focus:bg-[#0b0d12] sm:min-h-[46px] sm:text-[15px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-[13px] font-semibold text-[#1f2937] dark:text-white/85"
                  >
                    {t.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={3000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="w-full rounded-xl border border-[#090b10]/16 bg-[#fafbfc] px-3.5 py-3 text-base leading-relaxed text-[#090b10] placeholder:text-[#6b7280] focus:border-[#1d4ed8] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0b0d12] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#60a5fa] dark:focus:bg-[#0b0d12] sm:text-[15px]"
                  />
                </div>

                <div className="flex flex-col items-stretch justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/60">{t.privacyNote}</p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#090b10] px-7 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap dark:bg-white dark:text-[#090b10] sm:w-auto"
                  >
                    <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
                    <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
