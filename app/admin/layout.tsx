import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { api, getSession } from '@/lib/server-api';
import type { Usuario } from '@/lib/types';

/** Painel de gestão (ADMIN e EDITOR). A API também confere o perfil em cada rota. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const sessao = await getSession();
  if (!sessao) redirect('/login');
  if (sessao.perfil === 'USUARIO') redirect('/inicio');
  const usuario = await api<Usuario>('/auth/me');
  return (
    <AppShell nome={usuario.nome} perfil={usuario.perfil}>
      {children}
    </AppShell>
  );
}

export const metadata = { title: 'Painel — TechPath' };
