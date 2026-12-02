import { ButtonLink, Logo } from '@/components/ui';

/** Tela de abertura do Figma: logo grande + botão "Começar". */
export default function Landing() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 px-6">
      <h1 className="sr-only">TechPath</h1>
      <Logo size="lg" />
      <ButtonLink href="/login" className="w-full max-w-sm !py-3">
        Começar
      </ButtonLink>
    </main>
  );
}
