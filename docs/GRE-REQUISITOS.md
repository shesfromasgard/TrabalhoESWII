# GRE — Requisitos (documento simples)

Este documento registra os requisitos acordados pela dupla/grupo e serve como **evidência de GRE**.

Repositório: https://github.com/shesfromasgard/TrabalhoESWII

---

## 1) Visão do produto

Sistema de Petshop com:
- App (Expo/React Native + Web) para recepção
- API (Node/Express + Sequelize + MySQL) para autenticação e evolução para agendamentos

---

## 2) Requisitos funcionais (RF)

> Preencha/ajuste conforme o que vocês definiram. Sugestão: transformar cada RF em uma **Issue** (tipo: Feature) e linkar aqui.

- **RF01 — Login**: usuário realiza login informando e-mail e senha.
  - Issue: (colar link)
  - Critério de aceite: retorna usuário sanitizado e permite acesso às telas autenticadas.

- **RF02 — Cadastro**: cadastrar usuário com nome/e-mail/senha/perfil.
  - Issue: (colar link)
  - Critério de aceite: não permite e-mail duplicado.

- **RF03 — Dashboard de recepção**: listar atendimentos e permitir abrir detalhes.
  - Issue: (colar link)
  - Critério de aceite: cards renderizam, modal abre com detalhes.

- **RF04 — Filtros de atendimentos**: filtrar por tipo, status e intervalo de datas.
  - Issue: (colar link)
  - Critério de aceite: contagem e aplicação de filtros funcionam.

- **RF05 — Cancelar atendimento**: alterar status para CANCELLED.
  - Issue: (colar link)
  - Critério de aceite: estado UI reflete cancelamento.

---

## 3) Requisitos não funcionais (RNF)

- **RNF01 — Testes unitários**: rotas da API e regras de filtro devem ter testes automatizados.
- **RNF02 — Qualidade**: lint deve passar sem erros no CI.
- **RNF03 — Segurança básica**: não retornar hash de senha no login/cadastro.
- **RNF04 — Manutenibilidade**: organizar por módulos (`features/`, `server/`) e funções pequenas.

---

## 4) Rastreabilidade (mínimo)

Preencha uma tabela simples (copie/cole e edite):

| Requisito | Issue | Branch | PR | Evidência (teste/print) |
|---|---|---|---|---|
| RF01 | link | `feature/login` | link | `npm run test:server` |
| RF04 | link | `feature/dashboard` | link | `npm run test:ui` |

---

## 5) Controle de mudanças

- Mudanças em requisitos devem ser registradas via Issue (label `change`) e refletidas no Kanban.
