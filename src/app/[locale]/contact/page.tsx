'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Send, CheckCircle2, Mail, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { submitContactMessageAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export default function ContactPage() {
  const t = useTranslations('Contact');
  const [submitted, setSubmitted] = React.useState(false);

  const { execute, isPending } = useAction({
    action: submitContactMessageAction,
    mode: 'toast',
    onSuccess: () => setSubmitted(true),
  });

  React.useEffect(() => {
    const timestampInput = document.getElementById('form-timestamp') as HTMLInputElement;
    if (timestampInput) {
      timestampInput.value = Date.now().toString();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await execute(formData);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono text-primary">
          <Mail className="h-3.5 w-3.5" />
          Contact
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t('getInTouch')}
        </h1>
        <p className="text-muted-foreground">
          {t('description')}
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-border bg-card/60 p-6 h-fit">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h2 className="text-sm font-semibold">
                {t('location')}
              </h2>
              <p className="text-sm text-muted-foreground">Bambey, Diourbel, Sénégal</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h2 className="text-sm font-semibold">Email</h2>
              <p className="text-sm font-mono text-muted-foreground">sallalioune57@gmail.com</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 rounded-xl border border-border bg-card/70 p-6">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-primary" />
              <h2 className="text-xl font-bold">
                {t('messageSent')}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t('messageSentDesc')}
              </p>
              <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                {t('sendAnotherMessage')}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot invisible pour détecter les bots */}
              <input type="hidden" name="website" value="" tabIndex={-1} autoComplete="off" />
              {/* Timestamp anti-bot : soumission < 3s = suspect */}
              <input type="hidden" name="timestamp" id="form-timestamp" value="" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-sm font-medium">
                    {t('fullName')}
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    maxLength={80}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-sm font-medium">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="subject" className="text-sm font-medium">
                  {t('subject')}
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={120}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="message" className="text-sm font-medium">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  maxLength={5000}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                className="gap-2"
                isLoading={isPending}
                loadingText={t('sending')}
              >
                <Send className="h-4 w-4" />
                {t('sendMessage')}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}