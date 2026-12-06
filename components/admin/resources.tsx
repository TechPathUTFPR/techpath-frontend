'use client';

import { useEffect, useState } from 'react';
import { Alerta, Button } from '@/components/ui';
import { clientApi } from '@/lib/client-api';
import { dataLonga } from '@/lib/format';
import type { Resultado } from '@/lib/types';
import { AcaoLink, Crud, useOpcoes } from './crud';
import type { Valores } from './crud';

const texto = (v: string | boolean | undefined) => String(v ?? '').trim();
const numeroOuUndef = (v: string | boolean | undefined) => (texto(v) === '' ? undefined : Number(v));
const sim = (b: boolean) => (b ? 'Sim' : 'Não');
const dataIso = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : '');

/* ------------------------------------------------------------------ usuários */

interface UsuarioRow {
  id: string;
  nome: string;
  email: string;
  perfil: 'ADMIN' | 'EDITOR' | 'USUARIO';
  dataNascimento: string | null;
  criadoEm: string;
}

export function UsuariosAdmin() {
  return (
    <Crud<UsuarioRow>
      config={{
        singular: 'Usuário',
        listUrl: '/usuarios?limit=100',
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Nome', render: (r) => r.nome },
          { rotulo: 'E-mail', render: (r) => r.email },
          { rotulo: 'Perfil', render: (r) => <span className="rounded bg-brand-100 px-1.5 py-0.5 font-semibold">{r.perfil}</span> },
          { rotulo: 'Criado em', render: (r) => dataLonga(r.criadoEm) },
        ],
        campos: [
          { name: 'nome', label: 'Nome', type: 'text', required: true },
          { name: 'email', label: 'E-mail', type: 'email', required: true },
          { name: 'senha', label: 'Senha', type: 'password', ajuda: 'Obrigatória ao criar. Ao editar, deixe em branco para manter.' },
          {
            name: 'perfil',
            label: 'Perfil',
            type: 'select',
            required: true,
            options: [
              { value: 'USUARIO', label: 'USUARIO — responde ao questionário' },
              { value: 'EDITOR', label: 'EDITOR — gerencia o catálogo' },
              { value: 'ADMIN', label: 'ADMIN — acesso total' },
            ],
          },
          { name: 'dataNascimento', label: 'Data de nascimento', type: 'date' },
        ],
        valoresDe: (r) => ({ nome: r.nome, email: r.email, senha: '', perfil: r.perfil, dataNascimento: dataIso(r.dataNascimento) }),
        montar: (modo, v, row) => {
          const corpo: Record<string, unknown> = { nome: texto(v.nome), email: texto(v.email), perfil: v.perfil };
          if (texto(v.senha)) corpo.senha = v.senha;
          if (texto(v.dataNascimento)) corpo.dataNascimento = v.dataNascimento;
          else if (modo === 'edit') corpo.dataNascimento = null;
          return modo === 'create'
            ? { url: '/usuarios', method: 'POST', body: corpo }
            : { url: `/usuarios/${row!.id}`, method: 'PATCH', body: corpo };
        },
        urlExcluir: (r) => `/usuarios/${r.id}`,
      }}
    />
  );
}

/* --------------------------------------------------------------------- áreas */

interface AreaRow {
  id: string;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  icone: string | null;
  ativa: boolean;
  ordem: number;
}

export function AreasAdmin() {
  return (
    <Crud<AreaRow>
      config={{
        singular: 'Área',
        listUrl: '/areas?limit=100',
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Código', render: (r) => r.codigo ?? '—' },
          { rotulo: 'Nome', render: (r) => r.nome },
          { rotulo: 'Ordem', render: (r) => r.ordem },
          { rotulo: 'Ativa', render: (r) => sim(r.ativa) },
        ],
        campos: [
          { name: 'codigo', label: 'Código', type: 'text', placeholder: 'DEV', ajuda: '2 a 10 letras, único (DEV, UX, QA, DSO, DAD, PRD).' },
          { name: 'nome', label: 'Nome', type: 'text', required: true },
          { name: 'ordem', label: 'Ordem', type: 'number' },
          { name: 'icone', label: 'Ícone', type: 'text' },
          { name: 'descricao', label: 'Descrição', type: 'textarea' },
          { name: 'ativa', label: 'Área ativa', type: 'boolean' },
        ],
        valoresDe: (r) => ({
          codigo: r.codigo ?? '',
          nome: r.nome,
          ordem: String(r.ordem),
          icone: r.icone ?? '',
          descricao: r.descricao ?? '',
          ativa: r.ativa,
        }),
        montar: (modo, v, row) => {
          const corpo: Record<string, unknown> = {
            nome: texto(v.nome),
            descricao: texto(v.descricao) || null,
            icone: texto(v.icone) || null,
            ativa: v.ativa,
          };
          if (texto(v.codigo)) corpo.codigo = texto(v.codigo);
          const ordem = numeroOuUndef(v.ordem);
          if (ordem !== undefined) corpo.ordem = ordem;
          return modo === 'create'
            ? { url: '/areas', method: 'POST', body: corpo }
            : { url: `/areas/${row!.id}`, method: 'PATCH', body: corpo };
        },
        urlExcluir: (r) => `/areas/${r.id}`,
      }}
    />
  );
}

/* ----------------------------------------------- trilhas (etapas de estudo) */

interface EtapaRow {
  id: string;
  areaId: string;
  ordem: number;
  titulo: string;
  descricao: string | null;
  motivo: string | null;
  topicos: string[];
  url: string;
  tipo: string;
  nivel: string;
}

export function TrilhasAdmin() {
  const areas = useOpcoes('/areas?limit=100', (a: AreaRow) => ({ value: a.id, label: `${a.codigo ?? '—'} · ${a.nome}` }));
  const nomeDaArea = (id: string) => areas.find((a) => a.value === id)?.label ?? id.slice(0, 8);

  return (
    <Crud<EtapaRow>
      config={{
        singular: 'Etapa de trilha',
        listUrl: '/trilhas?limit=100',
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Área', render: (r) => nomeDaArea(r.areaId) },
          { rotulo: 'Etapa', render: (r) => `${r.ordem}. ${r.titulo}` },
          { rotulo: 'Tipo / nível', render: (r) => `${r.tipo} / ${r.nivel}` },
        ],
        campos: [
          { name: 'areaId', label: 'Área', type: 'select', required: true, options: areas },
          { name: 'ordem', label: 'Ordem da etapa', type: 'number' },
          { name: 'titulo', label: 'Título', type: 'text', required: true },
          { name: 'descricao', label: 'Descrição curta', type: 'text' },
          { name: 'tipo', label: 'Tipo', type: 'text', required: true, placeholder: 'roteiro, curso, artigo…' },
          { name: 'nivel', label: 'Nível', type: 'text', required: true, placeholder: 'basico, intermediario, avancado' },
          { name: 'url', label: 'URL do material', type: 'text', required: true },
          { name: 'motivo', label: 'Por que é importante?', type: 'textarea' },
          { name: 'topicos', label: 'O que você vai aprender? (um tópico por linha)', type: 'lines' },
        ],
        valoresDe: (r) => ({
          areaId: r.areaId,
          ordem: String(r.ordem),
          titulo: r.titulo,
          descricao: r.descricao ?? '',
          tipo: r.tipo,
          nivel: r.nivel,
          url: r.url,
          motivo: r.motivo ?? '',
          topicos: r.topicos.join('\n'),
        }),
        montar: (modo, v, row) => {
          const corpo: Record<string, unknown> = {
            areaId: v.areaId,
            titulo: texto(v.titulo),
            descricao: texto(v.descricao) || null,
            tipo: texto(v.tipo),
            nivel: texto(v.nivel),
            url: texto(v.url),
            motivo: texto(v.motivo) || null,
            topicos: texto(v.topicos)
              .split('\n')
              .map((t) => t.trim())
              .filter(Boolean),
          };
          const ordem = numeroOuUndef(v.ordem);
          if (ordem !== undefined) corpo.ordem = ordem;
          return modo === 'create'
            ? { url: '/trilhas', method: 'POST', body: corpo }
            : { url: `/trilhas/${row!.id}`, method: 'PATCH', body: corpo };
        },
        urlExcluir: (r) => `/trilhas/${r.id}`,
      }}
    />
  );
}

/* ------------------------------------------------------------------ perguntas */

interface PerguntaRow {
  id: string;
  codigo: string | null;
  enunciado: string;
  ativa: boolean;
  peso: number;
  area: { id: string; codigo: string; nome: string; ativa: boolean } | null;
}

export function PerguntasAdmin() {
  const areas = useOpcoes('/areas?limit=100', (a: AreaRow) => ({ value: a.codigo ?? '', label: `${a.codigo ?? '—'} · ${a.nome}` }));

  return (
    <Crud<PerguntaRow>
      config={{
        singular: 'Pergunta',
        listUrl: '/admin/perguntas',
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Código', render: (r) => <strong>{r.codigo ?? '—'}</strong> },
          { rotulo: 'Afirmação', render: (r) => r.enunciado },
          { rotulo: 'Área', render: (r) => r.area?.codigo ?? '—' },
          { rotulo: 'Peso', render: (r) => r.peso },
          {
            rotulo: 'Situação',
            render: (r) => (
              <span className={`rounded px-1.5 py-0.5 font-semibold ${r.ativa ? 'bg-green-100 text-green-800' : 'bg-line text-muted'}`}>
                {r.ativa ? 'Ativa' : 'Inativa'}
              </span>
            ),
          },
        ],
        campos: [
          { name: 'enunciado', label: 'Afirmação (primeira pessoa)', type: 'textarea', required: true },
          { name: 'areaCodigo', label: 'Área', type: 'select', required: true, options: areas },
          { name: 'peso', label: 'Peso', type: 'decimal', ajuda: 'Padrão 1 (até 2 casas). A v1 do cálculo usa peso 1.' },
          { name: 'ativa', label: 'Pergunta ativa', type: 'boolean' },
        ],
        valoresDe: (r) => ({ enunciado: r.enunciado, areaCodigo: r.area?.codigo ?? '', peso: String(r.peso), ativa: r.ativa }),
        montar: (modo, v, row) => {
          const corpo: Record<string, unknown> = {
            enunciado: texto(v.enunciado),
            areaCodigo: v.areaCodigo,
            ativa: v.ativa,
          };
          const peso = numeroOuUndef(v.peso);
          if (peso !== undefined) corpo.peso = peso;
          return modo === 'create'
            ? { url: '/admin/perguntas', method: 'POST', body: corpo }
            : { url: `/admin/perguntas/${row!.id}`, method: 'PATCH', body: corpo };
        },
        // RN12: a API só apaga perguntas que nunca foram respondidas (senão 409: desative).
        urlExcluir: (r) => `/perguntas/${r.id}`,
        acoes: (r) => <AcaoLink href={`/admin/perguntas/${r.id}`}>Alternativas</AcaoLink>,
        vazio: 'Nenhuma pergunta cadastrada.',
      }}
    />
  );
}

/* --------------------------------------------------------------- alternativas */

interface AlternativaRow {
  id: string;
  texto: string;
  valor: number | null;
  perguntaId: string;
  pesos: { areaId: string; peso: number }[];
}

export function AlternativasAdmin({ perguntaId }: { perguntaId: string }) {
  return (
    <Crud<AlternativaRow>
      config={{
        singular: 'Alternativa',
        listUrl: `/perguntas/${perguntaId}/alternativas`,
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Valor', render: (r) => r.valor ?? '—' },
          { rotulo: 'Texto', render: (r) => r.texto },
          { rotulo: 'Pesos (N:N)', render: (r) => (r.pesos.length ? r.pesos.map((p) => p.peso).join(', ') : '—') },
        ],
        campos: [
          { name: 'texto', label: 'Texto da alternativa', type: 'text', required: true },
          { name: 'valor', label: 'Valor da escala (0 a 4)', type: 'number' },
        ],
        valoresDe: (r) => ({ texto: r.texto, valor: r.valor === null ? '' : String(r.valor) }),
        montar: (modo, v, row) => {
          const corpo: Record<string, unknown> = { texto: texto(v.texto) };
          const valor = numeroOuUndef(v.valor);
          if (valor !== undefined) corpo.valor = valor;
          return modo === 'create'
            ? { url: `/perguntas/${perguntaId}/alternativas`, method: 'POST', body: corpo }
            : { url: `/alternativas/${row!.id}`, method: 'PATCH', body: corpo };
        },
        urlExcluir: (r) => `/alternativas/${r.id}`,
        acoes: (r) => <AcaoLink href={`/admin/perguntas/${perguntaId}/alternativas/${r.id}`}>Pesos por área</AcaoLink>,
      }}
    />
  );
}

/* ----------------------------------------------- pesos (N:N alternativa-área) */

interface PesoRow {
  alternativaId: string;
  areaId: string;
  peso: number;
  area: { nome: string; codigo: string | null };
}

export function PesosAdmin({ alternativaId }: { alternativaId: string }) {
  const areas = useOpcoes('/areas?limit=100', (a: AreaRow) => ({ value: a.id, label: `${a.codigo ?? '—'} · ${a.nome}` }));

  return (
    <Crud<PesoRow>
      config={{
        singular: 'Peso',
        listUrl: `/alternativas/${alternativaId}/pesos`,
        idDe: (r) => r.areaId,
        colunas: [
          { rotulo: 'Área', render: (r) => `${r.area.codigo ?? '—'} · ${r.area.nome}` },
          { rotulo: 'Peso', render: (r) => r.peso },
        ],
        campos: [
          { name: 'areaId', label: 'Área', type: 'select', required: true, options: areas, somenteEm: 'create' },
          { name: 'peso', label: 'Peso (0 a 100)', type: 'number', required: true },
        ],
        valoresDe: (r) => ({ areaId: r.areaId, peso: String(r.peso) }),
        // PUT é idempotente: cria o vínculo se não existir ou troca o peso.
        montar: (modo, v, row) => ({
          url: `/alternativas/${alternativaId}/pesos/${modo === 'create' ? v.areaId : row!.areaId}`,
          method: 'PUT',
          body: { peso: Number(v.peso) },
        }),
        urlExcluir: (r) => `/alternativas/${alternativaId}/pesos/${r.areaId}`,
      }}
    />
  );
}

/* ----------------------------------------------------------------- avaliações */

interface AvaliacaoRow {
  id: string;
  usuarioId: string;
  iniciadaEm: string;
  concluidaEm: string | null;
  areaResultadoId: string | null;
  areaResultado: { id: string; codigo: string | null; nome: string } | null;
  percentualPrincipal: number | null;
}

export function AvaliacoesAdmin() {
  const usuarios = useOpcoes('/usuarios?limit=100', (u: UsuarioRow) => ({ value: u.id, label: `${u.nome} (${u.email})` }));
  const areas = useOpcoes('/areas?limit=100', (a: AreaRow) => ({ value: a.id, label: `${a.codigo ?? '—'} · ${a.nome}` }));
  const nomeDoUsuario = (id: string) => usuarios.find((u) => u.value === id)?.label ?? id.slice(0, 8);

  return (
    <Crud<AvaliacaoRow>
      config={{
        singular: 'Avaliação',
        listUrl: '/avaliacoes?limit=100',
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Usuário', render: (r) => nomeDoUsuario(r.usuarioId) },
          { rotulo: 'Iniciada em', render: (r) => dataLonga(r.iniciadaEm) },
          { rotulo: 'Situação', render: (r) => (r.concluidaEm ? `Concluída (${r.areaResultado?.codigo ?? '—'})` : 'Em andamento') },
        ],
        campos: [
          { name: 'usuarioId', label: 'Usuário', type: 'select', required: true, options: usuarios, somenteEm: 'create' },
          { name: 'concluidaEm', label: 'Concluída em', type: 'date', somenteEm: 'edit', ajuda: 'Correção administrativa. Vazio = em andamento.' },
          { name: 'areaResultadoId', label: 'Área do resultado', type: 'select', options: areas, somenteEm: 'edit', placeholder: '— nenhuma —' },
        ],
        valoresDe: (r) => ({ usuarioId: r.usuarioId, concluidaEm: dataIso(r.concluidaEm), areaResultadoId: r.areaResultadoId ?? '' }),
        montar: (modo, v, row) =>
          modo === 'create'
            ? { url: '/avaliacoes', method: 'POST', body: { usuarioId: v.usuarioId } }
            : {
                url: `/avaliacoes/${row!.id}`,
                method: 'PATCH',
                body: { concluidaEm: texto(v.concluidaEm) || null, areaResultadoId: texto(v.areaResultadoId) || null },
              },
        urlExcluir: (r) => `/avaliacoes/${r.id}`,
        acoes: (r) => (
          <>
            <AcaoLink href={`/admin/avaliacoes/${r.id}/respostas`}>Respostas</AcaoLink>
            <AcaoLink href={`/admin/avaliacoes/${r.id}/resultados`}>Resultado</AcaoLink>
          </>
        ),
      }}
    />
  );
}

/* ------------------------------------------------------------------ respostas */

interface RespostaRow {
  id: string;
  avaliacaoId: string;
  perguntaId: string;
  alternativaId: string;
  pergunta: { codigo: string | null; enunciado: string };
  alternativa: { texto: string; valor: number | null };
}

interface PerguntaComAlternativas {
  id: string;
  codigo: string | null;
  enunciado: string;
  alternativas: { id: string; texto: string; valor: number | null }[];
}

// Referência estável (evita recarregar a lista a cada render).
const extrairRespostas = (r: unknown) => r as RespostaRow[];

export function RespostasAdmin({ avaliacaoId }: { avaliacaoId: string }) {
  const [perguntas, setPerguntas] = useState<PerguntaComAlternativas[]>([]);
  useEffect(() => {
    clientApi<{ data: PerguntaComAlternativas[] }>('/perguntas?comAlternativas=true&limit=100')
      .then((r) => setPerguntas(r.data))
      .catch(() => undefined);
  }, []);
  const opcoesPergunta = perguntas.map((p) => ({ value: p.id, label: `${p.codigo ?? ''} ${p.enunciado}`.slice(0, 90) }));
  const opcoesAlternativa = (v: Valores) =>
    (perguntas.find((p) => p.id === v.perguntaId)?.alternativas ?? []).map((a) => ({ value: a.id, label: `${a.valor ?? ''} — ${a.texto}` }));

  return (
    <Crud<RespostaRow>
      config={{
        singular: 'Resposta',
        listUrl: `/avaliacoes/${avaliacaoId}/respostas`,
        extrairLinhas: extrairRespostas,
        idDe: (r) => r.id,
        colunas: [
          { rotulo: 'Pergunta', render: (r) => `${r.pergunta.codigo ?? ''} ${r.pergunta.enunciado}` },
          { rotulo: 'Alternativa escolhida', render: (r) => `${r.alternativa.valor ?? ''} — ${r.alternativa.texto}` },
        ],
        campos: [
          { name: 'perguntaId', label: 'Pergunta', type: 'select', required: true, options: opcoesPergunta, somenteEm: 'create' },
          { name: 'alternativaId', label: 'Alternativa', type: 'select', required: true, options: opcoesAlternativa },
        ],
        valoresDe: (r) => ({ perguntaId: r.perguntaId, alternativaId: r.alternativaId }),
        montar: (modo, v, row) =>
          modo === 'create'
            ? { url: `/avaliacoes/${avaliacaoId}/respostas`, method: 'POST', body: { perguntaId: v.perguntaId, alternativaId: v.alternativaId } }
            : { url: `/respostas/${row!.id}`, method: 'PATCH', body: { alternativaId: v.alternativaId } },
        urlExcluir: (r) => `/respostas/${r.id}`,
        vazio: 'Nenhuma resposta nesta avaliação.',
      }}
    />
  );
}

/* ------------------------------------------------------- resultado_area (CRUD) */

export function ResultadosAdmin({ avaliacaoId }: { avaliacaoId: string }) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  async function ler() {
    try {
      setResultado(await clientApi<Resultado>(`/avaliacoes/${avaliacaoId}/resultados`));
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar.');
    }
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    ler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avaliacaoId]);

  async function acao(metodo: 'POST' | 'PUT' | 'DELETE', mensagem: string) {
    setErro('');
    setOk('');
    try {
      await clientApi(`/avaliacoes/${avaliacaoId}/resultados`, { method: metodo });
      setOk(mensagem);
      await ler();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Operação não permitida.');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alerta>{erro}</Alerta>}
      {ok && <Alerta tipo="ok">{ok}</Alerta>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => acao('POST', 'Resultado calculado.')}>Calcular resultado</Button>
        <Button type="button" variante="claro" onClick={() => acao('PUT', 'Resultado recalculado.')}>Recalcular</Button>
        <Button type="button" variante="perigo" onClick={() => acao('DELETE', 'Resultado apagado; a avaliação foi reaberta.')}>
          Apagar resultado
        </Button>
      </div>
      <div className="overflow-x-auto rounded-xl bg-white shadow-[0_2px_10px_rgba(40,20,90,0.08)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-brand-100 text-brand-800">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Área</th>
              <th className="px-3 py-2">Pontos</th>
              <th className="px-3 py-2">Afinidade</th>
            </tr>
          </thead>
          <tbody>
            {resultado?.ranking.length ? (
              resultado.ranking.map((r) => (
                <tr key={r.areaId} className="border-t border-line">
                  <td className="px-3 py-2">{r.posicao}</td>
                  <td className="px-3 py-2">{r.codigo} · {r.nome}</td>
                  <td className="px-3 py-2">{r.pontuacao}/{r.pontuacaoMaxima}</td>
                  <td className="px-3 py-2">{r.percentual}%</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-muted">
                  Resultado ainda não calculado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
