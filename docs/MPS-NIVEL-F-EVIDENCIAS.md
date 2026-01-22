# Evidências — MPS.Br Nível F (simulação)

Este documento organiza as **evidências** (links e artefatos) para a simulação dos processos do **MPS.Br Nível F** no projeto.

Repositório: https://github.com/shesfromasgard/TrabalhoESWII

> Dica para o PDF final: para cada processo abaixo, inclua 1–3 prints (GitHub/relatórios) + 1 link + 1 trecho curto (quando fizer sentido).

---

## GRE — Gerência de Requisitos

**Evidências sugeridas**
- Documento simples de requisitos: ver [GRE-REQUISITOS.md](GRE-REQUISITOS.md)
- Issues no GitHub representando requisitos/itens de backlog: https://github.com/shesfromasgard/TrabalhoESWII/issues
- Quadro Kanban (GitHub Projects) com colunas e cards ligados às issues
  - Link do quadro: https://github.com/shesfromasgard/TrabalhoESWII/projects (selecionar o projeto usado)

**Como provar rastreabilidade (mínimo)**
- Para cada requisito “Rxx”, registrar: link da issue, branch e/ou PR relacionado.

---

## GCO — Gerência de Configuração

**Evidências sugeridas**
- Estratégia de branches + commits descritivos (prints do histórico)
- Pull Requests com revisão (quando houver) e merge
- Padronização de scripts e organização do repositório

**Checklist rápido**
- [ ] Branch por feature/correção
- [ ] PR por mudança relevante
- [ ] Commits com mensagens descritivas

---

## GQA — Garantia da Qualidade

**Evidências sugeridas**
- Checklist de revisão: ver [GQA-CHECKLIST.md](GQA-CHECKLIST.md)
- Execução de testes e cobertura (prints do terminal e/ou relatório)
- Lint/qualidade com ESLint (print do relatório gerado)
- CI rodando em PR (quando configurado): workflow em `.github/workflows/ci.yml`

---

## GPR — Gerência de Projetos

**Evidências sugeridas**
- Planejamento e acompanhamento: ver [GPR-ACOMPANHAMENTO.md](GPR-ACOMPANHAMENTO.md)
- Quadro Kanban com status (To do / Doing / Done) e responsáveis
- Marcos (milestones) ou sprints (opcional)

---

## GPP — Gerência de Portfólio (simulação)

> Em disciplina, normalmente basta simular como se este projeto fosse parte de um portfólio.

**Evidências sugeridas**
- Plano/objetivos e justificativa do projeto no portfólio: ver [GPP-PLANO.md](GPP-PLANO.md)
- Critérios de priorização (valor, risco, esforço)

---

## MED — Medição

**Evidências sugeridas**
- Métricas e como coletar: ver [MED-METRICAS.md](MED-METRICAS.md)
- Cobertura de testes (backend e unit tests de regras/TS)
- Contagem de issues/PRs/commits (prints)

---

## RAP — Aquisição

**Evidências sugeridas**
- Lista de dependências e justificativa: ver [RAP-AQUISICAO.md](RAP-AQUISICAO.md)
- Justificativa de bibliotecas e frameworks usados (Expo, Express, Sequelize, etc.)

---

## Onde ficam os relatórios

- Cobertura backend (Jest): `petshop-ui/tests/results/coverage-server/` (gerado)
- Relatório ESLint: `petshop-ui/tests/results/eslint-report.json` (gerado)
- Cobertura unit tests TS (Vitest): `petshop-ui/tests/results/coverage-ui/` (gerado)

> Observação: esses arquivos podem estar no `.gitignore` (não precisam ser commitados). Para a entrega, use prints + passos de reprodução.
