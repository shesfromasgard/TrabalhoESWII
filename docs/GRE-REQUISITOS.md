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


- **RF01 — Login**: usuário realiza login informando e-mail e senha.
  - Critério de aceite: retorna usuário sanitizado e permite acesso às telas autenticadas.

- **RF02 — Cadastro de agendamentos**: cadastrar de veterinários, pets, tutores, responsáveis e agendamentos de banho, tosa e consulta médica..
  - Critério de aceite: informações são listadas no banco de dados.

- **RF03 — Dashboard de recepção**: listar atendimentos e permitir abrir detalhes.
  - Critério de aceite: cards renderizam, modal abre com detalhes.

- **RF04 — Filtros de atendimentos**: filtrar por tipo, status e intervalo de datas.
  - Critério de aceite: contagem e aplicação de filtros funcionam.

- **RF05 — Cancelar atendimento**: alterar status para CANCELLED.
  - Critério de aceite: estado UI reflete cancelamento.

---

## 3) Requisitos não funcionais (RNF)

- **RNF01 — Testes unitários**: rotas da API e regras de filtro devem ter testes automatizados.
- **RNF02 — Qualidade**: lint deve passar sem erros no CI.
- **RNF03 — Segurança básica**: não retornar hash de senha no login.
- **RNF04 — Manutenibilidade**: organizar por módulos (`features/`, `server/`) e funções pequenas.
