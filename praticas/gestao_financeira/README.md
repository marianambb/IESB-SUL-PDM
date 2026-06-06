# Gestao Financeira

Aplicacao de gestao financeira com frontend em Expo/React Native e backend HTTP com PostgreSQL local via Docker e Prisma.

## Estrutura do Projeto

```txt
app/                 Telas do frontend com Expo Router
components/          Componentes reutilizaveis do app
constants/           Cores e configuracao das categorias fixas
contexts/            Contextos globais de autenticacao e dados financeiros
database/            Persistencia local antiga, mantida como legado
assets/images/       Logo e icones do app
backend/             API HTTP integrada ao app e ao Postman
styles/              Estilos globais do frontend
```

## Principais Alteracoes Implementadas

- Tela de login antes do acesso ao app.
- Validacao de login com usuario e senha.
- Logo na tela de login usando `assets/images/icon.png`.
- Sessao persistida localmente.
- Botao de logout no cabecalho das abas.
- Mensagem de boas-vindas na tela principal com o nome do usuario autenticado.
- Cadastro de receitas e despesas.
- Listagem de transacoes.
- Edicao e exclusao de transacoes por toque longo, usando modal.
- Categorias fixas: Renda, Alimentacao, Casa, Educacao e Viagens.
- Cadastro de categorias customizadas no seletor de categoria.
- Resumo financeiro por categoria.
- Calculo de saldo: receitas menos despesas.
- Grafico de pizza no resumo usando `react-native-svg`.
- Integracao HTTP do frontend com a API em `services/apiClient.js`.
- Persistencia no backend usando PostgreSQL via Docker e Prisma.
- Backend dentro da pasta `backend/`.
- Collection e Environment do Postman para testar a API.
- Validacao da API com `zod`.

## Credenciais do App

Use estas credenciais para acessar a aplicacao:

```txt
Usuario: mariana
Senha: 123456
```

## Como Rodar em Outro Computador

### 1. Instalar requisitos

Instale:

- Node.js
- npm
- Expo Go no celular, se for testar pelo dispositivo fisico
- Postman, se for testar a API

### 2. Instalar dependencias

Na pasta do projeto:

```bash
npm install
```

### 3. Rodar o frontend

```bash
npm start
```

Ou, se quiser limpar cache:

```bash
npx expo start -c
```

Depois escolha uma opcao no terminal:

```txt
w  abrir no navegador
a  abrir no Android/emulador
```

Tambem e possivel escanear o QR Code pelo Expo Go.

### 4. Entrar no app

Na tela de login:

```txt
Usuario: mariana
Senha: 123456
```

## Scripts Disponiveis

```bash
npm start       # inicia o Expo
npm run web     # inicia o Expo no navegador
npm run android # inicia no Android
npm run ios     # inicia no iOS
npm run api     # inicia o backend local
npm run docker:db # inicia o PostgreSQL no Docker
npm run db:push # aplica o schema Prisma no PostgreSQL
npm run lint    # executa o lint
```

## Persistencia e API

As transacoes e categorias customizadas sao salvas pela API HTTP em `services/apiClient.js`.

Arquivos locais antigos mantidos apenas como legado:

```txt
database/transactionsDatabase.native.js
```

No Web, existe um fallback persistente compatível com navegador:

```txt
database/transactionsDatabase.js
```

O estado global fica em:

```txt
contexts/GlobalState.jsx
```

Esse contexto consome a API, expoe as funcoes de adicionar, editar e excluir transacoes, e tambem controla login/logout.

## Funcionalidades do Frontend

### Login

Arquivo:

```txt
app/login.jsx
```

Fluxo:

1. Usuario informa login e senha.
2. O app valida `mariana` e `123456`.
3. Se estiver correto, a sessao e salva.
4. O usuario e direcionado para as abas principais.

### Transacoes

Arquivo:

```txt
app/(tabs)/index.jsx
```

Funcionalidades:

- Lista receitas e despesas.
- Mostra mensagem de boas-vindas.
- Toque longo em uma transacao abre modal de edicao.
- Modal permite salvar alteracoes ou excluir a transacao.

### Adicionar Transacao

Arquivo:

```txt
app/(tabs)/add-transactions.jsx
```

Campos:

- Descricao
- Valor
- Data
- Categoria
- Nova categoria customizada

### Resumo

Arquivo:

```txt
app/(tabs)/summary.jsx
```

Mostra:

- Total por categoria.
- Saldo.
- Grafico de pizza com as despesas.
- Categorias customizadas incluidas no resumo e no grafico.

## Backend Local

O backend fica dentro de:

```txt
backend/
```

Para rodar:

```bash
npm run docker:db
npm run db:generate
npm run db:push
npm run api
```

Base URL:

```txt
http://localhost:3000
```

O banco usado pela API roda em Docker:

```txt
postgresql://gestao:gestao@localhost:5432/gestao_financeira
```

As tabelas sao gerenciadas pelo Prisma em `backend/prisma/schema.prisma`.

## Endpoints da API

### Health-check

```http
GET /
```

Resposta esperada:

```json
{
  "ok": true,
  "name": "gestao-financeira-api"
}
```

### Categorias

```http
GET /categories
POST /categories
PUT /categories/:id
DELETE /categories/:id
```

O seed cria 5 categorias padrao:

```txt
income
food
house
education
travel
```

Categorias padrao nao podem ser excluidas. Ao tentar excluir `income`, a API retorna `400` com:

```json
{
  "error": "Categorias padrão não podem ser excluídas"
}
```

Exemplo de criacao de categoria:

```json
{
  "name": "health",
  "displayName": "Saúde",
  "icon": "favorite",
  "background": "#FFB6B6",
  "isIncome": false
}
```

### Transacoes

```http
GET /transactions
POST /transactions
PUT /transactions/:id
DELETE /transactions/:id
```

Exemplo de criacao de transacao:

```json
{
  "description": "Salário de outubro",
  "value": 3500.50,
  "date": "2026-04-29",
  "categoryId": "cat-income"
}
```

A resposta vem com a categoria aninhada:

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

### Validacao

A API usa `zod`.

Exemplo de body invalido:

```json
{
  "description": ""
}
```

Resposta esperada:

```json
{
  "error": "Dados inválidos",
  "details": [
    {
      "field": "description",
      "message": "..."
    }
  ]
}
```

## Postman

Arquivos:

```txt
backend/postman/Gestao Financeira API.postman_collection.json
backend/postman/collection.json
backend/postman/Gestao Financeira API.postman_environment.json
```

No Postman:

1. Importe a Collection.
2. Importe o Environment.
3. Selecione o Environment `Gestão Financeira API`.
4. Confira a variavel:

```txt
baseUrl = http://localhost:3000
```

Fluxo recomendado de testes:

1. `GET /`
2. `GET /categories`
3. Copiar o id da categoria `income`, ou usar `cat-income`.
4. `POST /categories`
5. `PUT /categories/:id`
6. `DELETE /categories/:id`
7. `DELETE /categories/cat-income` para validar erro de categoria padrao.
8. `POST /transactions`
9. `GET /transactions`
10. `DELETE /transactions/:id`
11. `POST /transactions` com body invalido para validar erro do Zod.

## Observacoes Importantes

- O frontend e o backend sao separados por pasta, mas ficam no mesmo projeto.
- O app Expo depende da API para listar, criar, editar e excluir dados financeiros.
- A persistencia oficial fica no PostgreSQL acessado pela API.
- Para testar app e API ao mesmo tempo, deixe dois terminais abertos:

```bash
npm run docker:db
npm run db:push
npm start
npm run api
```
