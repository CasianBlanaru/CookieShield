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

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/40 p-4 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm rounded-xl border border-[#0f1115]/10 bg-white p-6 shadow-2xl"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669]">
              <CheckIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-semibold text-[#0f1115]">{t.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#525866]">{message}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[#0f1115] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#232730]"
            >
              {t.button}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}