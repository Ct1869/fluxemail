import jwt from 'jsonwebtoken';
import type { AuthTokenPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'flux-email-dev-secret';
const TOKEN_EXPIRES_IN = '2h';

export const createToken = (payload: AuthTokenPayload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
};

export const verifyToken = (token: string): AuthTokenPayload => {
  return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
};
