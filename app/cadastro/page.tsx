import { AuthCard, Termos } from '@/components/auth-card';
import { CadastroForm } from './cadastro-form';

export const metadata = { title: 'Criar conta — TechPath' };

export default function CadastroPage() {
  return (
    <AuthCard rodape={<Termos acao="Criar Conta" />}>
      <CadastroForm />
    </AuthCard>
  );
}
