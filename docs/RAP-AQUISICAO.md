# RAP — Aquisição (dependências e justificativa)

Este documento registra as aquisições (bibliotecas/frameworks/APIs) usadas e o motivo, como evidência de **RAP**.

---

## Principais dependências

### App
- **Expo / React Native**: acelera desenvolvimento multiplataforma (Android/Web), roteamento e build.
- **expo-router**: organização de rotas baseada em arquivos, simplifica navegação.

### API
- **Express**: API HTTP simples e amplamente utilizada.
- **Sequelize + mysql2**: ORM e driver para persistência em MySQL.
- **dotenv**: configuração por ambiente sem commitar credenciais.
- **bcryptjs**: hash de senha no cadastro e verificação no login.

### Testes e qualidade
- **Jest + Supertest**: testes automatizados de rotas HTTP (backend).
- **Vitest**: testes unitários rápidos para regras TypeScript do app (sem depender do ambiente Expo).
- **ESLint**: análise estática para reduzir code smells.

---

## Critérios de seleção

- Comunidade/adoção
- Facilidade de uso e documentação
- Integração com o ecossistema (Expo/Node)
- Licença permissiva

---

## Registro de versões

As versões estão em `petshop-ui/package.json`.
