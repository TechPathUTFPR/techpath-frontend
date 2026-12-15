'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alerta, Button, Campo, SenhaCampo } from '@/components/ui';
import { clientApi } from '@/lib/client-api';
import type { Usuario } from '@/lib/types';
import { emailValido, MENSAGEM_EMAIL_INVALIDO } from '@/lib/validacao';

export function EditarForm({ usuario }: { usuario: Usuario }) {
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    setOk('');
    const dados = new FormData(e.currentTarget);
    const senhaAtual = String(dados.get('senhaAtual') ?? '');
    const senha = String(dados.get('senha') ?? '');
    const nome = String(dados.get('nome') ?? '').trim();
    const email = String(dados.get('email') ?? '').trim();
    if (!nome) return setErro('Informe o nome.');
    if (!emailValido(email)) return setErro(MENSAGEM_EMAIL_INVALIDO);
    const corpo: Record<string, string> = { nome, email };
    if (senha) {
      if (!senhaAtual) return setErro('Informe a senha atual para alterar a senha.');
      if (senha === senhaAtual) return setErro('A nova senha deve ser diferente da senha atual.');
      if (senha.length < 6) return setErro('A senha deve ter ao menos 6 caracteres.');
      if (senha !== dados.get('confirmar')) return setErro('As senhas não conferem.');
      corpo.senhaAtual = senhaAtual;
      corpo.senha = senha;
    }
    setSalvando(true);
    try {
      await clientApi(`/usuarios/${usuario.id}`, { method: 'PATCH', body: corpo });
      setOk('Cadastro atualizado.');
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluirConta() {
    if (!window.confirm('Excluir sua conta e todas as suas avaliações? Isso não pode ser desfeito.')) return;
    try {
      await clientApi(`/usuarios/${usuario.id}`, { method: 'DELETE' });
      await fetch('/bff/auth/logout', { method: 'POST' });
      router.replace('/login');
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível excluir a conta.');
    }
  }

  return (
    <>
      <form onSubmit={salvar} className="flex flex-col gap-4" noValidate>
        <Campo id="nome" name="nome" rotulo="Nome Usuário" defaultValue={usuario.nome} required />
        <Campo id="email" name="email" type="email" rotulo="Email" defaultValue={usuario.email} required />
        <SenhaCampo id="senhaAtual" name="senhaAtual" rotulo="Senha Atual" placeholder="Digite sua senha atual ao alterar a senha" autoComplete="current-password" />
        <SenhaCampo id="senha" name="senha" rotulo="Nova Senha" placeholder="Deixe em branco para manter a atual" autoComplete="new-password" />
        <SenhaCampo id="confirmar" name="confirmar" rotulo="Confirmar Nova Senha" autoComplete="new-password" />
        {erro && <Alerta>{erro}</Alerta>}
        {ok && <Alerta tipo="ok">{ok}</Alerta>}
        <div className="flex justify-center">
          <Button type="submit" variante="claro" className="min-w-32" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </form>
      <hr className="my-6 border-line" />
      <div className="text-center">
        <Button type="button" variante="perigo" className="!py-1.5 text-xs" onClick={excluirConta}>
          Excluir minha conta
        </Button>
      </div>
    </>
  );
}
