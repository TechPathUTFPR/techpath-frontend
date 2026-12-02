'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import { clientApi } from '@/lib/client-api';

export function FavoritoButton({ areaId, inicial }: { areaId: string; inicial: boolean }) {
  const [favorita, setFavorita] = useState(inicial);
  const [carregando, setCarregando] = useState(false);

  async function alternar() {
    setCarregando(true);
    try {
      await clientApi(`/minhas-trilhas/${areaId}/favorita`, { method: favorita ? 'DELETE' : 'PUT' });
      setFavorita(!favorita);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Button type="button" variante="contorno" onClick={alternar} disabled={carregando} aria-pressed={favorita} className="!px-3 !py-1 text-xs">
      {favorita ? '★ Favorita' : '☆ Favoritar trilha'}
    </Button>
  );
}
