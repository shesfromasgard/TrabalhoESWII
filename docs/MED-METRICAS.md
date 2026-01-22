# MED — Métricas e Coleta

Este documento define métricas simples e como coletar, para evidenciar **MED**.

---

## 1) Métricas de qualidade

### 1.1 Cobertura de testes (backend)

- Comando: `npm run test:server:coverage`
- Saída (gerada): `petshop-ui/tests/results/coverage-server/`
- Evidência: print do resumo e/ou `coverage-summary.json`

### 1.2 Cobertura de testes (regras TS)

- Comando: `npm run test:ui:coverage`
- Saída (gerada): `petshop-ui/tests/results/coverage-ui/`

### 1.3 Lint (defeitos estáticos)

- Comando: `npm run lint:report`
- Saída (gerada): `petshop-ui/tests/results/eslint-report.json`
- Evidência: print do total de warnings/erros antes e depois

---

## 2) Métricas de processo

- Nº de issues abertas/fechadas por sprint
- Nº de PRs criados/mergeados
- Nº de branches por feature

Como coletar (evidência): prints do GitHub (Issues, PRs, Branches) e do Kanban.
