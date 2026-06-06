# 💰 Gestão Financeira

App de gestão financeira pessoal com frontend em Expo/React Native e backend HTTP com Node.js, PostgreSQL (via Docker) e Prisma.

## 🔑 Credenciais

```txt
Usuário: mariana
Senha:   123456
```

> A autenticação é feita localmente no frontend — os valores estão fixos no código. A API não possui rotas de login ou tokens de acesso.

## 📁 Estrutura

```txt
app/           Telas do app com Expo Router
components/    Componentes reutilizáveis
constants/     Cores e configuração das categorias fixas
contexts/      Estado global (autenticação e dados financeiros)
services/      Cliente HTTP da API (apiClient.js)
styles/        Estilos globais
assets/        Imagens e ícones
backend/       API HTTP + schema Prisma + arquivos do Postman
database/      Persistência local legada (mantida como fallback web)
```

## ⚙️ Requisitos

- [Node.js](https://nodejs.org/) (v18+)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — necessário para subir o PostgreSQL

> **Windows:** o Docker Desktop precisa estar aberto e com o engine ativo antes de rodar qualquer comando `docker`. Aguarde o ícone da baleia aparecer na bandeja do sistema antes de prosseguir.

- [Expo Go](https://expo.dev/go) — para testar no dispositivo físico (opcional)
- [Postman](https://www.postman.com/) — para testar a API (opcional)

## 🚀 Instalação

```bash
npm install
```

## ▶️ Rodando o projeto

Abra **três terminais** na raiz do projeto:

**Terminal 1 — banco de dados**

```bash
npm run docker:db
```

**Terminal 2 — backend**

```bash
npm run db:generate
npm run db:push
npm run api
```

> `db:generate` e `db:push` só precisam ser rodados na primeira vez ou quando o schema Prisma mudar.

**Terminal 3 — frontend**

```bash
npm start
```

No terminal do Expo, escolha uma opção:

```txt
a   Android / emulador
w   navegador
```

Ou escaneie o QR Code com o Expo Go.

### 📱 Testando no emulador Android

Se o emulador demorar para abrir, inicie-o manualmente antes de rodar o Expo:

```bash
# Git Bash / terminal Linux
$ANDROID_HOME/emulator/emulator @<nome-do-avd>
```

Aguarde a tela do Android carregar completamente, depois rode `npm start` e pressione `a`.

### 📲 Testando no dispositivo físico

Certifique-se de que o dispositivo e o computador estão na **mesma rede Wi-Fi**. Atualize a variável no `.env`:

```txt
EXPO_PUBLIC_API_BASE_URL=http://<seu-ip-local>:3000
```

Descubra seu IP com `ipconfig` (Windows) ou `ifconfig` (Linux/Mac).

## 🛠️ Scripts

```bash
npm start           # inicia o Expo
npm run android     # inicia no Android
npm run web         # inicia no navegador
npm run api         # inicia o backend (porta 3000)
npm run docker:db   # sobe o PostgreSQL no Docker
npm run db:generate # gera o Prisma Client
npm run db:push     # aplica o schema no banco
npm run lint        # executa o lint
```

## ✨ Funcionalidades

- Login com sessão persistida localmente
- Cadastro, listagem, edição e exclusão de transações
- Edição e exclusão por toque longo com modal
- Filtro de mês/ano nas telas de lista e resumo
- Categorias fixas: Renda, Alimentação, Casa, Educação e Viagens
- Cadastro de categorias customizadas
- Resumo financeiro por categoria com gráfico de pizza
- Cálculo de saldo (receitas − despesas)
- Integração completa com a API REST

## 📄 Backend e API

Veja [`backend/README.md`](backend/README.md) para detalhes sobre endpoints, variáveis de ambiente e uso do Postman.

## 📝 Observações

- A persistência oficial é feita via API + PostgreSQL.
- Os arquivos em `database/` são mantidos apenas como legado e fallback para web.
- O estado global fica em `contexts/GlobalState.jsx`, que consome a API e controla login/logout.
