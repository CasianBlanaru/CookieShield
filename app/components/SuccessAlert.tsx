'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckIcon } from '@heroicons/react/24/outline';
import { useLanguage } from './LanguageProvider';
import { getTranslations } from '../lib/i18n';

interface SuccessAlertProps {
  message: string;
  onClose?: () => void;
  autoClose?: boolean;
  autoCloseTime?: number;
}

export default function SuccessAlert({
  message,
  onClose,
  autoClose = true,
  autoCloseTime = 4000,
}: SuccessAlertProps) {
  const { lang } = useLanguage();
  const t = getTranslations(lang).successAlert;

  useEffect(() => {
    if (autoClose && onClose) {
      const timer = setTimeout(onClose, autoCloseTime);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose, autoCloseTime]);

  useEffect(() => {
    if (!onClose) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/45 p-4 backdrop-blur-sm"
      >
        <motion.div
          key="success-alert-card"
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm rounded-2xl border border-[#0f1115]/10 bg-white p-6 shadow-2xl dark:border-white/12 dark:bg-[#121622]"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669] dark:bg-emerald-500/20 dark:text-emerald-300">
              <CheckIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-semibold text-[#0f1115] dark:text-white">{t.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#525866] dark:text-white/75">{message}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0f1115] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#232730] active:scale-[0.98] dark:bg-white dark:text-[#090b10] dark:hover:bg-white/90 sm:w-auto"
            >
              {t.button}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}