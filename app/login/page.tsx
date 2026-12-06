import { AuthCard, Termos } from '@/components/auth-card';
import { LoginForm } from './login-form';

export const metadata = { title: 'Entrar — TechPath' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <AuthCard titulo="Seja bem vindo(a)!" rodape={<Termos acao="Continuar" />}>
      <LoginForm next={next} />
    </AuthCard>
  );
}
