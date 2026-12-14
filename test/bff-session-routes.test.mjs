import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('login e cadastro usam a rota BFF que pode gravar o cookie httpOnly', async () => {
  const [login, cadastro] = await Promise.all([
    read('app/bff/auth/login/route.ts'),
    read('app/bff/auth/register/route.ts'),
  ]);

  for (const route of [login, cadastro]) {
    assert.match(route, /response\.cookies\.set/);
    assert.match(route, /cookieOptions/);
  }
});

test('BFF lê o cookie e encaminha o Bearer JWT ao backend', async () => {
  const route = await read('app/bff/[...path]/route.ts');
  assert.match(route, /cookies\(\).*COOKIE_NAME/s);
  assert.match(route, /Authorization: `Bearer \$\{token\}`/);
});

test('rotas BFF não são interceptadas pelo proxy de navegação', async () => {
  const proxy = await read('proxy.ts');
  assert.match(proxy, /\(\?!api\|bff\|_next\/static/);
});

test('trilhas normalizam respostas com data ou com lista direta sem mascarar dados inválidos', async () => {
  const [serverApi, trilhas, inicio, historico] = await Promise.all([
    read('lib/server-api.ts'),
    read('app/(app)/trilhas/page.tsx'),
    read('app/(app)/inicio/page.tsx'),
    read('app/(app)/historico/page.tsx'),
  ]);
  assert.match(serverApi, /export function listaDeResposta<T>/);
  assert.match(serverApi, /Resposta inválida da API: lista de dados não encontrada/);
  assert.match(trilhas, /listaDeResposta<TrilhaResumo>/);
  assert.match(inicio, /listaDeResposta<AvaliacaoItem>/);
  assert.match(historico, /listaDeResposta<AvaliacaoItem>/);
  assert.match(historico, /listaDeResposta<TrilhaResumo>/);
});

test('BFF de PDF preserva o tipo e os cabeçalhos de arquivo necessários', async () => {
  const route = await read('app/bff/[...path]/route.ts');
  assert.match(route, /content-type/);
  assert.match(route, /content-disposition/);
  assert.match(route, /content-length/);
});

test('alteração de senha envia senha atual e nova senha ao backend', async () => {
  const form = await read('app/(app)/perfil/editar/editar-form.tsx');
  assert.match(form, /name="senhaAtual"/);
  assert.match(form, /corpo\.senhaAtual = senhaAtual/);
  assert.match(form, /corpo\.senha = senha/);
  assert.match(form, /nova senha deve ser diferente da senha atual/i);
});
