'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alerta, Button, Campo, SenhaCampo } from '@/components/ui';

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    const dados = new FormData(e.currentTarget);
    setEnviando(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: dados.get('email'), senha: dados.get('senha') }),
      });
      const corpo = await res.json().catch(() => ({}));
      if (!res.ok) {
        const m = corpo?.message;
        setErro(res.status === 401 ? 'E-mail ou senha inválidos.' : Array.isArray(m) ? m.join(' ') : m || 'Não foi possível entrar.');
        return;
      }
      // só segue o "next" para caminhos internos
      const seguro = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
      router.replace(seguro ?? corpo.redirectTo ?? '/inicio');
      router.refresh();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Campo id="email" name="email" type="email" rotulo="Email" placeholder="email@dominio.com" autoComplete="email" required />
      <SenhaCampo id="senha" name="senha" rotulo="Senha" placeholder="••••••" autoComplete="current-password" required />
      {erro && <Alerta>{erro}</Alerta>}
      <Button type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Continuar'}
      </Button>
      <div className="flex justify-between text-[11px] font-semibold text-brand-600">
        <Link href="/recuperar-senha">Esqueceu a senha?</Link>
        <span className="text-muted">
          Ainda não possui cadastro? <Link href="/cadastro" className="text-brand-600 underline">Criar conta</Link>
        </span>
      </div>
    </form>
  );
}
