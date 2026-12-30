'use client';

import * as React from 'react';
import { Bell, CheckCheck, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { markAllMessagesReadAction } from '@/server/admin-actions';
import { useAction } from '@/hooks/use-action';

export interface NotificationMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  read: boolean;
  createdAt: Date;
}

export function NotificationBell({
  messages,
  unreadCount,
}: {
  messages: NotificationMessage[];
  unreadCount: number;
}) {
  const [open, setOpen] = React.useState(false);

  const { execute, isPending } = useAction({
    action: markAllMessagesReadAction,
    mode: 'toast',
  });

  const handleMarkAllRead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await execute(new FormData());
  };

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        className="relative h-9 w-9"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground shadow">
            {unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-border bg-card p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
            <span className="text-xs font-semibold">
              Notifications ({unreadCount} non {unreadCount > 1 ? 'lus' : 'lu'})
            </span>
            {unreadCount > 0 && (
              <form onSubmit={handleMarkAllRead}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="xs"
                  className="gap-1 text-[11px] font-medium text-primary"
                  isLoading={isPending}
                  loadingText="Marquage…"
                >
                  <CheckCheck className="h-3 w-3" />
                  Tout marquer lu
                </Button>
              </form>
            )}
          </div>

          {messages.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              Aucune notification.
            </p>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-lg border p-2.5 text-xs ${
                    msg.read
                      ? 'border-border bg-background/40 opacity-75'
                      : 'border-primary/40 bg-primary/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-semibold text-foreground truncate">
                      <Mail className="h-3 w-3 shrink-0 text-primary" />
                      {msg.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {new Date(msg.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-muted-foreground">{msg.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}