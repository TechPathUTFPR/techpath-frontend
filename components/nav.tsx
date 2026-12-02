'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Nav({ itens }: { itens: { href: string; rotulo: string }[] }) {
  const pathname = usePathname();
  const ativo = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(href + '/');

  return (
    <nav aria-label="Menu principal" className="flex flex-col gap-2">
      {itens.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={ativo(i.href) ? 'page' : undefined}
          className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
            ativo(i.href)
              ? 'bg-brand-600 text-white'
              : 'bg-white text-ink hover:bg-brand-50'
          }`}
        >
          {i.rotulo}
        </Link>
      ))}
    </nav>
  );
}
