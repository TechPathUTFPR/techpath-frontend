import { NextResponse } from 'next/server';
import { COOKIE_NAME } from '@/lib/session';

function limpar(response: NextResponse) {
  response.cookies.set({ name: COOKIE_NAME, value: '', path: '/', maxAge: 0 });
  return response;
}

/** POST: botão "Sair". */
export async function POST() {
  return limpar(NextResponse.json({ ok: true }));
}

/** GET: usado quando a API devolve 401 (token expirado) para limpar o cookie e voltar ao login. */
export async function GET(request: Request) {
  const next = new URL(request.url).searchParams.get('next') ?? '/login';
  const destino = next.startsWith('/') && !next.startsWith('//') ? next : '/login';
  return limpar(NextResponse.redirect(new URL(destino, request.url)));
}
