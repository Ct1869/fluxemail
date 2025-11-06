export type Provider = 'google' | 'microsoft';

export interface BackendUser {
  id: string;
  email: string;
  name: string;
}

export interface BackendConnection {
  id: string;
  email: string;
  provider: Provider;
  syncedAt: string;
}

export interface BackendEmail {
  id: string;
  subject: string;
  snippet: string;
  body: string;
  fromName: string;
  fromEmail: string;
  toEmails: string[];
  receivedAt: string;
  isRead: boolean;
  isStarred: boolean;
  labels: string[];
}
