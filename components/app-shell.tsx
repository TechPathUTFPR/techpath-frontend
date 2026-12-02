import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from './ui';
import { Nav } from './nav';
import { SairButton } from './sair-button';
import { iniciais } from '@/lib/format';

/**
 * Moldura das telas logadas do Figma: menu lateral lilás (Página Inicial,
 * Trilha, Resultados, Perfil), logo no topo e nome/avatar do usuário à direita.
 */
export function AppShell({
  nome,
  perfil,
  children,
}: {
  nome: string;
  perfil: string;
  children: ReactNode;
}) {
  const admin = perfil === 'ADMIN' || perfil === 'EDITOR';
  const itens = admin
    ? [
        { href: '/admin', rotulo: 'Painel' },
        ...(perfil === 'ADMIN' ? [{ href: '/admin/usuarios', rotulo: 'Usuários' }] : []),
        { href: '/admin/areas', rotulo: 'Áreas' },
        { href: '/admin/trilhas', rotulo: 'Trilhas' },
        { href: '/admin/perguntas', rotulo: 'Perguntas' },
        ...(perfil === 'ADMIN' ? [{ href: '/admin/avaliacoes', rotulo: 'Avaliações' }] : []),
        ...(perfil === 'ADMIN' ? [{ href: '/inicio', rotulo: 'Área do aluno' }] : []),
      ]
    : [
        { href: '/inicio', rotulo: 'Página Inicial' },
        { href: '/trilhas', rotulo: 'Trilha' },
        { href: '/historico', rotulo: 'Resultados' },
        { href: '/perfil', rotulo: 'Perfil' },
      ];

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-44 shrink-0 flex-col gap-6 bg-brand-100 p-4 md:flex">
        <Link href={admin ? '/admin' : '/inicio'} aria-label="TechPath — início">
          <Logo size="sm" />
        </Link>
        <Nav itens={itens} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Link href={admin ? '/admin' : '/inicio'} className="md:hidden" aria-label="TechPath — início">
            <Logo size="sm" />
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <Link href={admin ? '/admin' : '/perfil'} className="flex items-center gap-2 text-xs font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                {iniciais(nome)}
              </span>
              <span className="hidden sm:inline">{nome}</span>
            </Link>
            <SairButton compacto />
          </div>
        </header>

        <nav className="flex gap-2 overflow-x-auto bg-brand-100 px-4 py-2 md:hidden" aria-label="Menu">
          {itens.map((i) => (
            <Link key={i.href} href={i.href} className="whitespace-nowrap rounded-md bg-white px-3 py-1 text-xs font-semibold">
              {i.rotulo}
            </Link>
          ))}
        </nav>

        <main className="flex-1 px-4 pb-10 md:px-8">{children}</main>
      </div>
    </div>
  );
}
