import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { api, getSession } from '@/lib/server-api';
import type { Usuario } from '@/lib/types';

/** Todas as telas logadas passam por aqui: confirma o usuário na API (GET /auth/me). */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sessao = await getSession();
  if (!sessao) redirect('/login');
  const usuario = await api<Usuario>('/auth/me');

  return (
    <AppShell nome={usuario.nome} perfil={usuario.perfil}>
      {children}
    </AppShell>
  );
}
