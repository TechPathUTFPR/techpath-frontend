import Link from 'next/link';
import { Card } from '@/components/ui';
import { getSession } from '@/lib/server-api';

const TABELAS = [
  { href: '/admin/usuarios', titulo: 'Usuários', tabela: 'usuarios', texto: 'Contas e perfis de acesso.', so: 'ADMIN' },
  { href: '/admin/areas', titulo: 'Áreas', tabela: 'areas', texto: 'As 6 áreas de TI avaliadas.' },
  { href: '/admin/trilhas', titulo: 'Trilhas', tabela: 'trilhas_conteudo', texto: 'Etapas de estudo de cada área (1:N).' },
  { href: '/admin/perguntas', titulo: 'Perguntas', tabela: 'perguntas', texto: 'Afirmações do questionário, com alternativas (1:N) e pesos por área (N:N).' },
  { href: '/admin/avaliacoes', titulo: 'Avaliações', tabela: 'avaliacoes', texto: 'Avaliações, respostas e resultados.', so: 'ADMIN' },
];

export default async function AdminHome() {
  const sessao = await getSession();
  const itens = TABELAS.filter((t) => !t.so || t.so === sessao?.perfil);
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-xl font-bold">Painel de gestão</h1>
      <p className="mb-5 text-xs text-muted">
        Você está logado como <strong>{sessao?.perfil}</strong>.{' '}
        {sessao?.perfil === 'EDITOR'
          ? 'O EDITOR gerencia o catálogo (áreas, trilhas, perguntas, alternativas e pesos).'
          : 'O ADMIN tem acesso a todas as tabelas, inclusive usuários e avaliações.'}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {itens.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="block">
              <Card className="h-full border border-line p-4 transition-colors hover:bg-brand-50">
                <p className="text-sm font-bold">{t.titulo}</p>
                <p className="text-[11px] font-mono text-brand-600">{t.tabela}</p>
                <p className="mt-1 text-xs text-muted">{t.texto}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
