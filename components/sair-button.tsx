'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from './ui';

export function SairButton({
  compacto = false,
  className = '',
}: {
  compacto?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    await fetch('/bff/auth/logout', { method: 'POST' }).catch(() => null);
    router.replace('/login');
    router.refresh();
  }

  return (
    <Button
      type="button"
      onClick={sair}
      disabled={saindo}
      variante={compacto ? 'contorno' : 'primario'}
      className={`${compacto ? '!px-3 !py-1.5 text-xs' : 'w-full'} ${className}`}
    >
      {saindo ? 'Saindo…' : 'Sair'}
    </Button>
  );
}
