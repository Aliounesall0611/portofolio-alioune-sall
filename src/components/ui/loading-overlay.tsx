'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

interface LoadingOverlayProps {
  isOpen: boolean;
  message?: string;
  progress?: number;
}

export function LoadingOverlay({ isOpen, message = 'Traitement en cours…', progress }: LoadingOverlayProps) {
  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
        role="alertdialog"
        aria-modal="true"
        aria-label={message}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="w-full max-w-md mx-4 rounded-2xl bg-card p-8 shadow-2xl border border-border text-center"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-primary/30 border-t-primary">
            <motion.svg
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-8 w-8 text-primary"
              viewBox="0 0 24 24"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="31.4 31.4"
                strokeDashoffset="31.4"
              />
            </motion.svg>
          </div>
          <p className="font-medium text-lg">{message}</p>
          {progress !== undefined && (
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
              <motion.div
                animate={{ width: `${progress}%` }}
                className="h-full bg-primary transition-all duration-300"
              />
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Ne fermez pas cette page</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}