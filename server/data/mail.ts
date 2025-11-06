import { addMinutes, subMinutes } from 'date-fns';
import type { EmailConnection, EmailMessage } from '../types';

const now = new Date();

const bodySamples = [
  'Wrapped up the onboarding flow update. Take a look before we roll it out—empty states feel a lot lighter now.',
  'Perplexity summary from last night attached. Highlighted the configs that keep surfacing around the outage.',
  'Marketing preview is ready. Hero animation syncs with the copy and the gradients are toned down.',
  'Heads-up: customer success pipeline spikes later this week. Requesting the CSV export to preload priority accounts.',
  'Meeting with the Outlook team locked for Tuesday 10am PT. They want to see multi-account sync and optimistic updates.',
  'Voice note transcription tests look promising. Captured a few edge cases with background noise for review.',
  'We crossed 800 linked inboxes overnight. Monitoring stayed flat so the new fetch window looks safe.',
  'Design jam feedback is in: users love the command palette when we surface the right shortcuts.',
];

const senders = [
  { name: 'Lena Chen', email: 'lena@flux.email' },
  { name: 'Marcus Voss', email: 'marcus@flux.email' },
  { name: 'Priya Patel', email: 'priya@flux.email' },
  { name: 'Diego Lopez', email: 'diego@flux.email' },
];

export const connections: EmailConnection[] = [
  {
    id: 'conn-1',
    userId: 'user-1',
    provider: 'google',
    email: 'demo@flux.email',
    syncedAt: now.toISOString(),
  },
  {
    id: 'conn-2',
    userId: 'user-1',
    provider: 'microsoft',
    email: 'demo-team@flux.email',
    syncedAt: addMinutes(now, -20).toISOString(),
  },
];

export const emails: EmailMessage[] = Array.from({ length: 40 }).map((_, index) => {
  const sender = senders[index % senders.length]!;
  const body = bodySamples[index % bodySamples.length]!;
  const receivedAt = subMinutes(now, index * 37);

  return {
    id: `email-${index + 1}`,
    userId: 'user-1',
    connectionId: index % 2 === 0 ? 'conn-1' : 'conn-2',
    subject: `${body.slice(0, 42)}…`,
    snippet: body.slice(0, 110),
    body,
    fromName: sender.name,
    fromEmail: sender.email,
    toEmails: ['demo@flux.email'],
    receivedAt: receivedAt.toISOString(),
    isRead: index % 3 !== 0,
    isStarred: index % 5 === 0,
    labels: index % 2 === 0 ? ['Product'] : ['Growth'],
  };
});
