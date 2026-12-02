import Link from 'next/link';
import { Abas, ButtonLink, Capa, Vazio } from '@/components/ui';
import { api } from '@/lib/server-api';
import { dataLonga, pct } from '@/lib/format';
import type { AvaliacaoItem, Pagina, TrilhaResumo } from '@/lib/types';

export const metadata = { title: 'Histórico de resultados — TechPath' };

type Filtro = 'todos' | 'favoritos' | 'recentes';
const OPCOES = [
  { valor: 'todos' as const, rotulo: 'Todos' },
  { valor: 'favoritos' as const, rotulo: 'Favoritos' },
  { valor: 'recentes' as const, rotulo: 'Recentes' },
];

export default async function HistoricoPage({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const { filtro: f } = await searchParams;
  const filtro: Filtro = f === 'favoritos' || f === 'recentes' ? f : 'todos';

  const [avaliacoes, trilhas] = await Promise.all([
    api<Pagina<AvaliacaoItem>>('/avaliacoes?limit=100'),
    api<{ data: TrilhaResumo[] }>('/minhas-trilhas'),
  ]);

  const favoritas = new Set(trilhas.data.filter((t) => t.favorita).map((t) => t.areaId));
  const trintaDias = limite30Dias();
  let itens = avaliacoes.data.filter((a) => a.concluidaEm && a.areaResultado);
  // "Favoritos" = resultados cuja área principal tem a trilha favoritada.
  if (filtro === 'favoritos') itens = itens.filter((a) => favoritas.has(a.areaResultado!.id));
  if (filtro === 'recentes') itens = itens.filter((a) => new Date(a.concluidaEm!).getTime() >= trintaDias);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-3 inline-block rounded bg-brand-100 px-2 py-1 text-sm font-bold">Histórico de Resultados</h1>
      <div className="mb-4">
        <Abas opcoes={OPCOES} ativa={filtro} hrefDe={(v) => (v === 'todos' ? '/historico' : `/historico?filtro=${v}`)} />
      </div>

      {itens.length === 0 ? (
        <Vazio>
          {filtro === 'todos'
            ? 'Você ainda não concluiu nenhuma avaliação.'
            : filtro === 'favoritos'
              ? 'Nenhum resultado favorito. Favorite a trilha de uma área para vê-la aqui.'
              : 'Nenhum resultado nos últimos 30 dias.'}
        </Vazio>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {itens.map((a) => (
            <li key={a.id}>
              <Link href={`/resultado/${a.id}/completo`} className="group block">
                <Capa codigo={a.areaResultado!.codigo} className="h-32 w-full transition-opacity group-hover:opacity-90" />
                <p className="mt-1 text-xs font-semibold">
                  {a.areaResultado!.nome} · {pct(a.percentualPrincipal)}
                </p>
                <p className="text-[11px] text-muted">{dataLonga(a.concluidaEm)}</p>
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

function limite30Dias() {
  return Date.now() - 30 * 24 * 60 * 60 * 1000;
}
