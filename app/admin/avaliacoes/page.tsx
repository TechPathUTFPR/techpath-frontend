import { redirect } from 'next/navigation';
import { Titulo } from '@/components/admin/titulo';
import { AvaliacoesAdmin } from '@/components/admin/resources';
import { getSession } from '@/lib/server-api';

export default async function Page() {
  const s = await getSession();
  if (s?.perfil !== 'ADMIN') redirect('/admin');
  return (
    <div className="mx-auto max-w-5xl">
      <Titulo trilha={[{ href: '/admin', rotulo: 'Painel' }]}>Avaliações</Titulo>
      <AvaliacoesAdmin />
    </div>
  );
}
