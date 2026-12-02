import { Titulo } from '@/components/admin/titulo';
import { AreasAdmin } from '@/components/admin/resources';

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <Titulo trilha={[{ href: '/admin', rotulo: 'Painel' }]}>Áreas</Titulo>
      <AreasAdmin />
    </div>
  );
}
