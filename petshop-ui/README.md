# petshop-ui

App Expo (React Native + Web) + API Node/Express no mesmo projeto.

## Scripts

No diretório `petshop-ui/`:

- `npm run start` — inicia o Expo
- `npm run web` — Expo no navegador
- `npm run android` — Expo no Android
- `npm run api:start` — inicia a API (`server/index.js`)
- `npm run api:dev` — API com reload (nodemon)
- `npm run lint` — ESLint (qualidade)
- `npm run lint:report` — gera relatório JSON do ESLint
- `npm run test:server` — testes do backend (Jest)
- `npm run test:server:coverage` — cobertura do backend
- `npm run test:ui` — testes unitários de regras TypeScript (Vitest)
- `npm run test:ui:coverage` — cobertura dos testes TypeScript

## Configuração do banco

Crie `server/.env` com:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=petshop
DB_USER=root
DB_PASSWORD=sua_senha
```

## Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`

## UI (Recepção)

- Dashboard com filtros e modal de detalhes
- Cancelamento (status) no estado local

> Para detalhes completos, veja o README na raiz do repositório.
