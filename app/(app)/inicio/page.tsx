import Link from 'next/link';
import { Capa, Card, ButtonLink } from '@/components/ui';
import { api, listaDeResposta } from '@/lib/server-api';
import { dataLonga, pct, primeiroNome } from '@/lib/format';
import type { AvaliacaoItem, Usuario } from '@/lib/types';

export const metadata = { title: 'Página inicial — TechPath' };

export default async function InicioPage() {
  const [usuario, avaliacoesResposta] = await Promise.all([
    api<Usuario>('/auth/me'),
    api<unknown>('/avaliacoes?limit=50'),
  ]);
  const avaliacoes = listaDeResposta<AvaliacaoItem>(avaliacoesResposta);
  const ultima = avaliacoes.find((a) => a.concluidaEm && a.areaResultado) ?? null;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-bold">Olá, {primeiroNome(usuario.nome)}!</h1>
      <p className="mb-4 text-xs text-muted">Continue explorando seu caminho.</p>

      <section aria-label="Seu último resultado" className="rounded-xl bg-brand-100 p-5 md:p-8">
        {ultima ? (
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold">Seu último resultado!</p>
              <p className="text-[11px] text-muted">{dataLonga(ultima.concluidaEm)}</p>
              <p className="mt-2 text-2xl font-extrabold leading-tight md:text-3xl">{ultima.areaResultado!.nome}</p>
              <p className="text-[11px] text-muted">{pct(ultima.percentualPrincipal)} de afinidade</p>
            </div>
            <Capa codigo={ultima.areaResultado!.codigo} className="h-24 w-24 shrink-0 md:h-28 md:w-28" />
          </div>
        ) : (
          <div>
            <p className="text-sm font-bold">Você ainda não fez nenhuma avaliação.</p>
            <p className="mt-1 text-xs text-muted">
              Responda ao questionário e descubra quais áreas de TI combinam mais com você.
            </p>
          </div>
        )}
        <div className="mt-5">
          {ultima ? (
            <ButtonLink href={`/resultado/${ultima.id}/completo`} variante="escuro" className="w-full">
              Ver resultado
            </ButtonLink>
          ) : (
            <ButtonLink href="/como-funciona" className="w-full">
              Começar minha avaliação
            </ButtonLink>
          )}
        </div>
      </section>

      <h2 className="mt-8 mb-3 text-sm font-bold">O que você quer fazer agora?</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Atalho href="/como-funciona" titulo="Nova avaliação" texto="Descubra se seu perfil mudou" />
        <Atalho
          href={ultima?.areaResultadoId ? `/trilhas/${ultima.areaResultadoId}` : '/trilhas'}
          titulo="Continuar Trilha"
          texto="Continue sua jornada de estudos"
        />
      </div>
    </div>
  );
}

function Atalho({ href, titulo, texto }: { href: string; titulo: string; texto: string }) {
  return (
    <Link href={href} className="block">
      <Card className="border border-line p-6 text-center transition-colors hover:bg-brand-50">
        <p className="text-sm font-bold">{titulo}</p>
        <p className="mt-1 text-[11px] text-muted">{texto}</p>
      </Card>
    </Link>
  );
}
