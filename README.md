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

No diretório [petshop-ui/](petshop-ui/):

- `npm install`

### 2) Configurar banco da API

A API lê variáveis em `petshop-ui/server/.env`.

Variáveis usadas:

- `PORT` (opcional, padrão `3001`)
- `DB_HOST` (ex.: `localhost`)
- `DB_PORT` (ex.: `3306`)
- `DB_NAME` (ex.: `petshop`)
- `DB_USER` (ex.: `root`)
- `DB_PASSWORD`
- `BCRYPT_SALT_ROUNDS` (opcional)

### 3) Subir a API

No diretório [petshop-ui/](petshop-ui/):

- `npm run api:start`

Endpoints principais:

- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET/POST /api/tutores`
- `GET/POST /api/pacientes`
- `GET/POST /api/veterinarios`
- `GET/POST /api/responsaveis`
- `GET /api/usuarios`
- `GET/POST /api/agendamentos`

### 4) Subir o app Expo

No diretório [petshop-ui/](petshop-ui/):

- `npm start`

Para web:

- `npm run web`

#### Importante (celular / Expo Go)

Se o app estiver rodando no celular, **não use `localhost`** para a API.
Defina `EXPO_PUBLIC_API_URL` apontando para o IP do seu computador na rede, por exemplo:

- PowerShell: ` $env:EXPO_PUBLIC_API_URL = 'http://192.168.0.10:3001' `

Depois rode `npm start`.

## Testes

No diretório [petshop-ui/](petshop-ui/):

- `npm run test:server`
- `npm run test:server:coverage`

## Documentação (processo)

- Plano (GPP): [docs/GPP-PLANO.md](docs/GPP-PLANO.md)
- Acompanhamento (GPR): [docs/GPR-ACOMPANHAMENTO.md](docs/GPR-ACOMPANHAMENTO.md)
- Checklist de qualidade (GQA): [docs/GQA-CHECKLIST.md](docs/GQA-CHECKLIST.md)
- Requisitos (GRE): [docs/GRE-REQUISITOS.md](docs/GRE-REQUISITOS.md)
- Aquisição (RAP): [docs/RAP-AQUISICAO.md](docs/RAP-AQUISICAO.md)
