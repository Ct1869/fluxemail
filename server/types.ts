export type Provider = 'google' | 'microsoft';

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}

export interface EmailConnection {
  id: string;
  userId: string;
  provider: Provider;
  email: string;
  syncedAt: string;
}

export interface EmailMessage {
  id: string;
  userId: string;
  connectionId: string;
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

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
}
