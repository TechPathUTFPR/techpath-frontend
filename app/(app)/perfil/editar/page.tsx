import { api } from '@/lib/server-api';
import { iniciais } from '@/lib/format';
import type { Usuario } from '@/lib/types';
import { EditarForm } from './editar-form';

export const metadata = { title: 'Editar cadastro — TechPath' };

export default async function EditarPerfilPage() {
  const usuario = await api<Usuario>('/auth/me');
  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-3 text-sm font-bold">
        Perfil <span className="mx-1 text-muted">›</span>
        <span className="rounded bg-brand-100 px-2 py-0.5 text-xs">Editando usuário</span>
      </p>
      <div className="rounded-xl bg-white p-6 shadow-[0_2px_10px_rgba(40,20,90,0.1)]">
        <div className="mb-4 flex justify-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-2xl font-extrabold text-white" aria-hidden>
            {iniciais(usuario.nome)}
          </span>
        </div>
        <EditarForm usuario={usuario} />
      </div>
    </div>
  );
}
