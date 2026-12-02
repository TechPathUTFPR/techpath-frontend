import { Titulo } from '@/components/admin/titulo';
import { TrilhasAdmin } from '@/components/admin/resources';

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <Titulo trilha={[{ href: '/admin', rotulo: 'Painel' }]} descricao="Cada linha é uma etapa da trilha de estudos da área, na ordem indicada.">
        Trilhas (etapas)
      </Titulo>
      <TrilhasAdmin />
    </div>
  );
}
