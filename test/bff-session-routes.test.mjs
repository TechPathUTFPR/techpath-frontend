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
