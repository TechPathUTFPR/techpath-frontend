import Link from 'next/link';
import { AuthCard, Termos } from '@/components/auth-card';
import { RecuperarForm } from './recuperar-form';

export const metadata = { title: 'Redefinir senha — TechPath' };

export default function RecuperarSenhaPage() {
  return (
    <AuthCard rodape={<Termos acao="Continuar" />}>
      <RecuperarForm />
      <p className="mt-4 text-center">
        <Link href="/login" className="text-[11px] font-semibold text-brand-600 underline">
          Retornar ao Login
        </Link>
      </p>
    </AuthCard>
  );
}
