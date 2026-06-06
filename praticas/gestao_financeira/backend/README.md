# Gestão Financeira API

API HTTP usada pelo app Expo. Os dados são persistidos em PostgreSQL local via Docker e Prisma.

## Variáveis

Copie `backend/.env.example` para `backend/.env` se precisar recriar o ambiente.

```txt
PORT=3000
DATABASE_URL="postgresql://gestao:gestao@localhost:5432/gestao_financeira?schema=public"
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
```

## Como rodar

Na raiz do projeto:

```bash
npm install
npm run docker:db
npm run db:generate
npm run db:push
npm run api
```

O `db:push` cria as tabelas do Prisma no Postgres. O seed das 5 categorias padrão é feito automaticamente quando a API é acessada.

## Endpoints

```txt
GET    /

GET    /categories
POST   /categories
PUT    /categories/:id
DELETE /categories/:id

GET    /transactions
POST   /transactions
PUT    /transactions/:id
DELETE /transactions/:id
```

## Postman

Arquivos:

```txt
backend/postman/collection.json
backend/postman/Gestao Financeira API.postman_environment.json
```

Base URL:

```txt
http://localhost:3000
```

Não há token de acesso nesta versão. A validação de login do app ainda é local no frontend.
