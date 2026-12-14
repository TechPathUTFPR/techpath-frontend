import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_NAME, decodeToken } from './session';

export const API_URL = process.env.API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Texto de erro legível a partir do corpo `{ message }` da API. */
export function mensagemDeErro(corpo: unknown, padrao: string): string {
  const m = (corpo as { message?: string | string[] } | null)?.message;
  if (Array.isArray(m)) return m.join(' ');
  return typeof m === 'string' && m ? m : padrao;
}

/** Usuário logado (a partir do cookie httpOnly), ou null. */
export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const payload = decodeToken(token);
  return payload ? { token: token!, ...payload } : null;
}

/**
 * Chamada à API Nest a partir de um Server Component, enviando o token do
 * cookie. 401 => volta ao login (limpando o cookie pela rota /bff/auth/logout).
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = await getSession();
  if (!session) redirect('/login');

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
      Authorization: `Bearer ${session.token}`,
    },
  });

  if (res.status === 401) redirect('/bff/auth/logout?next=/login');
  if (!res.ok) {
    const corpo = await res.json().catch(() => null);
    throw new ApiError(res.status, mensagemDeErro(corpo, `Erro ${res.status}`));
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Igual a api(), mas devolve null em 404 (recurso inexistente/de outro usuário). */
export async function apiOrNull<T>(path: string): Promise<T | null> {
  try {
    return await api<T>(path);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 403)) return null;
    throw e;
  }
}

export function listaDeResposta<T>(corpo: unknown): T[] {
  if (Array.isArray(corpo)) return corpo as T[];
  if (corpo && typeof corpo === 'object' && Array.isArray((corpo as { data?: unknown }).data)) {
    return (corpo as { data: T[] }).data;
  }
  throw new ApiError(502, 'Resposta inválida da API: lista de dados não encontrada.');
}
