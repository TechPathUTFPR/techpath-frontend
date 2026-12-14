import { notFound } from 'next/navigation';
import { ButtonLink, Capa, Card } from '@/components/ui';
import { apiOrNull, api } from '@/lib/server-api';
import { pct, primeiroNome } from '@/lib/format';
import type { Resultado, Usuario } from '@/lib/types';

export const metadata = { title: 'Parabéns! — TechPath' };

/** "Parabéns, Luiz! Você concluiu a avaliação." (Figma, história de usuário 01) */
export default async function ResultadoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [usuario, resultado] = await Promise.all([api<Usuario>('/auth/me'), apiOrNull<Resultado>(`/avaliacoes/${id}/resultados`)]);
  if (!resultado || !resultado.concluidaEm || !resultado.areaResultado || !Array.isArray(resultado.ranking) || resultado.ranking.length === 0) notFound();

  const principal = resultado.ranking[0];
  return (
    <div className="mx-auto mt-4 max-w-2xl">
      <Card className="p-6 md:p-8">
        <h1 className="text-xl font-extrabold">Parabéns, {primeiroNome(usuario.nome)}!</h1>
        <p className="text-xs text-muted">Você concluiu a avaliação.</p>
        <p className="mt-4 text-center text-xs font-semibold">Aqui está o seu resultado</p>

        <div className="mt-2 flex items-center justify-between gap-4 rounded-xl bg-brand-100 p-5">
          <div>
            <p className="text-[11px] font-semibold">Sua principal afinidade é</p>
            <p className="text-2xl font-extrabold leading-tight">{resultado.areaResultado.nome}</p>
            <p className="text-[11px] text-muted">{pct(principal?.percentual)} de afinidade</p>
            {resultado.perfilHibrido && (
              <p className="mt-2 text-xs font-semibold text-brand-700">
                Perfil híbrido: {resultado.areasPrincipais.map((a) => a.nome).join(' e ')}.
              </p>
            )}
          </div>
          <Capa codigo={resultado.areaResultado.codigo} className="h-24 w-24 shrink-0" />
        </div>
        {principal && <p className="mt-3 text-xs text-muted">{principal.descricao}</p>}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <ButtonLink href={`/trilhas/${resultado.areaResultado.id}`} variante="claro">
            Ver minha trilha de estudos
          </ButtonLink>
          <ButtonLink href={`/resultado/${id}/completo`} variante="claro">
            Ver resultado completo
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
