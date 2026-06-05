# Gestão Financeira API

API local para testar no Postman.

## Como rodar

Na raiz do projeto `gestao_financeira`:

```bash
npm run api
```

Base URL:

```txt
http://localhost:3000
```

## Endpoints

```txt
GET    /

GET    /categories
POST   /categories
PUT    /categories/:id
DELETE /categories/:id

GET    /transactions
POST   /transactions
DELETE /transactions/:id
```

## Health-check

```http
GET /
```

Resposta:

```json
{
  "ok": true,
  "name": "gestao-financeira-api"
}
```

## Criar categoria

```json
{
  "name": "health",
  "displayName": "Saúde",
  "icon": "favorite",
  "background": "#FFB6B6",
  "isIncome": false
}
```

## Criar transação

Use o `id` da categoria `income` retornado em `GET /categories`.

```json
{
  "description": "Salário de outubro",
  "value": 3500.50,
  "date": "2026-04-29",
  "categoryId": "cat-income"
}
```

## Collection Postman

```txt
backend/postman/Gestao Financeira API.postman_collection.json
```
