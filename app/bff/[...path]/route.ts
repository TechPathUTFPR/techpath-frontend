import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_NAME } from '@/lib/session';
import { API_URL } from '@/lib/server-api';

/**
 * Proxy (Backend for Frontend): o navegador chama /bff/<rota da API Nest> no
 * próprio site; aqui o token do cookie httpOnly vira o header Authorization.
 * Quem decide permissões é o middleware da API Nest, não este arquivo.
 */
async function repassar(
  request: Request,
  ctx: { params: Promise<{ path: string[] }> },
) {
  const { path } = await ctx.params;
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const url = new URL(request.url);
  const destino = `${API_URL}/${path.map(encodeURIComponent).join('/')}${url.search}`;

  const temCorpo = !['GET', 'HEAD'].includes(request.method);
  const res = await fetch(destino, {
    method: request.method,
    headers: {
      ...(temCorpo ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: temCorpo ? await request.text() : undefined,
    cache: 'no-store',
  }).catch(() => null);

  if (!res) {
    return NextResponse.json(
      { message: 'Não foi possível falar com o servidor. Tente novamente.' },
      { status: 502 },
    );
  }

  const headers = new Headers();
  for (const nome of ['content-type', 'content-disposition', 'content-length', 'cache-control', 'accept-ranges']) {
    const valor = res.headers.get(nome);
    if (valor) headers.set(nome, valor);
  }
  return new Response(res.status === 204 ? null : res.body, {
    status: res.status,
    headers,
  });
}

export const GET = repassar;
export const POST = repassar;
export const PUT = repassar;
export const PATCH = repassar;
export const DELETE = repassar;
