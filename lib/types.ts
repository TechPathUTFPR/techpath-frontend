export type Perfil = 'ADMIN' | 'EDITOR' | 'USUARIO';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  dataNascimento: string | null;
  perfil: Perfil;
  criadoEm: string;
}

export interface Pagina<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface AreaRef {
  id: string;
  codigo: string | null;
  nome: string;
}

export interface AvaliacaoItem {
  id: string;
  usuarioId: string;
  iniciadaEm: string;
  concluidaEm: string | null;
  areaResultadoId: string | null;
  areaResultado: AreaRef | null;
  percentualPrincipal: number | null;
}

export interface RankingItem {
  posicao: number;
  areaId: string;
  codigo: string;
  nome: string;
  descricao: string;
  pontuacao: number;
  pontuacaoMaxima: number;
  percentual: number;
  principal: boolean;
  justificativa: string;
}

export interface Resultado {
  avaliacaoId: string;
  concluidaEm: string | null;
  areaResultado: { id: string; codigo: string | null; nome: string; descricao: string | null } | null;
  perfilHibrido: boolean;
  perfilEmDescoberta: boolean;
  respostasUniformes: boolean;
  justificativa: string | null;
  areasPrincipais: { codigo: string; nome: string }[];
  ranking: RankingItem[];
}

export interface Questionario {
  versao: number;
  total: number;
  escala: { valor: number; rotulo: string }[];
  perguntas: {
    id: string;
    ordem: number;
    enunciado: string;
    alternativas: { id: string; texto: string; valor: number }[];
  }[];
}

export interface TrilhaResumo {
  areaId: string;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  totalEtapas: number;
  etapasConcluidas: number;
  progresso: number;
  favorita: boolean;
  ultimaAtividadeEm: string | null;
}

export interface Etapa {
  id: string;
  numero: number;
  titulo: string;
  descricao: string | null;
  motivo: string | null;
  topicos: string[];
  url: string;
  tipo: string;
  nivel: string;
  concluida: boolean;
  concluidaEm: string | null;
}

export interface TrilhaDetalhe {
  areaId: string;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  favorita: boolean;
  totalEtapas: number;
  etapasConcluidas: number;
  progresso: number;
  proximaEtapaId: string | null;
  etapas: Etapa[];
}
