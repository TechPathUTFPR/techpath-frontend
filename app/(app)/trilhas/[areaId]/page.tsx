import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Capa, Card, ProgressBar } from '@/components/ui';
import { apiOrNull } from '@/lib/server-api';
import { FavoritoButton } from './favorito-button';
import type { TrilhaDetalhe } from '@/lib/types';

export const metadata = { title: 'Trilha de estudos — TechPath' };

/** Trilha de uma área: cabeçalho com progresso e a linha do tempo de etapas. */
export default async function TrilhaPage({ params }: { params: Promise<{ areaId: string }> }) {
  const { areaId } = await params;
  const trilha = await apiOrNull<TrilhaDetalhe>(`/minhas-trilhas/${areaId}`);
  if (!trilha) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-2 inline-block rounded border border-brand-200 bg-white px-2 py-0.5 text-[11px] font-semibold">
        <Link href="/trilhas">Trilhas</Link>
      </p>

      <section className="flex items-center justify-between gap-4 rounded-xl bg-brand-100 p-4 md:p-5">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold leading-tight">{trilha.nome}</h1>
          <div className="mt-3 max-w-xs">
            <div className="mb-1 flex justify-between text-[11px] font-semibold">
              <span>Seu progresso</span>
              <span>{trilha.progresso}%</span>
            </div>
            <ProgressBar valor={trilha.progresso} rotulo="Seu progresso na trilha" />
            <p className="mt-1 text-[10px] text-muted">
              {trilha.etapasConcluidas} de {trilha.totalEtapas} etapas
            </p>
          </div>
          <div className="mt-3">
            <FavoritoButton areaId={trilha.areaId} inicial={trilha.favorita} />
          </div>
        </div>
        <Capa codigo={trilha.codigo} className="h-24 w-24 shrink-0" />
      </section>

      <ol className="relative mt-6 flex flex-col gap-3 pl-8">
        <span aria-hidden className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-brand-200" />
        {trilha.etapas.map((e) => {
          const proxima = e.id === trilha.proximaEtapaId;
          return (
            <li key={e.id} className="relative">
              <span
                aria-hidden
                className={`absolute -left-8 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                  e.concluida
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : proxima
                      ? 'border-brand-600 bg-white text-brand-600'
                      : 'border-line bg-line text-white'
                }`}
              >
                {e.concluida ? '✓' : ''}
              </span>
              <Link href={`/trilhas/${trilha.areaId}/etapa/${e.id}`} className="block">
                <Card className="flex items-center justify-between gap-3 p-3 transition-colors hover:bg-brand-50">
                  <div>
                    <p className="text-[11px] font-bold">
                      {e.numero}. {e.titulo}
                    </p>
                    <p className="text-[11px] text-muted">{e.descricao}</p>
                  </div>
                  <span aria-hidden className="text-muted">
                    ›
                  </span>
                </Card>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
