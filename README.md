# Trabalho ESWII — Petshop (Expo + Node + MySQL)

Projeto de Petshop com:
- **App (Expo / React Native + Web)**: interface para recepção (dashboard, filtros, detalhes de atendimento).
- **API (Node + Express + Sequelize + MySQL)**: autenticação básica (cadastro/login) e healthcheck.

> Pasta principal: `petshop-ui/`

---

## Requisitos

- Node.js (LTS recomendado)
- MySQL (Workbench opcional)
- Git

---

## Estrutura do projeto

- `petshop-ui/app/`: telas Expo Router
- `petshop-ui/features/`: módulos de domínio (ex.: reception)
- `petshop-ui/components/`: componentes reutilizáveis (UI, hooks)
- `petshop-ui/server/`: API Express + Sequelize
- `petshop-ui/tests/server/`: testes do backend (Jest + Supertest)

---

## Guia de uso

Veja o passo a passo em: [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md)

## Evidências (MPS.Br Nível F)

- Mapa de evidências: [docs/MPS-NIVEL-F-EVIDENCIAS.md](docs/MPS-NIVEL-F-EVIDENCIAS.md)
- Requisitos (GRE): [docs/GRE-REQUISITOS.md](docs/GRE-REQUISITOS.md)
- Checklist de qualidade (GQA): [docs/GQA-CHECKLIST.md](docs/GQA-CHECKLIST.md)
- Acompanhamento do projeto (GPR): [docs/GPR-ACOMPANHAMENTO.md](docs/GPR-ACOMPANHAMENTO.md)
- Plano/portfólio (GPP): [docs/GPP-PLANO.md](docs/GPP-PLANO.md)
- Métricas (MED): [docs/MED-METRICAS.md](docs/MED-METRICAS.md)
- Aquisição (RAP): [docs/RAP-AQUISICAO.md](docs/RAP-AQUISICAO.md)

---

## Como rodar

### 1) Instalar dependências

No diretório `petshop-ui/`:

```bash
npm install
```

### 2) Configurar o banco (MySQL)

Crie um banco e configure o arquivo `petshop-ui/server/.env` (este arquivo **não deve** ser commitado).

Exemplo de variáveis:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=petshop
DB_USER=root
DB_PASSWORD=sua_senha
```

### 3) Subir a API

```bash
npm run api:start
```

Endpoints úteis:
- `GET /api/health` — verifica API + conexão com o banco
- `POST /api/auth/register` — cadastro (sem JWT por enquanto)
- `POST /api/auth/login` — login (sem JWT por enquanto)

### 4) Subir o app (Expo)

Em outro terminal:

```bash
npm run start
```

Atalhos:
- `npm run web` — abre no navegador
- `npm run android` — abre no emulador/dispositivo Android

---

## Funcionalidades (UI)

### Recepção (Dashboard)

- Lista de atendimentos (dados mockados/estado local nesta versão)
- **Filtros**: tipo de atendimento, situação, intervalo de datas
- Modal de detalhes por atendimento
- **Cancelar atendimento** (altera status para `CANCELLED` no estado local)

### Componentes importantes

- `components/ui/CalendarModal.tsx`: calendário modal reutilizável (seleção de data)
- `features/reception/components/AppointmentFilters.tsx`: filtros com seletor de datas por calendário

---

## Testes

### Backend

```bash
npm run test:server
```

Cobertura:

```bash
npm run test:server:coverage
```

A config do Jest do backend está em `petshop-ui/jest.server.config.cjs`.

---

## Observações técnicas

- A API usa `dotenv` carregando `petshop-ui/server/.env`.
- CORS está habilitado.
- Autenticação atual é **simples** (não há JWT/sessão ainda).

---

## Próximos passos sugeridos

- Persistir atendimentos no MySQL (CRUD de agendamentos) e trocar o dashboard de mock para API.
- Implementar cancelamento persistente via endpoint (ex.: `PATCH /api/agendamentos/:id/cancelar`).
- Adicionar JWT e proteção de rotas.
