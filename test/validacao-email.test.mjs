import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { emailValido } from '../lib/validacao.ts';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('aceita e-mails com domínio completo', () => {
  for (const email of [
    'karolinibau06@gmail.com',
    'erickazevedo@alunos.utfpr.edu.br',
    'nome.sobrenome+tag@gmail.com',
  ]) {
    assert.equal(emailValido(email), true, email);
  }
});

test('recusa e-mails incompletos ou mal formados', () => {
  for (const email of [
    'karolini@gmai',
    'karolinibau06@gmail.c',
    'sem-arroba.com',
    'nome@',
    '@dominio.com',
    'nome@dominio..com',
    'no..me@dominio.com',
    '.nome@dominio.com',
  ]) {
    assert.equal(emailValido(email), false, email);
  }
});

test('perfil e cadastro validam o e-mail antes de enviar', async () => {
  const [perfil, cadastro] = await Promise.all([
    read('app/(app)/perfil/editar/editar-form.tsx'),
    read('app/cadastro/cadastro-form.tsx'),
  ]);
  for (const form of [perfil, cadastro]) {
    assert.match(form, /emailValido\(email\)/);
  }
});
