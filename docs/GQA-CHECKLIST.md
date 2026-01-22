# GQA — Checklist de Qualidade (revisão interna)

Use este checklist como evidência de **GQA**. A ideia é marcar a lista a cada PR/entrega.

---

## Checklist de revisão de código

- [ ] Código compila/roda (Expo + API)
- [ ] Não há credenciais commitadas (`server/.env` não está versionado)
- [ ] Entradas são validadas (ex.: login/cadastro)
- [ ] Respostas não expõem dados sensíveis (ex.: hash de senha)
- [ ] Funções pequenas e coesas (SRP)
- [ ] Nomes claros e padronizados

---

## Checklist de testes

- [ ] Testes do backend passam: `npm run test:server`
- [ ] Cobertura do backend gerada: `npm run test:server:coverage`
- [ ] Testes unitários de regras TS passam: `npm run test:ui`
- [ ] Cobertura de regras TS gerada: `npm run test:ui:coverage`

---

## Checklist de análise estática (smells)

- [ ] ESLint passa: `npm run lint`
- [ ] Relatório ESLint gerado: `npm run lint:report`
- [ ] Checar warnings e registrar correções em Issues (label `quality`)

---

## Evidência para o PDF

- Print do CI passando no PR (Actions)
- Print do resumo de testes e cobertura
- Print do lint sem erros
