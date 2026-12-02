'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Alerta, Button, Card, ProgressBar } from '@/components/ui';
import { clientApi } from '@/lib/client-api';
import type { Questionario } from '@/lib/types';

const CHAVE = 'techpath:avaliacao-em-andamento';

interface Rascunho {
  avaliacaoId: string;
  respostas: Record<string, string>; // perguntaId -> alternativaId
  indice: number;
}

/**
 * Questionário (uma pergunta por vez, como no Figma): barra de progresso,
 * alternativas da escala 0-4, Voltar/Próxima. A avaliação é criada no servidor
 * ao abrir a tela; ao concluir, as 30 respostas são salvas em lote
 * (PUT /avaliacoes/:id/respostas) e o resultado é calculado pela API.
 */
export function Questionnaire({ questionario }: { questionario: Questionario }) {
  const router = useRouter();
  const { perguntas } = questionario;
  const [avaliacaoId, setAvaliacaoId] = useState<string | null>(null);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [indice, setIndice] = useState(0);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const iniciou = useRef(false);

  // Retoma o rascunho (se a pessoa atualizou a página) ou cria uma avaliação nova.
  useEffect(() => {
    if (iniciou.current) return;
    iniciou.current = true;
    (async () => {
      try {
        const salvo = sessionStorage.getItem(CHAVE);
        if (salvo) {
          const r = JSON.parse(salvo) as Rascunho;
          const valido = Object.keys(r.respostas).every((id) => perguntas.some((p) => p.id === id));
          if (valido && r.avaliacaoId) {
            setAvaliacaoId(r.avaliacaoId);
            setRespostas(r.respostas);
            setIndice(Math.min(r.indice, perguntas.length - 1));
            return;
          }
        }
      } catch {
        /* rascunho inválido: começa do zero */
      }
      try {
        const nova = await clientApi<{ id: string }>('/avaliacoes', { method: 'POST', body: {} });
        setAvaliacaoId(nova.id);
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Não foi possível iniciar a avaliação.');
      }
    })();
  }, [perguntas]);

  useEffect(() => {
    if (!avaliacaoId) return;
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify({ avaliacaoId, respostas, indice } satisfies Rascunho));
    } catch {
      /* armazenamento indisponível: segue sem rascunho */
    }
  }, [avaliacaoId, respostas, indice]);

  const pergunta = perguntas[indice];
  const escolhida = respostas[pergunta.id];
  const total = perguntas.length;
  const percentual = Math.round(((indice + 1) / total) * 100);
  const ultima = indice === total - 1;

  async function concluir() {
    if (!avaliacaoId) return;
    setErro('');
    setEnviando(true);
    try {
      await clientApi(`/avaliacoes/${avaliacaoId}/respostas`, {
        method: 'PUT',
        body: {
          respostas: perguntas.map((p) => ({ perguntaId: p.id, alternativaId: respostas[p.id] })),
        },
      });
      await clientApi(`/avaliacoes/${avaliacaoId}/resultados`, { method: 'POST' });
      sessionStorage.removeItem(CHAVE);
      router.push(`/resultado/${avaliacaoId}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível concluir a avaliação.');
      setEnviando(false);
    }
  }

  async function sair() {
    if (!window.confirm('Sair da avaliação? Suas respostas serão descartadas.')) return;
    sessionStorage.removeItem(CHAVE);
    if (avaliacaoId) await clientApi(`/avaliacoes/${avaliacaoId}`, { method: 'DELETE' }).catch(() => null);
    router.push('/inicio');
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex justify-end">
        <Button type="button" variante="contorno" onClick={sair} className="!px-6 !py-1.5 text-xs">
          Sair
        </Button>
      </div>

      <Card className="p-6">
        <div className="mb-1 flex justify-between text-[11px] font-semibold">
          <span>
            Pergunta {indice + 1} de {total}
          </span>
          <span>{percentual}%</span>
        </div>
        <ProgressBar valor={percentual} rotulo="Progresso do questionário" />

        <span className="mt-4 inline-block rounded border border-line px-2 py-0.5 text-[10px] font-semibold text-muted">
          Afirmação
        </span>
        <h1 className="mt-3 mb-4 text-sm font-bold md:text-base" id="enunciado">
          {pergunta.enunciado}
        </h1>

        <div role="radiogroup" aria-labelledby="enunciado" className="flex flex-col gap-2">
          {pergunta.alternativas.map((alt) => {
            const ativa = escolhida === alt.id;
            return (
              <button
                key={alt.id}
                type="button"
                role="radio"
                aria-checked={ativa}
                onClick={() => setRespostas((r) => ({ ...r, [pergunta.id]: alt.id }))}
                className={`rounded-md border px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                  ativa ? 'border-brand-600 bg-brand-100 text-brand-800' : 'border-line bg-white hover:bg-brand-50'
                }`}
              >
                {alt.texto}
              </button>
            );
          })}
        </div>

        {erro && (
          <div className="mt-4">
            <Alerta>{erro}</Alerta>
          </div>
        )}

        <div className="mt-6 flex justify-center gap-6">
          <Button
            type="button"
            variante="claro"
            className="min-w-28"
            disabled={indice === 0 || enviando}
            onClick={() => setIndice((i) => i - 1)}
          >
            Voltar
          </Button>
          {ultima ? (
            <Button type="button" className="min-w-28" disabled={!escolhida || !avaliacaoId || enviando} onClick={concluir}>
              {enviando ? 'Calculando…' : 'Concluir'}
            </Button>
          ) : (
            <Button type="button" variante="claro" className="min-w-28" disabled={!escolhida} onClick={() => setIndice((i) => i + 1)}>
              Próxima
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
