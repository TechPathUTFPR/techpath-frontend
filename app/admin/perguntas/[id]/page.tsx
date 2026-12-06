import { Titulo } from '@/components/admin/titulo';
import { AlternativasAdmin } from '@/components/admin/resources';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-5xl">
      <Titulo
        trilha={[
          { href: '/admin', rotulo: 'Painel' },
          { href: '/admin/perguntas', rotulo: 'Perguntas' },
        ]}
        descricao="Alternativas da pergunta (relação 1:N). Cada uma pode ter pesos por área (N:N)."
      >
        Alternativas
      </Titulo>
      <AlternativasAdmin perguntaId={id} />
    </div>
  );
}
