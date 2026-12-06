import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { COOKIE_NAME, decodeToken, homeFor } from '@/lib/session';

/**
 * Proxy do Next.js (antigo middleware): primeira barreira de navegação.
 *  - páginas privadas exigem sessão (senão vai para /login);
 *  - /admin/* só para ADMIN e EDITOR;
 *  - EDITOR não responde avaliações (a API também bloqueia, com 403).
 * A autorização de verdade é feita pelo middleware da API Nest; este arquivo
 * só evita que a pessoa veja telas que a API recusaria.
 */
const PUBLICAS = ['/', '/login', '/cadastro', '/recuperar-senha'];
const SO_USUARIO = ['/inicio', '/avaliacao', '/resultado', '/historico', '/como-funciona'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessao = decodeToken(request.cookies.get(COOKIE_NAME)?.value);
  const redirecionar = (destino: string) =>
    NextResponse.redirect(new URL(destino, request.url));

  if (PUBLICAS.includes(pathname)) {
    // quem já está logado não precisa ver login/cadastro
    if (sessao && pathname !== '/' && pathname !== '/recuperar-senha') {
      return redirecionar(homeFor(sessao.perfil));
    }
    return NextResponse.next();
  }

  if (!sessao) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (sessao.perfil === 'USUARIO') return redirecionar('/inicio');
  } else if (
    sessao.perfil === 'EDITOR' &&
    SO_USUARIO.some((p) => pathname === p || pathname.startsWith(p + '/'))
  ) {
    return redirecionar('/admin');
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|bff|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)'],
};
