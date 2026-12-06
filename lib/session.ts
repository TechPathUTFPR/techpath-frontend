export const COOKIE_NAME = 'tp_token';

export type Perfil = 'ADMIN' | 'EDITOR' | 'USUARIO';

export interface TokenPayload {
  sub: string;
  email: string;
  perfil: Perfil;
  exp: number;
}

/**
 * Lê o payload do JWT SEM verificar a assinatura (quem verifica é a API Nest).
 * Serve apenas para decisões de navegação (redirecionar, esconder menus).
 * Funciona no Edge (proxy.ts) e no Node.
 */
export function decodeToken(token: string | undefined): TokenPayload | null {
  if (!token) return null;
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    const payload = JSON.parse(json) as TokenPayload;
    if (!payload.exp || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Página inicial de cada perfil depois do login. */
export function homeFor(perfil: Perfil | undefined): string {
  return perfil === 'ADMIN' || perfil === 'EDITOR' ? '/admin' : '/inicio';
}
