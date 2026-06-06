# Sistema de Gestão Financeira v1.0

Este projeto consiste em uma aplicação full-stack de gestão financeira desenvolvida como atividade prática para a disciplina de Programação Dispositivos Móveis (PDM). O ecossistema é composto por um aplicativo móvel desenvolvido em **React Native (Expo)** e uma API de persistência construída em **Node.js**.

---

## 🚀 Arquitetura do Projeto

O repositório foi estruturado em um modelo unificado (*monorepo*) para facilitar a execução e a correção:

*   📂 `frontend/`: Aplicação móvel React Native (Expo) com interface customizada e suporte a múltiplos ambientes de persistência.
*   📂 `backend/`: API HTTP em Node.js responsável pelas regras de negócio, validação rígida de esquemas e armazenamento permanente.

---

## 📱 Frontend (Aplicativo Móvel)

A aplicação foi customizada a partir do template base, incluindo aprimoramentos de interface, usabilidade e controle de fluxo solicitados:

*   **Filtros Avançados:** Filtro por Mês/Ano integrado nas telas de listagem e resumo financeiro.
*   **Visualização de Dados:** Gráfico de pizza interativo na aba de resumo para distribuição de despesas.
*   **Gestão de Itens:** Fluxo de edição e exclusão de transações acionado por toque longo com modais intuitivos.
*   **Categorias Dinâmicas:** Suporte a categorias customizadas além das cinco opções nativas/padrão.
*   **Autenticação Local:** Tela de login estruturada com validação de credenciais de acesso.
*   **Experiência do Usuário:** Mensagem de boas-vindas dinâmica exibindo o nome do usuário autenticado no painel principal.

---

## ⚙️ Backend (API HTTP)

O servidor centraliza a inteligência do sistema, garantindo integridade dos dados e expondo os endpoints necessários:

*   **Persistência Não-Volátil:** Substituição total do armazenamento volátil em memória por escrita física estruturada em disco (`data.json`).
*   **Validação Rígida:** Camada de segurança utilizando a biblioteca **Zod** para barrar payloads inválidos e retornar erros `400 Bad Request` detalhados.
*   **Regras de Domínio:** Bloqueio de segurança que impede a exclusão de categorias padrão do sistema (retornando erro contextualizado).
*   **Isolamento de Ambiente:** Estrutura preparada para leitura de variáveis através de arquivos `.env`.

---

## 🛠️ Instruções de Execução

Para rodar e testar o ecossistema integrado localmente, siga o passo a passo abaixo utilizando dois terminais:

### 1. Configurando e Rodando o Backend
Abra o primeiro terminal na pasta raiz do projeto:
```bash
# Navegar até o diretório do backend
cd backend

# Instalar as dependências do servidor
npm install

# Iniciar a API HTTP
npm run api
