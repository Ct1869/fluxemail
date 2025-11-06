import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

import { users } from './data/users';
import { connections, emails } from './data/mail';
import { createToken } from './utils/token';
import { requireAuth, type AuthenticatedRequest } from './middleware/auth';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid credentials payload.' });
  }

  const { email, password } = parsed.data;
  const user = users.find((candidate) => candidate.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createToken({ sub: user.id, email: user.email, name: user.name });
  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = users.find((candidate) => candidate.id === req.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({
    id: user.id,
    email: user.email,
    name: user.name,
  });
});

app.get('/api/inbox', requireAuth, (req: AuthenticatedRequest, res) => {
  const limitParam = Number(req.query.limit);
  const limit = Number.isFinite(limitParam) ? Math.max(1, Math.min(50, limitParam)) : 15;

  const userConnections = connections.filter((connection) => connection.userId === req.userId);
  const userEmails = emails
    .filter((message) => message.userId === req.userId)
    .sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1))
    .slice(0, limit);

  return res.json({
    connections: userConnections,
    emails: userEmails,
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`[flux-email] API server listening at http://localhost:${PORT}`);
});
