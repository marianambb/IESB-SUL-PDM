# 🗄️ Gestão Financeira — API

API HTTP do app Gestão Financeira. Persistência em PostgreSQL via Docker e Prisma.

## 🔐 Autenticação

Esta API **não possui autenticação**. Todas as rotas são públicas. A validação de acesso ao app é feita localmente no frontend com credenciais fixas (`mariana` / `123456`).

## ⚙️ Variáveis de ambiente

Arquivo: `backend/.env`

```txt
PORT=3000
DATABASE_URL="postgresql://gestao:gestao@localhost:5432/gestao_financeira?schema=public"
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
```

> Se o arquivo não existir, copie `backend/.env.example`.

## 🚀 Como rodar

Na raiz do projeto:

```bash
npm run docker:db    # sobe o PostgreSQL
npm run db:generate  # gera o Prisma Client
npm run db:push      # cria as tabelas no banco
npm run api          # inicia o servidor na porta 3000
```

> `db:generate` e `db:push` só precisam ser rodados na primeira vez ou quando o schema Prisma mudar. O seed das 5 categorias padrão é feito automaticamente na primeira requisição à API.

## 🛣️ Endpoints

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

### ❤️ Health-check

```http
GET /
```

```json
{ "ok": true, "name": "gestao-financeira-api" }
```

### 🗂️ Categorias

Categorias padrão criadas pelo seed:

```txt
cat-income    Renda
cat-food      Alimentação
cat-house     Casa
cat-education Educação
cat-travel    Viagens
```

Categorias padrão não podem ser excluídas. Tentativa retorna `400`:

```json
{ "error": "Categorias padrão não podem ser excluídas" }
```

Exemplo — criar categoria:

```json
{
  "name": "health",
  "displayName": "Saúde",
  "icon": "favorite",
  "background": "#FFB6B6",
  "isIncome": false
}
```

### 💸 Transações

Exemplo — criar transação:

```json
{
  "description": "Salário de outubro",
  "value": 3500.50,
  "date": "2026-04-29",
  "categoryId": "cat-income"
}
```

Resposta inclui a categoria aninhada:

```json
{
  "id": "...",
  "description": "Salário de outubro",
  "value": 3500.5,
  "date": "2026-04-29T00:00:00.000Z",
  "categoryId": "cat-income",
  "category": {
    "id": "cat-income",
    "name": "income",
    "displayName": "Renda"
  }
}
```

### ✅ Validação

A API usa `zod`. Body inválido retorna `400`:

```json
{
  "error": "Dados inválidos",
  "details": [{ "field": "description", "message": "..." }]
}
```

## 📬 Postman

Arquivos em `backend/postman/`:

```txt
Gestao Financeira API.postman_collection.json
Gestao Financeira API.postman_environment.json
```

**Como importar:**

1. Abra o Postman
2. Importe a Collection e o Environment
3. Selecione o Environment `Gestão Financeira API`
4. Confirme que `baseUrl = http://localhost:3000`

**Fluxo recomendado de testes:**

```txt
1.  GET    /                           health-check
2.  GET    /categories                 lista categorias (anote o id do income)
3.  POST   /categories                 cria categoria customizada
4.  PUT    /categories/:id             edita categoria
5.  DELETE /categories/:id             exclui categoria customizada
6.  DELETE /categories/cat-income      valida erro de categoria padrão (400)
7.  POST   /transactions               cria transação
8.  GET    /transactions               lista transações com category expandida
9.  DELETE /transactions/:id           exclui transação
10. POST   /transactions (body vazio)  valida erro do Zod (400)
```