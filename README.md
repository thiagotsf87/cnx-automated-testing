# CNX Automated Testing

> Suite de testes automatizados E2E para Conexão Biotec usando Playwright + TypeScript

[![Playwright](https://img.shields.io/badge/Playwright-1.48+-45ba4b?logo=playwright)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js)](https://nodejs.org/)

Suite completa de testes automatizados que cobre fluxos web e APIs do Conexão Biotec. O projeto prioriza reutilização de componentes, isolamento de responsabilidades, autenticação otimizada e integração com Azure DevOps + GitHub para garantir qualidade e rastreabilidade.

## 📑 Navegação Rápida

- [🚀 Início Rápido](#-início-rápido)
- [✨ Features Principais](#-features-principais)
- [📚 Documentação](#-índice-de-documentação)
- [⚡ Comandos Rápidos](#-comandos-rápidos)
- [🛠️ Tecnologias](#tecnologias-e-ferramentas)
- [📁 Estrutura](#-estrutura-de-pastas)
- [⚙️ Configuração](#configuração)
- [🧪 Execução](#execução-dos-testes)
- [🔐 Autenticação](#estratégia-de-autenticação)
- [🤝 Contribuindo](#-contribuindo)
- [🔍 Depuração](#-dicas-de-depuração)

---

## 🚀 Início Rápido

**Novo no projeto?** Veja o [Quick Start Guide](./QUICK_START.md) para começar em 5 minutos!

## ✨ Features Principais

- ✅ **Testes E2E Web e API** - Cobertura completa de fluxos web e endpoints REST
- ⚡ **Autenticação Otimizada** - Login via API (~500ms) vs Browser (~5-10s)
- 🏗️ **Arquitetura Page Object** - Código reutilizável e fácil manutenção
- 🔐 **Múltiplos Perfis** - Suporte para 12+ perfis de usuário (Admin, N1-N3, Auditor, etc.)
- 🔄 **Integração Azure DevOps + GitHub** - Rastreabilidade automática de User Stories e Bugs
- 🎯 **TypeScript Strict** - Type safety e IntelliSense completo
- 🧪 **Helpers Reutilizáveis** - Serviços especializados para cada módulo
- 📊 **Relatórios HTML** - Evidências visuais com screenshots e traces
- 🚦 **CI/CD Ready** - GitHub Actions configurado e pronto para uso
- 🔍 **Linting e Formatação** - ESLint + Prettier + Husky para qualidade de código

## 📚 Documentação

| Documento                                    | Público    | Descrição                             |
| -------------------------------------------- | ---------- | ------------------------------------- |
| **[QUICK_START.md](./QUICK_START.md)**       | Iniciantes | 🚀 Começar em 5 minutos               |
| **[GIT_FLOW_GUIDE.md](./GIT_FLOW_GUIDE.md)** | Time QA    | 🔀 Git Flow e integração Azure/GitHub |
| **README.md** (este arquivo)                 | Todos      | 📖 Documentação completa do projeto   |

### ⚡ Comandos Rápidos

```bash
# Instalar dependências e browsers
npm install
npx playwright install --with-deps

# Executar testes
npm test
```

## Tecnologias e Ferramentas

- Node.js + npm
- Playwright Test (browser + API)
- TypeScript
- ESLint + eslint-plugin-playwright
- Prettier
- Husky + lint-staged
- Dotenv para injetar credenciais e URLs

## 📁 Estrutura de Pastas

```
cnx-automated-testing/
├── tests/
│   ├── e2e/
│   │   ├── web/                    # 🌐 Testes E2E interface web
│   │   │   ├── crop-monitoring-web/
│   │   │   ├── seed-web/
│   │   │   ├── silo-web/
│   │   │   ├── bond-web/
│   │   │   ├── license-agreement-web/
│   │   │   ├── volume-extension-web/
│   │   │   ├── volume-transfer-web/
│   │   │   ├── aditional-volume-web/
│   │   │   ├── pre-certification-web/
│   │   │   └── login.spec.ts
│   │   └── api/                    # 🔌 Testes E2E de APIs
│   │       └── crop-monitoring-api/
│   ├── pages/                      # 📄 Page Objects (padrão POM)
│   │   ├── crop-monitoring-pages/
│   │   ├── seed-pages/
│   │   └── login-pages/
│   └── support/
│       ├── fixtures/               # 🔧 Fixtures Playwright
│       │   └── auth.fixture.ts     # Autenticação compartilhada
│       ├── services/               # 🛠️ Helpers e serviços
│       │   ├── auth.helper.ts      # Autenticação API/Browser
│       │   └── crop-monitoring.helper.ts
│       └── utils/                  # 🔨 Utilitários
│           └── env.ts              # Variáveis de ambiente
├── test-files/
│   ├── documents/                  # 📎 Arquivos para upload em testes
│   └── screenshots/                # 📸 Screenshots gerados (gitignored)
├── .github/
│   └── workflows/
│       └── playwright.yml          # 🚀 CI/CD GitHub Actions
├── playwright.config.ts            # ⚙️ Configuração Playwright
├── tsconfig.json                   # ⚙️ Configuração TypeScript
├── eslint.config.mjs               # ⚙️ Regras ESLint
├── .prettierrc.json                # ⚙️ Configuração Prettier
├── package.json                    # 📦 Dependências e scripts
└── .env                            # 🔐 Variáveis de ambiente (local, não versionado)
```

### Arquivos de Configuração Principais

| Arquivo                            | Descrição                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `playwright.config.ts`             | Configuração global: timeouts, browsers, reporter HTML, BASE_URL via `.env` |
| `tsconfig.json`                    | TypeScript: mapeia `@/*` para `tests/*`, verificação estrita                |
| `eslint.config.mjs`                | Regras unificadas para TypeScript + Playwright + Prettier                   |
| `.prettierrc.json`                 | Formatação de código padronizada                                            |
| `.github/workflows/playwright.yml` | Pipeline CI/CD: executa testes e publica relatórios                         |

### 📎 Test Files

- **`test-files/documents/`** - Arquivos fixos (PDFs, imagens) usados nos testes de upload → **versionados no Git**
- **`test-files/screenshots/`** - Screenshots gerados durante execução dos testes → **ignorados no Git** (`.gitignore`)

## Pré-requisitos

- Node.js LTS (>= 20) e npm.
- Browsers suportados pelo Playwright (`npx playwright install --with-deps`).
- Acesso às credenciais de teste do Conexão Biotec.

## Configuração

1. Instale dependências:
   ```bash
   npm install
   ```
2. Copie o arquivo `.env` (não versão em controle) ou crie uma variante, mantendo somente chaves e preenchendo valores seguros:
   ```dotenv
   BASE_URL=
   API_BASE_URL=
   API_LOGIN_URL=https://az6peeldh9.execute-api.us-east-1.amazonaws.com/user/login
   ADMIN_CPF=
   ADMIN_PASSWORD=
   N1_CPF=
   N1_PASSWORD=
   N2_CPF=
   N2_PASSWORD=
   N3_CPF=
   N3_PASSWORD=
   AUDITOR_CPF=
   AUDITOR_PASSWORD=
   AGRICULTOR_CPF=
   AGRICULTOR_PASSWORD=
   RTVS_CPF=
   RTVS_PASSWORD=
   RTVI_CPF=
   RTVI_PASSWORD=
   B2B_CPF=
   B2B_PASSWORD=
   AVALIADOR_CPF=
   AVALIADOR_PASSWORD=
   AVALIADOR_CASHBACK_CPF=
   AVALIADOR_CASHBACK_PASSWORD=
   MULTIPLICADOR_CPF=
   MULTIPLICADOR_PASSWORD=
   DISTRIBUIDOR_CPF=
   DISTRIBUIDOR_PASSWORD=
   ```
   Variáveis opcionais usadas em cenários específicos:
   - `TEST_DOCUMENT`, `AGRICULTOR_TESTE_1/2/3`: documentos auxiliares para testes.
3. Configure os segredos no pipeline CI (GitHub Actions) com os mesmos nomes para permitir execução remota.

## Execução dos Testes

- Rodar toda a suíte em modo headless:
  ```bash
  npm test
  ```
- Rodar testes web de forma interativa:
  ```bash
  npx playwright test tests/e2e/web --headed --trace on
  ```
- Rodar testes de API isoladamente:
  ```bash
  npx playwright test tests/e2e/api --project=chromium
  ```
- Abrir o relatório HTML mais recente:
  ```bash
  npx playwright show-report
  ```

## Qualidade e Padronização

- `npm run lint`: valida as regras de estilo/qualidade (ESLint + TypeScript).
- `npm run lint:fix`: corrige problemas autofixáveis.
- `npm run format` / `npm run format:check`: aplica/verifica o padrão Prettier.
- Hooks Husky executam `lint-staged` no `pre-commit`, garantindo que arquivos `.ts/.tsx` passem por ESLint + Prettier antes do commit.

## Estratégia de Autenticação

O projeto utiliza **duas abordagens** de autenticação, cada uma otimizada para seu contexto:

### 🚀 **Autenticação via API** (Padrão - Rápida)

- **Método**: `AuthHelper.getAuthTokenViaAPI()`
- **Tempo**: ~500ms
- **Uso**:
  - Fixtures de autenticação (`auth.fixture.ts`)
  - Preparação de massa de dados (`CropMonitoringHelper`)
  - Testes de API pura
- **Vantagens**: 10-20x mais rápido, não precisa de browser, mais confiável

### 🖥️ **Autenticação via Browser** (Específica - Validação UI)

- **Método**: `AuthHelper.getAuthTokenViaBrowser()`
- **Tempo**: ~5-10s
- **Uso**:
  - Testes que validam o fluxo de login (`login.spec.ts`)
  - Testes E2E que verificam a interface de autenticação
- **Vantagens**: Valida a experiência do usuário

**Regra de ouro**: Use autenticação via API sempre que possível. Reserve a autenticação via browser apenas para testes que validam a UI de login.

## Boas Práticas Recomendadas

### 🧪 Testes e Código

- **Page Objects**: concentre seletores e ações em `tests/pages` para evitar duplicação e facilitar manutenção.
- **Helpers de serviço**: encapsule chamadas externas e preparações de massa de dados em `tests/support/services` (ex.: `CropMonitoringHelper`).
- **Fixtures**: use `tests/support/fixtures` para compartilhar contexto autenticado sem duplicar login.
- **Autenticação inteligente**: prefira `getAuthTokenViaAPI()` para preparação de dados e `getAuthTokenViaBrowser()` apenas para validação de UI.
- **Variáveis de ambiente**: nunca versionar valores reais; mantenha um `.env.example` (sugestão) com as chaves necessárias e use `.env` apenas localmente.
- **Timeouts**: respeite os limites globais definidos em `playwright.config.ts` e prefira waits orientados a estado (`toBeVisible`, `waitForURL`) em vez de `waitForTimeout`.
- **Logs e screenshots**: utilize `page.screenshot` e `console.warn` somente quando agregarem evidências; limpe logs de debug antes de finalizar PRs.
- **CI verde**: antes de abrir PR, execute `npm test` e `npm run lint` localmente para evitar falhas na Action.

### 🔀 Git e Versionamento

- **Git Flow**: siga o [Git Flow Guide](./GIT_FLOW_GUIDE.md) - usamos estratégia com `develop` branch
- **Fluxo**: `feature → develop → main` (main sempre estável para regressão pré-produção)
- **Branches**: sempre use o padrão `feature/US-XXXX-descricao` ou `fix/BUG-XXXX-descricao`
- **Commits**: utilize [Conventional Commits](https://www.conventionalcommits.org/) (`test:`, `feat:`, `fix:`, etc.)
- **Azure DevOps**: vincule commits e PRs usando `AB#<ID>` para rastreabilidade automática
- **Code Review**: todo PR precisa de aprovação de pelo menos 1 QA antes do merge
- **Proteção**: nunca faça commit direto na `main` ou `develop` - sempre crie uma branch e PR

## 🤝 Contribuindo

Antes de contribuir, leia o **[Git Flow Guide](./GIT_FLOW_GUIDE.md)** completo. Aqui está um resumo rápido:

### Workflow Básico

```bash
# 1. Atualizar develop (NÃO main!)
git checkout develop && git pull origin develop

# 2. Criar branch (substituir US-XXXX pelo ID real da User Story)
git checkout -b feature/US-XXXX-descricao-curta

# 3. Desenvolver e commitar
git add .
git commit -m "test: add new test for feature X

AB#XXXX"

# 4. Enviar para GitHub
git push -u origin feature/US-XXXX-descricao-curta

# 5. Criar Pull Request para DEVELOP
# - Base: develop (não main!)
# - Título: [US-XXXX] Descrição clara
# - Descrição: Incluir link para Azure DevOps e AB#XXXX
# - Solicitar review de outro QA

# 6. Após merge, deletar branch
git checkout develop && git pull origin develop
git branch -d feature/US-XXXX-descricao-curta
```

**📖 Fluxo Completo:** `feature → develop` (diário) → `develop → main` (quando estável)

### Template de Pull Request

```markdown
## 🔗 Azure DevOps

**User Story:** [US-XXXX](https://dev.azure.com/org/projeto/_workitems/edit/XXXX)

## 📝 Descrição

[Descreva o que foi implementado]

## ✅ Checklist

- [ ] Testes executando sem erros (`npm test`)
- [ ] Linter sem erros (`npm run lint`)
- [ ] Código formatado (`npm run format`)
- [ ] Page Objects/Helpers criados/atualizados
- [ ] Seguindo padrões do projeto

## 📎 Vinculação

Closes AB#XXXX
```

### Tipos de Commit

| Tipo        | Quando usar                          | Exemplo                                     |
| ----------- | ------------------------------------ | ------------------------------------------- |
| `test:`     | Novos testes ou alterações em testes | `test: add login validation scenarios`      |
| `feat:`     | Novos helpers, pages ou fixtures     | `feat: add crop monitoring helper`          |
| `fix:`      | Correção de bugs                     | `fix: correct selector in login page`       |
| `refactor:` | Refatoração de código                | `refactor: improve authentication helper`   |
| `chore:`    | Manutenção (deps, configs)           | `chore: update playwright to 1.40`          |
| `docs:`     | Documentação                         | `docs: update README with new instructions` |
| `ci:`       | CI/CD                                | `ci: add GitHub Actions workflow`           |

## 🔍 Dicas de Depuração

- Rode um único teste com `npx playwright test caminho/para/teste.spec.ts -g "nome do teste"`.
- Use `npx playwright show-trace trace.zip` para analisar falhas.
- Para investigar autenticação, explore os métodos utilitários de `AuthHelper` (ex.: `debugToken`, `debugRequests`).
- Execute com `--debug` para abrir o Playwright Inspector: `npx playwright test --debug`
- Use `--headed` para ver o browser em ação: `npx playwright test --headed`

## 📊 Scripts Disponíveis

```bash
npm test                 # Executar todos os testes
npm run lint             # Verificar problemas de linting
npm run lint:fix         # Corrigir problemas de linting automaticamente
npm run format           # Formatar código com Prettier
npm run format:check     # Verificar formatação do código
```

## 🤝 Time QA

Este projeto é mantido pelo time de QA da Conexão Biotec. Para dúvidas ou sugestões:

- 📖 Consulte a [documentação](#-documentação)
- 🔀 Siga o [Git Flow Guide](./GIT_FLOW_GUIDE.md) para contribuições
- 💬 Comunique-se com o time via Slack/Teams no canal `#qa-automation`

## 📚 Recursos Externos

- [Playwright Documentation](https://playwright.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Azure DevOps + GitHub Integration](https://learn.microsoft.com/en-us/azure/devops/boards/github/)

---

**Projeto:** CNX Automated Testing  
**Tech Stack:** Playwright + TypeScript + Node.js  
**Última atualização:** Outubro 2025

**🚀 Bons testes!**
