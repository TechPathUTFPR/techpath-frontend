import { ButtonLink, Card } from '@/components/ui';

export const metadata = { title: 'Como funciona — TechPath' };

const passos = [
  { titulo: 'Responda', texto: 'Responda um questionário com perguntas sobre suas habilidades, interesses e preferências.' },
  { titulo: 'Descubra', texto: 'Receba um ranking de áreas de TI que mais combinam com o seu perfil, com base nas suas respostas.' },
  { titulo: 'Siga', texto: 'Receba uma trilha de estudos personalizada, com as principais competências para você evoluir na área.' },
];

export default function ComoFuncionaPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-semibold">Como Funciona</p>
      <h1 className="mb-6 mt-1 text-2xl font-extrabold leading-tight">
        Em poucos passos você descobre
        <br />
        seu caminho na tecnologia
      </h1>

      <ol className="relative flex flex-col gap-6">
        <span aria-hidden className="absolute left-6 top-8 bottom-8 w-1 -translate-x-1/2 bg-brand-600" />
        {passos.map((p, i) => (
          <li key={p.titulo} className="relative flex items-center gap-4">
            <span className="z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white" aria-label={`Passo ${i + 1}`}>
                ✓
              </span>
            </span>
            <Card className="flex-1 p-4">
              <p className="text-sm font-bold">{p.titulo}</p>
              <p className="text-xs text-muted">{p.texto}</p>
            </Card>
          </li>
        ))}
      </ol>

      <ButtonLink href="/avaliacao" className="mt-8 w-full !py-3">
        Começar minha avaliação
      </ButtonLink>
    </div>
  );
}
