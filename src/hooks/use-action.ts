'use client';

import { useTransition, useCallback, useState, useRef } from 'react';
import { toast } from 'sonner';
import { redirect } from 'next/navigation';

type ActionFn<TData, TResult> = (data: TData) => Promise<TResult>;

interface UseActionOptions<TData, TResult> {
  action: ActionFn<TData, TResult>;
  mode?: 'inline' | 'toast' | 'overlay';
  loadingMessage?: string;
  onSuccess?: (result: TResult) => void;
  onError?: (error: Error) => void;
  redirectTo?: string;
}

interface UseActionReturn<TData, TResult> {
  execute: (data: TData) => Promise<TResult | null>;
  isPending: boolean;
  error: Error | null;
  reset: () => void;
  overlayOpen: boolean;
  loadingMessage: string;
}

export function useAction<TData, TResult>({
  action,
  mode = 'inline',
  loadingMessage = 'Traitement en cours…',
  onSuccess,
  onError,
  redirectTo,
}: UseActionOptions<TData, TResult>): UseActionReturn<TData, TResult> {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<Error | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);

  // Use refs to store callbacks to prevent recreation
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;

  const execute = useCallback(
    async (data: TData): Promise<TResult | null> => {
      setError(null);
      if (mode === 'overlay') setOverlayOpen(true);

      let result: TResult | null = null;

      await new Promise<void>((resolve) => {
        startTransition(async () => {
          try {
            result = await action(data);

            if (mode === 'toast' || mode === 'overlay') {
              toast.success('Opération réussie');
            }
            onSuccessRef.current?.(result!);

            if (redirectTo) redirect(redirectTo);
          } catch (err) {
            const caughtError = err instanceof Error ? err : new Error(String(err));
            setError(caughtError);
            if (mode === 'toast' || mode === 'overlay') {
              toast.error(caughtError.message || 'Une erreur est survenue');
            }
            onErrorRef.current?.(caughtError);
          } finally {
            if (mode === 'overlay') setOverlayOpen(false);
            resolve();
          }
        });
      });

      return result;
    },
    [action, mode, redirectTo]
  );

  const reset = useCallback(() => {
    setError(null);
    setOverlayOpen(false);
  }, []);

  return { execute, isPending, error, reset, overlayOpen, loadingMessage };
}