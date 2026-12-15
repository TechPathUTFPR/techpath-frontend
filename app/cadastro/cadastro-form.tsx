'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alerta, Button, Campo, SenhaCampo } from '@/components/ui';
import { emailValido, MENSAGEM_EMAIL_INVALIDO } from '@/lib/validacao';

export function CadastroForm() {
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    const dados = new FormData(e.currentTarget);
    const email = String(dados.get('email') ?? '').trim();
    const senha = String(dados.get('senha') ?? '');
    if (!emailValido(email)) return setErro(MENSAGEM_EMAIL_INVALIDO);
    if (senha.length < 6) return setErro('A senha deve ter ao menos 6 caracteres.');
    if (senha !== dados.get('confirmar')) return setErro('As senhas não conferem.');

    setEnviando(true);
    try {
      const res = await fetch('/bff/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: dados.get('nome'), email, senha }),
      });
      const corpo = await res.json().catch(() => ({}));
      if (!res.ok) {
        const m = corpo?.message;
        return setErro(res.status === 409 ? 'Este e-mail já está cadastrado.' : Array.isArray(m) ? m.join(' ') : m || 'Não foi possível criar a conta.');
      }
      router.replace('/inicio');
      router.refresh();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Campo id="nome" name="nome" rotulo="Nome" placeholder="Seu nome" autoComplete="name" required />
      <Campo id="email" name="email" type="email" rotulo="Email" placeholder="email@dominio.com" autoComplete="email" required />
      <SenhaCampo id="senha" name="senha" rotulo="Senha" placeholder="Mínimo de 6 caracteres" autoComplete="new-password" required />
      <SenhaCampo id="confirmar" name="confirmar" rotulo="Confirmar Senha" placeholder="Repita a senha" autoComplete="new-password" required />
      {erro && <Alerta>{erro}</Alerta>}
      <Button type="submit" disabled={enviando}>
        {enviando ? 'Criando…' : 'Criar conta'}
      </Button>
      <p className="text-center text-[11px] text-muted">
        Já possui conta? <Link href="/login" className="font-semibold text-brand-600 underline">Entre Aqui</Link>
      </p>
    </form>
  );
}
