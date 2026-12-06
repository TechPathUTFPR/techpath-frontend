import Link from 'next/link';
import { Abas, ButtonLink, Capa, ProgressBar, Vazio } from '@/components/ui';
import { api } from '@/lib/server-api';
import type { TrilhaResumo } from '@/lib/types';

export const metadata = { title: 'Minhas trilhas — TechPath' };

type Filtro = 'todos' | 'favoritos' | 'recentes';
const OPCOES = [
  { valor: 'todos' as const, rotulo: 'Todos' },
  { valor: 'favoritos' as const, rotulo: 'Favoritos' },
  { valor: 'recentes' as const, rotulo: 'Recentes' },
];

export default async function TrilhasPage({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const { filtro: f } = await searchParams;
  const filtro: Filtro = f === 'favoritos' || f === 'recentes' ? f : 'todos';
  const { data } = await api<{ data: TrilhaResumo[] }>(`/minhas-trilhas?filtro=${filtro}`);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-3 inline-block rounded bg-brand-100 px-2 py-1 text-sm font-bold">Minhas Trilhas</h1>
      <div className="mb-4">
        <Abas opcoes={OPCOES} ativa={filtro} hrefDe={(v) => (v === 'todos' ? '/trilhas' : `/trilhas?filtro=${v}`)} />
      </div>

      {data.length === 0 ? (
        <Vazio>
          {filtro === 'favoritos'
            ? 'Você ainda não favoritou nenhuma trilha.'
            : filtro === 'recentes'
              ? 'Você ainda não avançou em nenhuma trilha.'
              : 'Nenhuma trilha disponível.'}
        </Vazio>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {data.map((t) => (
            <li key={t.areaId}>
              <Link href={`/trilhas/${t.areaId}`} className="group block">
                <Capa codigo={t.codigo} className="h-32 w-full transition-opacity group-hover:opacity-90" />
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold">
                  {t.favorita && <span aria-label="Favorita">★</span>}
                  {t.nome}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <div className="flex-1">
                    <ProgressBar valor={t.progresso} rotulo={`Progresso em ${t.nome}`} />
                  </div>
                  <span className="text-[10px] text-muted">
                    {t.etapasConcluidas}/{t.totalEtapas}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex items-center justify-between">
        <ButtonLink href="/como-funciona" variante="claro">
          Nova Avaliação
        </ButtonLink>
        <ButtonLink href="/inicio" variante="contorno">
          Voltar
        </ButtonLink>
      </div>
    </div>
  );
}
