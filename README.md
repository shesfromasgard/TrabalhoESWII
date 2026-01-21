# Trabalho ESWII – Pet Care

Monorepo com:
- `pet_care/`: Frontend React (Create React App, sem Vite)
- `api/`: Backend Node.js + SQLite (API REST)
- `docs/`: evidências e templates dos processos (MPS.Br Nível F)

## Requisitos (Issues)
- [REQ-01] Cadastro de Cliente e Pet
- [REQ-02] Cadastro de Veterinário
- [REQ-03] Agendamento de Banho/Tosa (validar horário disponível)
- [REQ-04] Agendamento de Consulta de Veterinário
- [REQ-05] Configuração do ambiente e Banco de Dados
- [REQ-06] Interface Gráfica

## Rodar o projeto

Instalar dependências (na raiz):

```bash
npm install
```

Rodar web + API (na raiz):

```bash
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:3001

## Qualidade

```bash
npm run lint
npm run test
```

