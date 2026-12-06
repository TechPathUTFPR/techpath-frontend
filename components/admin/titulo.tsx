import Link from 'next/link';
import type { ReactNode } from 'react';

export function Titulo({
  children,
  trilha,
  descricao,
}: {
  children: ReactNode;
  trilha?: { href: string; rotulo: string }[];
  descricao?: string;
}) {
  return (
    <div className="mb-4">
      {trilha && (
        <p className="mb-1 text-xs font-semibold text-muted">
          {trilha.map((t) => (
            <span key={t.href}>
              <Link href={t.href} className="hover:underline">
                {t.rotulo}
              </Link>
              <span className="mx-1">›</span>
            </span>
          ))}
        </p>
      )}
      <h1 className="inline-block rounded bg-brand-100 px-2 py-1 text-sm font-bold">{children}</h1>
      {descricao && <p className="mt-2 text-xs text-muted">{descricao}</p>}
    </div>
  );
}
