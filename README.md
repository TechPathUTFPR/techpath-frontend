# TechPath Frontend

Interface web do TechPath (Next.js 16, App Router, React 19, Tailwind 4). É a **View** do MVC: toda regra de negócio e toda permissão ficam na API (`../backend`).

## Como funciona

- Login/cadastro chamam `/api/auth/*`, que grava o JWT num cookie **httpOnly** (`tp_token`).
- `/api/[...path]` é um proxy (BFF) que repassa a chamada à API com `Authorization: Bearer <token>`.
- `proxy.ts` faz a proteção otimista das rotas (redireciona quem não está logado e separa ADMIN/EDITOR do aluno). A decisão final é sempre da API (401/403).
- Aluno: `/inicio`, `/avaliacao` (30 afirmações), `/resultado/[id]`, `/historico`, `/trilhas`, `/perfil`.
- ADMIN/EDITOR: `/admin` com CRUD de usuários, áreas, trilhas, perguntas, alternativas, pesos (N:N), avaliações, respostas e resultados (o EDITOR não vê usuários/avaliações).

## Rodando

```bash
cp .env.example .env.local   # API_URL=http://localhost:3000
npm install
npm run dev                  # http://localhost:3001 se a API estiver na 3000: use PORT=3001 npm run dev
```

Suba antes a API (`../backend`, veja o README dela). Contas de teste vêm do `.env` da API (`ADMIN_*`, `EDITOR_*`); alunos se cadastram em `/cadastro`.

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Desenvolvimento |
| `npm run build` | Build de produção (standalone) |
| `node .next/standalone/server.js` | Inicia o build |
| `npm run lint` | ESLint |

## Projeto completo com Docker

Na raiz: `cp backend/.env.example backend/.env && docker-compose up --build` → front em http://localhost:3001, API/Swagger em http://localhost:3000/docs.

## Observações

- "Recuperar senha" é só a tela: a API não tem fluxo de redefinição.
