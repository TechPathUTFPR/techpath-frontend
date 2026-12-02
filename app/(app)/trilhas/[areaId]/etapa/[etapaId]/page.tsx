import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ButtonLink, Card } from '@/components/ui';
import { apiOrNull } from '@/lib/server-api';
import { ConcluirButton } from './concluir-button';
import type { TrilhaDetalhe } from '@/lib/types';

export const metadata = { title: 'Etapa da trilha — TechPath' };

export default async function EtapaPage({ params }: { params: Promise<{ areaId: string; etapaId: string }> }) {
  const { areaId, etapaId } = await params;
  const trilha = await apiOrNull<TrilhaDetalhe>(`/minhas-trilhas/${areaId}`);
  const indice = trilha?.etapas.findIndex((e) => e.id === etapaId) ?? -1;
  if (!trilha || indice < 0) notFound();

  const etapa = trilha.etapas[indice];
  const anterior = trilha.etapas[indice - 1];

  return (
    <div className="mx-auto mt-2 max-w-3xl">
      <Card className="p-6 md:p-8">
        <p className="mb-3 inline-block rounded border border-line px-2 py-0.5 text-[10px] font-semibold">
          Etapa {etapa.numero} de {trilha.totalEtapas}
        </p>
        <h1 className="text-xl font-extrabold">{etapa.titulo}</h1>
        <p className="text-xs text-muted">{etapa.descricao}</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <section aria-labelledby="porque">
            <h2 id="porque" className="mb-2 text-xs font-bold">
              Por que é importante?
            </h2>
            <div className="min-h-32 rounded-lg border border-line p-3 text-xs leading-relaxed">
              {etapa.motivo ?? 'Esta etapa ainda não tem uma justificativa cadastrada.'}
            </div>
          </section>
          <section aria-labelledby="aprender">
            <h2 id="aprender" className="mb-2 text-xs font-bold">
              O que você vai aprender?
            </h2>
            <div className="min-h-32 rounded-lg border border-line p-3 text-xs">
              {etapa.topicos.length > 0 ? (
                <ol className="list-decimal space-y-1 pl-4">
                  {etapa.topicos.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted">Nenhum tópico cadastrado.</p>
              )}
            </div>
          </section>
        </div>

        {etapa.url && (
          <p className="mt-4 text-xs">
            Material de apoio:{' '}
            <a href={etapa.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 underline">
              abrir {etapa.tipo} ({etapa.nivel})
            </a>
          </p>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {anterior ? (
            <ButtonLink href={`/trilhas/${areaId}/etapa/${anterior.id}`} variante="claro">
              Voltar para a etapa anterior
            </ButtonLink>
          ) : (
            <ButtonLink href={`/trilhas/${areaId}`} variante="claro">
              Voltar para a trilha
            </ButtonLink>
          )}
          <ConcluirButton areaId={areaId} etapaId={etapa.id} concluida={etapa.concluida} />
        </div>
        <p className="mt-3 text-center text-[11px]">
          <Link href={`/trilhas/${areaId}`} className="text-muted underline">
            Ver todas as etapas
          </Link>
        </p>
      </Card>
    </div>
  );
}
