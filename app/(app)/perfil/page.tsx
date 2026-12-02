import Link from 'next/link';
import { Card } from '@/components/ui';
import { SairButton } from '@/components/sair-button';
import { api } from '@/lib/server-api';
import { iniciais } from '@/lib/format';
import type { Usuario } from '@/lib/types';

export const metadata = { title: 'Meu perfil — TechPath' };

export default async function PerfilPage() {
  const usuario = await api<Usuario>('/auth/me');
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-sm font-bold">Meu Perfil</h1>

      <div className="mt-4 flex flex-col items-center">
        <span className="flex h-32 w-32 items-center justify-center rounded-full bg-brand-600 text-4xl font-extrabold text-white" aria-hidden>
          {iniciais(usuario.nome)}
        </span>
        <p className="mt-3 text-sm font-semibold">{usuario.nome}</p>
        <p className="text-[11px] text-muted">{usuario.email}</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Atalho href="/trilhas">Minhas Trilhas</Atalho>
        <Atalho href="/historico">Histórico de Resultados</Atalho>
        <Atalho href="/perfil/editar">Editar Cadastro</Atalho>
      </div>

      <div className="mt-6">
        <SairButton />
      </div>
    </div>
  );
}

function Atalho({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block">
      <Card className="flex h-24 items-center justify-center border-2 border-line p-3 text-center text-xs font-bold transition-colors hover:bg-brand-50">
        {children}
      </Card>
    </Link>
  );
}
