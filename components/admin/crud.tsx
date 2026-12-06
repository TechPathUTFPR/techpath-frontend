'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Alerta, Button } from '@/components/ui';
import { clientApi } from '@/lib/client-api';

export type Valores = Record<string, string | boolean>;

export interface Opcao {
  value: string;
  label: string;
}

export interface Campo {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'decimal' | 'boolean' | 'select' | 'email' | 'password' | 'date' | 'lines';
  required?: boolean;
  /** Só aparece ao criar ('create') ou ao editar ('edit'). */
  somenteEm?: 'create' | 'edit';
  options?: Opcao[] | ((valores: Valores) => Opcao[]);
  ajuda?: string;
  placeholder?: string;
}

export interface Coluna<Row> {
  rotulo: string;
  render: (row: Row) => ReactNode;
}

export interface RequisicaoCrud {
  url: string;
  method: 'POST' | 'PUT' | 'PATCH';
  body: unknown;
}

export interface CrudConfig<Row> {
  singular: string;
  listUrl: string;
  /** Extrai as linhas da resposta (array puro, `{data}` paginado ou outro formato). */
  extrairLinhas?: (resposta: unknown) => Row[];
  idDe: (row: Row) => string;
  colunas: Coluna<Row>[];
  campos: Campo[];
  /** Linha -> valores iniciais do formulário de edição. */
  valoresDe: (row: Row) => Valores;
  /** Valores do formulário -> requisição (criação ou edição). */
  montar: (modo: 'create' | 'edit', valores: Valores, row?: Row) => RequisicaoCrud;
  /** Rota do DELETE; omitir = sem botão de excluir. */
  urlExcluir?: (row: Row) => string;
  podeCriar?: boolean;
  podeEditar?: boolean;
  acoes?: (row: Row) => ReactNode;
  /** Mensagem exibida quando a lista está vazia. */
  vazio?: string;
}

const inputCls =
  'w-full rounded-md border border-line bg-white px-3 py-2 text-sm focus:border-brand-600';

function valoresVazios(campos: Campo[]): Valores {
  const v: Valores = {};
  for (const c of campos) v[c.name] = c.type === 'boolean' ? true : '';
  return v;
}

/**
 * Tela CRUD genérica (listar, criar, editar e excluir) usada em todas as
 * tabelas do painel. Cada chamada vai para a API REST pelo proxy do Next
 * (/api/...), que envia o token; a API decide as permissões.
 */
export function Crud<Row>({ config }: { config: CrudConfig<Row> }) {
  const {
    singular,
    listUrl,
    extrairLinhas,
    idDe,
    colunas,
    campos,
    valoresDe,
    montar,
    urlExcluir,
    podeCriar = true,
    podeEditar = true,
    acoes,
    vazio,
  } = config;

  const [linhas, setLinhas] = useState<Row[] | null>(null);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');
  const [modo, setModo] = useState<'create' | 'edit' | null>(null);
  const [editando, setEditando] = useState<Row | undefined>();
  const [valores, setValores] = useState<Valores>(() => valoresVazios(campos));
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const r = await clientApi<unknown>(listUrl);
      const dados = extrairLinhas
        ? extrairLinhas(r)
        : Array.isArray(r)
          ? (r as Row[])
          : ((r as { data: Row[] }).data ?? []);
      setLinhas(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar.');
      setLinhas([]);
    }
  }, [listUrl, extrairLinhas]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, [carregar]);

  function abrirCriar() {
    setErro('');
    setOk('');
    setEditando(undefined);
    setValores(valoresVazios(campos));
    setModo('create');
  }
  function abrirEditar(row: Row) {
    setErro('');
    setOk('');
    setEditando(row);
    setValores(valoresDe(row));
    setModo('edit');
  }
  function fechar() {
    setModo(null);
    setEditando(undefined);
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!modo) return;
    setErro('');
    setOk('');
    setSalvando(true);
    try {
      const req = montar(modo, valores, editando);
      await clientApi(req.url, { method: req.method, body: req.body });
      setOk(modo === 'create' ? `${singular} criado(a).` : `${singular} atualizado(a).`);
      fechar();
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(row: Row) {
    if (!urlExcluir || !window.confirm(`Excluir este(a) ${singular.toLowerCase()}?`)) return;
    setErro('');
    setOk('');
    try {
      await clientApi(urlExcluir(row), { method: 'DELETE' });
      setOk(`${singular} excluído(a).`);
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível excluir.');
    }
  }

  const camposVisiveis = campos.filter((c) => !c.somenteEm || c.somenteEm === modo);

  return (
    <div className="flex flex-col gap-4">
      {erro && <Alerta>{erro}</Alerta>}
      {ok && <Alerta tipo="ok">{ok}</Alerta>}

      {podeCriar && !modo && (
        <div>
          <Button type="button" onClick={abrirCriar}>
            + Novo(a) {singular.toLowerCase()}
          </Button>
        </div>
      )}

      {modo && (
        <form onSubmit={salvar} className="rounded-xl border border-brand-200 bg-white p-4" aria-label={modo === 'create' ? `Novo ${singular}` : `Editar ${singular}`}>
          <h2 className="mb-3 text-sm font-bold">{modo === 'create' ? `Novo(a) ${singular.toLowerCase()}` : `Editando ${singular.toLowerCase()}`}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {camposVisiveis.map((c) => {
              const id = `campo-${c.name}`;
              const opcoes = typeof c.options === 'function' ? c.options(valores) : c.options;
              const valor = valores[c.name];
              const set = (v: string | boolean) => setValores((s) => ({ ...s, [c.name]: v }));
              return (
                <div key={c.name} className={c.type === 'textarea' || c.type === 'lines' ? 'md:col-span-2' : ''}>
                  {c.type === 'boolean' ? (
                    <label className="flex items-center gap-2 text-sm font-semibold">
                      <input id={id} type="checkbox" checked={Boolean(valor)} onChange={(e) => set(e.target.checked)} />
                      {c.label}
                    </label>
                  ) : (
                    <>
                      <label htmlFor={id} className="mb-1 block text-xs font-bold text-brand-600">
                        {c.label}
                        {c.required && ' *'}
                      </label>
                      {c.type === 'select' ? (
                        <select id={id} className={inputCls} required={c.required} value={String(valor ?? '')} onChange={(e) => set(e.target.value)}>
                          <option value="">{c.placeholder ?? 'Selecione…'}</option>
                          {(opcoes ?? []).map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : c.type === 'textarea' || c.type === 'lines' ? (
                        <textarea id={id} rows={c.type === 'lines' ? 5 : 3} className={inputCls} required={c.required} placeholder={c.placeholder} value={String(valor ?? '')} onChange={(e) => set(e.target.value)} />
                      ) : (
                        <input
                          id={id}
                          className={inputCls}
                          type={c.type === 'decimal' ? 'number' : c.type}
                          step={c.type === 'decimal' ? '0.01' : undefined}
                          required={c.required}
                          placeholder={c.placeholder}
                          autoComplete={c.type === 'password' ? 'new-password' : undefined}
                          value={String(valor ?? '')}
                          onChange={(e) => set(e.target.value)}
                        />
                      )}
                    </>
                  )}
                  {c.ajuda && <p className="mt-0.5 text-[11px] text-muted">{c.ajuda}</p>}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex gap-3">
            <Button type="submit" disabled={salvando}>
              {salvando ? 'Salvando…' : 'Salvar'}
            </Button>
            <Button type="button" variante="contorno" onClick={fechar}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-[0_2px_10px_rgba(40,20,90,0.08)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-brand-100 text-brand-800">
            <tr>
              {colunas.map((c) => (
                <th key={c.rotulo} scope="col" className="px-3 py-2 font-bold">
                  {c.rotulo}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-right font-bold">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas === null ? (
              <tr>
                <td colSpan={colunas.length + 1} className="px-3 py-6 text-center text-muted">
                  Carregando…
                </td>
              </tr>
            ) : linhas.length === 0 ? (
              <tr>
                <td colSpan={colunas.length + 1} className="px-3 py-6 text-center text-muted">
                  {vazio ?? 'Nenhum registro.'}
                </td>
              </tr>
            ) : (
              linhas.map((row) => (
                <tr key={idDe(row)} className="border-t border-line align-top">
                  {colunas.map((c) => (
                    <td key={c.rotulo} className="px-3 py-2">
                      {c.render(row)}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      {acoes?.(row)}
                      {podeEditar && (
                        <Button type="button" variante="claro" className="!px-2.5 !py-1 text-xs" onClick={() => abrirEditar(row)}>
                          Editar
                        </Button>
                      )}
                      {urlExcluir && (
                        <Button type="button" variante="perigo" className="!px-2.5 !py-1 text-xs" onClick={() => excluir(row)}>
                          Excluir
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Link com cara de botão pequeno, para as ações extras das linhas. */
export function AcaoLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="inline-flex items-center rounded-md border border-line bg-white px-2.5 py-1 text-xs font-semibold hover:bg-brand-50">
      {children}
    </a>
  );
}

/** Hook para carregar opções de selects (ex.: áreas, usuários, perguntas). */
export function useOpcoes(url: string, mapear: (item: never) => Opcao): Opcao[] {
  const [opcoes, setOpcoes] = useState<Opcao[]>([]);
  useEffect(() => {
    let vivo = true;
    clientApi<unknown>(url)
      .then((r) => {
        const itens = Array.isArray(r) ? r : ((r as { data: unknown[] }).data ?? []);
        if (vivo) setOpcoes((itens as never[]).map(mapear));
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  return opcoes;
}
