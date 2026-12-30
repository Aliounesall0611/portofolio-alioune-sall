'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { Send, CheckCircle2, Mail, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { submitContactMessageAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export default function ContactPage() {
  const locale = useLocale() as 'fr' | 'en';
  const [submitted, setSubmitted] = React.useState(false);

  const { execute, isPending } = useAction({
    action: submitContactMessageAction,
    mode: 'toast',
    onSuccess: () => setSubmitted(true),
  });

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
          {locale === 'fr' ? 'Entrons en contact' : 'Get in Touch'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Pour une opportunité de stage, un projet collaboratif ou un échange académique.'
            : 'For an internship opportunity, collaborative project, or academic discussion.'}
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-border bg-card/60 p-6 h-fit">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h2 className="text-sm font-semibold">
                {locale === 'fr' ? 'Localisation' : 'Location'}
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
                {locale === 'fr' ? 'Message envoyé !' : 'Message sent!'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {locale === 'fr'
                  ? 'Merci pour votre message. Il a bien été enregistré et je vous répondrai rapidement.'
                  : 'Thank you for reaching out. Your message has been saved and I will reply shortly.'}
              </p>
              <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                {locale === 'fr' ? 'Envoyer un autre message' : 'Send another message'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-sm font-medium">
                    {locale === 'fr' ? 'Nom complet' : 'Full name'}
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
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
                  {locale === 'fr' ? 'Sujet' : 'Subject'}
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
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
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                className="gap-2"
                isLoading={isPending}
                loadingText={locale === 'fr' ? 'Envoi en cours...' : 'Sending...'}
              >
                <Send className="h-4 w-4" />
                {locale === 'fr' ? 'Envoyer le message' : 'Send message'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}