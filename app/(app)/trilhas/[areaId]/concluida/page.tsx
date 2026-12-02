import { notFound } from 'next/navigation';
import { ButtonLink, Card, ProgressBar } from '@/components/ui';
import { apiOrNull } from '@/lib/server-api';
import type { TrilhaDetalhe } from '@/lib/types';

export const metadata = { title: 'Etapa concluída — TechPath' };

export default async function EtapaConcluidaPage({
  params,
}: {
  params: Promise<{ areaId: string }>;
}) {
  const { areaId } = await params;
  const trilha = await apiOrNull<TrilhaDetalhe>(`/minhas-trilhas/${areaId}`);
  if (!trilha) notFound();

  const proxima = trilha.etapas.find((e) => e.id === trilha.proximaEtapaId);
  const terminou = !proxima;

  return (
    <div className="mx-auto mt-4 max-w-2xl">
      <Card className="p-6 text-center md:p-8">
        <span aria-hidden className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ok text-2xl text-white">
          ✓
        </span>
        <h1 className="mt-3 text-xl font-extrabold">{terminou ? 'Trilha concluída!' : 'Etapa Concluída!'}</h1>
        <p className="mt-1 text-xs text-muted">
          {terminou
            ? `Você concluiu todas as etapas da trilha de ${trilha.nome}. Parabéns!`
            : `Você deu mais um passo na sua jornada de ${trilha.nome}!`}
        </p>

        <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
          {proxima && (
            <div className="rounded-lg bg-brand-100 p-3">
              <p className="text-[11px] font-semibold">Próxima etapa</p>
              <p className="text-sm font-extrabold">
                {proxima.numero}. {proxima.titulo}
              </p>
            </div>
          )}
          <div className="rounded-lg border border-line p-3">
            <div className="mb-1 flex justify-between text-[11px] font-semibold">
              <span>Seu progresso na trilha</span>
              <span>{trilha.progresso}%</span>
            </div>
            <ProgressBar valor={trilha.progresso} rotulo="Seu progresso na trilha" />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {proxima && (
            <ButtonLink href={`/trilhas/${areaId}/etapa/${proxima.id}`} variante="primario">
              Ir para a próxima etapa
            </ButtonLink>
          )}
          <ButtonLink href={`/trilhas/${areaId}`} variante="claro">
            Ver minha trilha de estudos
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
