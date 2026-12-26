# AGENTS.md

## Sobre o Projeto

O **clone-tabnews-ia** é uma implementação do [TabNews](https://www.tabnews.com.br) desenvolvida acompanhando o [curso.dev](https://curso.dev) (Filipe Deschamps) com o auxílio de agentes de IA.

## Stack Tecnológica

- **Framework:** Next.js (App Router)
- **Biblioteca de UI:** React
- **Linguagem:** JavaScript
- **Banco de Dados:** PostgreSQL 19.0 (Docker)
- **Testes:** Vitest

## Regras de Desenvolvimento

- **Testes E2E obrigatórios para toda rota:** Toda rota da aplicação (páginas e endpoints de API) precisa ter um teste E2E em `tests/` que acesse o servidor Next.js real e o banco de dados PostgreSQL real (sem mockar o servidor ou o banco).

## Comandos Úteis

- `npm run services:up`: Sobe o banco PostgreSQL local no Docker e aguarda ficar pronto.
- `npm run services:stop`: Para o container do banco local.
- `npm run services:down`: Para e remove o container do banco local.
- `npm run dev`: Inicia o servidor de desenvolvimento do Next.js.
- `npm run build`: Gera a build de produção.
- `npm run start`: Inicia o servidor de produção.
- `npm test`: Gera a build e executa os testes E2E com Vitest.
- `npm run lint`: Executa o ESLint.
- `npm run format:check`: Verifica a formatação com Prettier.
