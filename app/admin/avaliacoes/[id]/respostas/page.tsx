import { redirect } from 'next/navigation';
import { Titulo } from '@/components/admin/titulo';
import { RespostasAdmin } from '@/components/admin/resources';
import { getSession } from '@/lib/server-api';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (s?.perfil !== 'ADMIN') redirect('/admin');
  const { id } = await params;
  return (
    <div className="mx-auto max-w-5xl">
      <Titulo trilha={[{ href: '/admin', rotulo: 'Painel' }, { href: '/admin/avaliacoes', rotulo: 'Avaliações' }]}>Respostas</Titulo>
      <RespostasAdmin avaliacaoId={id} />
    </div>
  );
}
