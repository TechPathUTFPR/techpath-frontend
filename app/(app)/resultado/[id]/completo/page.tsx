import { notFound } from 'next/navigation';
import { Alerta, ButtonLink, Capa, Card, ProgressBar } from '@/components/ui';
import { apiOrNull } from '@/lib/server-api';
import { pct } from '@/lib/format';
import type { Resultado } from '@/lib/types';

export const metadata = { title: 'Resultado completo — TechPath' };

/** Resultado completo: principal afinidade, descrição da área e ranking das outras áreas. */
export default async function ResultadoCompletoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resultado = await apiOrNull<Resultado>(`/avaliacoes/${id}/resultados`);
  if (!resultado || !resultado.concluidaEm || !resultado.areaResultado || !Array.isArray(resultado.ranking) || resultado.ranking.length === 0) notFound();

  const [principal, ...outras] = resultado.ranking;
  const avisos: string[] = [];
  const nomesPrincipais = resultado.areasPrincipais.map((a) => a.nome);
  if (resultado.perfilHibrido) avisos.push(`Perfil híbrido: você tem a mesma afinidade com ${nomesPrincipais.join(' e ')}.`);
  if (resultado.perfilEmDescoberta)
    avisos.push(`Você ainda não tem uma preferência forte por uma área. Explore as duas primeiras do ranking: ${resultado.ranking.slice(0, 2).map((a) => a.nome).join(' e ')}.`);
  if (resultado.respostasUniformes)
    avisos.push('Você escolheu a mesma opção em todas as perguntas. Considere refazer o questionário com mais atenção.');

  return (
    <div className="mx-auto mt-4 max-w-3xl">
      <section className="flex items-center justify-between gap-4 rounded-xl bg-brand-100 p-5 md:p-6">
        <div>
          <p className="text-[11px] font-semibold">Sua principal afinidade é</p>
          <h1 className="text-2xl font-extrabold leading-tight">{resultado.areaResultado.nome}</h1>
          <p className="text-[11px] text-muted">{pct(principal.percentual)} de afinidade</p>
        </div>
        <Capa codigo={resultado.areaResultado.codigo} className="h-20 w-28 shrink-0" />
      </section>

      {avisos.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {avisos.map((a) => (
            <Alerta key={a} tipo="info">
              {a}
            </Alerta>
          ))}
        </div>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card className="border border-line p-4">
          <p className="text-xs leading-relaxed">
            <strong>{principal.nome}</strong> é uma área que {principal.descricao.charAt(0).toLowerCase()}
            {principal.descricao.slice(1)}
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">{principal.justificativa}</p>
        </Card>

        <Card className="border border-line p-4">
          <h2 className="mb-3 text-xs font-bold">Outras áreas</h2>
          <ul className="flex flex-col gap-3">
            {outras.map((a) => (
              <li key={a.areaId}>
                <div className="mb-1 flex justify-between text-[11px] font-semibold">
                  <span>{a.nome}</span>
                  <span>{pct(a.percentual)}</span>
                </div>
                <ProgressBar valor={a.percentual} rotulo={`Afinidade com ${a.nome}`} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={`/trilhas/${resultado.areaResultado.id}`} variante="claro" className="flex-1">
          Ver minha trilha de estudos
        </ButtonLink>
        <a
          href={`/bff/avaliacoes/${id}/relatorio`}
          className="inline-flex flex-1 items-center justify-center rounded-md border border-line bg-white px-5 py-2.5 text-sm font-semibold hover:bg-brand-50"
        >
          Baixar relatório (PDF)
        </a>
      </div>
    </div>
  );
}
