# GPR — Acompanhamento do Projeto

Este documento serve como evidência de **Gerência de Projetos (GPR)**.

Repositório: https://github.com/shesfromasgard/TrabalhoESWII
Issues: https://github.com/shesfromasgard/TrabalhoESWII/issues
Kanban (GitHub Projects): https://github.com/shesfromasgard/TrabalhoESWII/projects

---

## 1) Papéis (simulação)

- PO (Product Owner): (nome)
- Dev 1: (nome)
- Dev 2: (nome)
- QA (pode ser rotativo): (nome)

---

## 2) Iterações (exemplo)

> Ajuste com as datas reais do grupo.

- Sprint 1: Autenticação (login/cadastro) + testes backend
- Sprint 2: Dashboard + filtros + cancelamento
- Sprint 3: Qualidade (lint/CI) + documentação MPS.Br

---

## 3) Riscos e mitigação

| Risco | Impacto | Prob. | Mitigação |
|---|---:|---:|---|
| Integração Expo ↔ API em rede local | Alto | Média | Documentar `EXPO_PUBLIC_API_BASE_URL` e fallback por plataforma |
| Banco MySQL indisponível no demo | Médio | Média | Endpoint `/api/health` e instruções de `.env` |
| Falta de evidências para MPS.Br | Alto | Média | Manter docs + prints do GitHub Projects/Issues/Actions |

---

## 4) Acompanhamento por Kanban

Evidência principal: quadro Kanban com colunas **To do / Doing / Done**, cards vinculados a Issues e PRs.

Para o PDF:
- Print do quadro completo
- Print de 1 issue exemplo mostrando: descrição, critérios de aceite, labels, link para PR
