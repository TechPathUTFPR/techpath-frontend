'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alerta, Button } from '@/components/ui';
import { clientApi } from '@/lib/client-api';

export function ConcluirButton({
  areaId,
  etapaId,
  concluida,
}: {
  areaId: string;
  etapaId: string;
  concluida: boolean;
}) {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function alternar() {
    setErro('');
    setCarregando(true);
    try {
      await clientApi(`/trilhas/${etapaId}/progresso`, { method: concluida ? 'DELETE' : 'PUT' });
      if (concluida) {
        router.refresh();
        setCarregando(false);
      } else {
        router.push(`/trilhas/${areaId}/concluida?etapa=${etapaId}`);
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
      setCarregando(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variante={concluida ? 'contorno' : 'claro'} onClick={alternar} disabled={carregando}>
        {carregando ? 'Salvando…' : concluida ? 'Desmarcar como concluído' : 'Marcar como concluído'}
      </Button>
      {erro && <Alerta>{erro}</Alerta>}
    </div>
  );
}
