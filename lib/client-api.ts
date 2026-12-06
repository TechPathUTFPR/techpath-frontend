/**
 * Chamadas feitas pelo navegador: sempre para /bff/<rota da API Nest>
 * (o proxy do Next acrescenta o token do cookie httpOnly).
 */
export class ClientApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function clientApi<T = unknown>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(`/bff${path}`, {
    method: init.method ?? 'GET',
    headers: init.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });

  if (res.status === 401) {
    window.location.href = '/bff/auth/logout?next=/login';
    throw new ClientApiError(401, 'Sessão expirada.');
  }
  if (!res.ok) {
    const corpo = await res.json().catch(() => null);
    const m = corpo?.message;
    throw new ClientApiError(res.status, Array.isArray(m) ? m.join(' ') : m || `Erro ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
