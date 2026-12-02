'use client';

import { useState } from 'react';
import { Alerta, Button, Campo } from '@/components/ui';

/**
 * Tela "Redefinir senha" do Figma.
 *
 * ATENÇÃO: o backend ainda NÃO tem redefinição de senha com verificação de
 * identidade (código/token por e-mail). Trocar a senha só com o e-mail
 * permitiria sequestrar contas, então o formulário valida os campos mas não
 * altera nada. Enquanto isso, quem está logado troca a senha em
 * Perfil > Editar cadastro (PATCH /usuarios/:id).
 */
export function RecuperarForm() {
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAviso('');
    setErro('');
    const dados = new FormData(e.currentTarget);
    const nova = String(dados.get('nova') ?? '');
    if (nova.length < 6) return setErro('A nova senha deve ter ao menos 6 caracteres.');
    if (nova !== dados.get('confirmar')) return setErro('As senhas não conferem.');
    setAviso(
      'A redefinição de senha por e-mail ainda não está disponível no servidor. Sua senha NÃO foi alterada. Se você consegue entrar, altere a senha em Perfil > Editar cadastro.',
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
      <Campo id="email" name="email" type="email" rotulo="Email" placeholder="email@dominio.com" autoComplete="email" required />
      <Campo id="nova" name="nova" type="password" rotulo="Nova senha" placeholder="Mínimo de 6 caracteres" autoComplete="new-password" required />
      <Campo id="confirmar" name="confirmar" type="password" rotulo="Confirmar senha" placeholder="Repita a nova senha" autoComplete="new-password" required />
      {erro && <Alerta>{erro}</Alerta>}
      {aviso && <Alerta tipo="info">{aviso}</Alerta>}
      <Button type="submit">Redefinir senha</Button>
    </form>
  );
}
