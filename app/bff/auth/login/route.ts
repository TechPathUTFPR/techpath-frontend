import { NextResponse } from 'next/server';
import { cookieOptions } from '@/lib/cookie';
import { homeFor } from '@/lib/session';
import { API_URL } from '@/lib/server-api';

/** Login: chama POST /auth/login da API e guarda o JWT em cookie httpOnly. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const res = await fetch(`${API_URL}/auth/login`, {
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

  const response = NextResponse.json({
    usuario: data.usuario,
    redirectTo: homeFor(data.usuario?.perfil),
  });
  response.cookies.set({ ...cookieOptions(data.expiresIn ?? 3600), value: data.accessToken });
  return response;
}
