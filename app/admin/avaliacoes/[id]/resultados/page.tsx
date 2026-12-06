import { redirect } from 'next/navigation';
import { Titulo } from '@/components/admin/titulo';
import { ResultadosAdmin } from '@/components/admin/resources';
import { getSession } from '@/lib/server-api';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (s?.perfil !== 'ADMIN') redirect('/admin');
  const { id } = await params;
  return (
    <div className="mx-auto max-w-4xl">
      <Titulo trilha={[{ href: '/admin', rotulo: 'Painel' }, { href: '/admin/avaliacoes', rotulo: 'Avaliações' }]} descricao="Tabela resultado_area: ranking de afinidade da avaliação.">
        Resultado
      </Titulo>
      <ResultadosAdmin avaliacaoId={id} />
    </div>
  );
}
