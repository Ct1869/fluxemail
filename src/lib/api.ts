const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

const jsonHeaders = {
  'Content-Type': 'application/json',
};

const toUrl = (path: string) => {
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
};

const handleResponse = async <T>(response: Response) => {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const message = typeof data.error === 'string' ? data.error : response.statusText;
    throw new Error(message || 'Request failed');
  }
  return (await response.json()) as T;
};

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export const api = {
  async login(email: string, password: string) {
    const response = await fetch(toUrl('/auth/login'), {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<LoginResponse>(response);
  },

  async me(token: string) {
    const response = await fetch(toUrl('/auth/me'), {
      headers: {
        ...jsonHeaders,
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<LoginResponse['user']>(response);
  },

  async inbox(token: string, limit = 15) {
    const response = await fetch(toUrl(`/inbox?limit=${encodeURIComponent(limit)}`), {
      headers: {
        ...jsonHeaders,
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<{
      connections: Array<{
        id: string;
        email: string;
        provider: string;
        syncedAt: string;
      }>;
      emails: Array<{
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
      }>;
    }>(response);
  },
};
