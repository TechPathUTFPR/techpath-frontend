import { api } from '@/lib/server-api';
import type { Questionario } from '@/lib/types';
import { Questionnaire } from './questionnaire';

export const metadata = { title: 'Avaliação — TechPath' };

export default async function AvaliacaoPage() {
  const questionario = await api<Questionario>('/avaliacoes/questionario');
  return <Questionnaire questionario={questionario} />;
}
