import { NextResponse } from 'next/server';
import { cookieOptions } from '@/lib/cookie';
import { API_URL } from '@/lib/server-api';

/** Cadastro: chama POST /auth/register (perfil USUARIO) e já inicia a sessão. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  }).catch(() => null);

  if (!res) {
    return NextResponse.json(
      { message: 'Não foi possível falar com o servidor. Tente novamente.' },
      { status: 502 },
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return NextResponse.json(data, { status: res.status });

  const response = NextResponse.json({ usuario: data.usuario, redirectTo: '/inicio' }, { status: 201 });
  response.cookies.set({ ...cookieOptions(data.expiresIn ?? 3600), value: data.accessToken });
  return response;
}
