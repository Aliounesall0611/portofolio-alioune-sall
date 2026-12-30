'use client';

import { Toaster } from 'sonner';

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: 'rounded-xl border border-border bg-card text-foreground shadow-lg',
          description: 'text-sm text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground hover:bg-primary/80',
          cancelButton: 'bg-muted text-muted-foreground hover:bg-muted/80',
        },
        duration: 4000,
      }}
    />
  );
}