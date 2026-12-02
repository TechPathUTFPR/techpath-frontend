import { COOKIE_NAME } from './session';

/** Opções do cookie de sessão: httpOnly (JS do navegador não lê o token). */
export const cookieOptions = (maxAgeSeconds: number) => ({
  name: COOKIE_NAME,
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.COOKIE_SECURE === 'true',
  path: '/',
  maxAge: maxAgeSeconds,
});
