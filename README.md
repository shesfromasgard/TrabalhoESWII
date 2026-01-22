# Trabalho ESWII — Petshop (Expo + API Node)

Aplicação de Petshop com **app Expo (React Native/Web)** e **API Node/Express** integrada a **MySQL (Sequelize)**.

## Estrutura

- [petshop-ui/](petshop-ui/) — app Expo + backend (API)
- [docs/](docs/) — evidências e documentação do processo (MPS.Br Nível F – simulado)

## Requisitos

- Node.js (recomendado 18+)
- MySQL em execução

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
