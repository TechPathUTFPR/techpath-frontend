import { Titulo } from '@/components/admin/titulo';
import { PesosAdmin } from '@/components/admin/resources';

export default async function Page({ params }: { params: Promise<{ id: string; altId: string }> }) {
  const { id, altId } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <Titulo
        trilha={[
          { href: '/admin', rotulo: 'Painel' },
          { href: '/admin/perguntas', rotulo: 'Perguntas' },
          { href: `/admin/perguntas/${id}`, rotulo: 'Alternativas' },
        ]}
        descricao="Tabela associativa N:N alternativa ↔ área, com o peso como atributo."
      >
        Pesos por área
      </Titulo>
      <PesosAdmin alternativaId={altId} />
    </div>
  );
}
