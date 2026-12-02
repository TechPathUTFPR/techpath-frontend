import { Titulo } from '@/components/admin/titulo';
import { PerguntasAdmin } from '@/components/admin/resources';

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <Titulo
        trilha={[{ href: '/admin', rotulo: 'Painel' }]}
        descricao="Perguntas respondidas não podem ser apagadas (RN12): desative-as. Cada área precisa de 5 perguntas ativas para entrar no questionário (RN13)."
      >
        Perguntas
      </Titulo>
      <PerguntasAdmin />
    </div>
  );
}
