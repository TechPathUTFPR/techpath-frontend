import type { ReactNode } from 'react';
import { Logo } from './ui';

export function AuthCard({
  titulo,
  children,
  rodape,
}: {
  titulo?: string;
  children: ReactNode;
  rodape: ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-4 py-10">
      <Logo size="lg" />
      {titulo && <h1 className="text-xl font-bold text-brand-600">{titulo}</h1>}
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-[0_2px_14px_rgba(40,20,90,0.12)]">
        {children}
      </div>
      <p className="max-w-xs text-center text-[11px] leading-relaxed text-muted">{rodape}</p>
    </main>
  );
}

export function Termos({ acao }: { acao: string }) {
  return (
    <>
      Ao clicar em {acao}, você concorda com nossos{' '}
      <span className="font-semibold text-brand-600">Termos de Uso</span> e{' '}
      <span className="font-semibold text-brand-600">Política de Privacidade</span>.
    </>
  );
}
