# Quick Start Guide - CNX Automated Testing

> 🚀 Comece a rodar testes em 5 minutos!

Este guia vai te ajudar a configurar o ambiente e executar seus primeiros testes de forma rápida e simples.

---

## 📋 O que você vai precisar

- ✅ Node.js 20+ instalado ([Download](https://nodejs.org/))
- ✅ Git instalado ([Download](https://git-scm.com/))
- ✅ Editor de código (recomendamos VSCode)
- ✅ Acesso às credenciais de teste

---

## 🚀 Passo a Passo

### 1️⃣ Clonar o Repositório

```bash
git clone https://github.com/sua-org/cnx-automated-testing.git
cd cnx-automated-testing
```

### 2️⃣ Instalar Dependências

```bash
# Instalar pacotes npm
npm install

# Instalar browsers do Playwright
npx playwright install --with-deps
```

> 💡 **Dica:** O comando `--with-deps` instala dependências do sistema necessárias para os browsers.

### 3️⃣ Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux/Mac
cp .env.example .env
```

Edite o arquivo `.env` e preencha com as credenciais de teste:

```env
# URLs
BASE_URL=https://sua-url-de-teste.com
API_BASE_URL=https://api-url.com
API_LOGIN_URL=https://az6peeldh9.execute-api.us-east-1.amazonaws.com/user/login

# Credenciais - Admin
ADMIN_CPF=12345678900
ADMIN_PASSWORD=senha123

# Credenciais - N1
N1_CPF=12345678901
N1_PASSWORD=senha123

# Credenciais - N2
N2_CPF=12345678902
N2_PASSWORD=senha123

# Credenciais - N3
N3_CPF=12345678903
N3_PASSWORD=senha123

# Adicione as demais credenciais conforme necessário...
```

> ⚠️ **Importante:** O arquivo `.env` NÃO deve ser commitado no Git. Ele já está no `.gitignore`.

### 4️⃣ Executar os Testes

```bash
# Executar todos os testes
npm test

# Ver o relatório HTML
npx playwright show-report
```

**Pronto! 🎉** Você já rodou seus primeiros testes!

---

## 🎯 Próximos Passos

Agora que você já tem o ambiente configurado, aqui estão algumas coisas úteis:

### 📖 Comandos Úteis

```bash
# Executar testes em modo visual (headed)
npx playwright test --headed

# Executar um teste específico
npx playwright test login.spec.ts

# Executar testes de um módulo específico
npx playwright test tests/e2e/web/crop-monitoring-web/

# Executar com debug
npx playwright test --debug

# Executar apenas testes de API
npx playwright test tests/e2e/api/

# Ver relatório do último teste
npx playwright show-report
```

### 🔍 Explorar o Código

```
tests/
├── e2e/
│   ├── web/          👈 Comece aqui! Testes de interface web
│   └── api/          👈 Testes de API
├── pages/            👈 Page Objects reutilizáveis
└── support/
    ├── fixtures/     👈 Fixtures de autenticação
    └── services/     👈 Helpers e serviços
```

### 📝 Criar Seu Primeiro Teste

1. Defina a User Story no Azure DevOps (ex: US-1234)
2. Crie uma branch seguindo o padrão:
   ```bash
   git checkout -b feature/US-1234-meu-teste
   ```
3. Crie o arquivo de teste em `tests/e2e/web/`:

   ```typescript
   import { test, expect } from '@playwright/test';

   test.describe('Meu Módulo', () => {
     test('deve fazer algo específico', async ({ page }) => {
       await page.goto('/');
       // Seus testes aqui
     });
   });
   ```

4. Execute o teste:
   ```bash
   npx playwright test meu-teste.spec.ts --headed
   ```
5. Faça commit seguindo o padrão:

   ```bash
   git add .
   git commit -m "test: add meu teste específico

   AB#1234"
   git push -u origin feature/US-1234-meu-teste
   ```

---

## 🔐 Autenticação nos Testes

O projeto possui **duas formas de autenticação**:

### ⚡ Via API (Rápida - ~500ms) - **USE ESTA!**

```typescript
import { test } from '@/support/fixtures/auth.fixture';

test('meu teste autenticado', async ({ authenticatedPageAsAdmin }) => {
  // Já está logado como Admin!
  await authenticatedPageAsAdmin.goto('/dashboard');
  // seus testes...
});
```

**Perfis disponíveis:**

- `authenticatedPageAsAdmin`
- `authenticatedPageAsN1`
- `authenticatedPageAsN2`
- `authenticatedPageAsN3`
- `authenticatedPageAsAuditor`
- `authenticatedPageAsAgricultor`
- E outros...

### 🖥️ Via Browser (Lenta - ~5-10s) - **Apenas para testar Login**

```typescript
import { test } from '@playwright/test';

test('validar tela de login', async ({ page }) => {
  await page.goto('/login');
  // Testes específicos da interface de login
});
```

> 💡 **Regra de Ouro:** Use autenticação via API sempre que possível. Reserve a autenticação via browser apenas para validar a UI de login.

---

## 🛠️ Ferramentas de Qualidade

### Linting e Formatação

```bash
# Verificar código
npm run lint

# Corrigir problemas automaticamente
npm run lint:fix

# Formatar código
npm run format

# Verificar formatação
npm run format:check
```

> 💡 **Dica:** O Husky executa automaticamente lint e formatação antes de cada commit!

---

## 🔀 Git Flow (Resumo)

> 💡 **Importante:** Usamos `develop` como branch de integração. Main sempre estável!

```bash
# 1. Atualizar develop (NÃO main!)
git checkout develop && git pull origin develop

# 2. Criar branch (US-XXXX do Azure DevOps)
git checkout -b feature/US-1234-descricao

# 3. Desenvolver e commitar
git add .
git commit -m "test: descrição do que foi feito

AB#1234"

# 4. Enviar para GitHub
git push -u origin feature/US-1234-descricao

# 5. Criar Pull Request para DEVELOP e solicitar review
# Base: develop (não main!)

# 6. Após merge, deletar branch
git checkout develop && git pull origin develop
git branch -d feature/US-1234-descricao
```

**📖 Fluxo:** `feature → develop` (diário) → `develop → main` (quando estável)

**📖 Mais detalhes:** Consulte o [Git Flow Guide](./GIT_FLOW_GUIDE.md) completo.

---

## 🐛 Problemas Comuns

### ❌ Erro: "browsers not found"

```bash
npx playwright install --with-deps
```

### ❌ Erro: "BASE_URL is not defined"

Verifique se o arquivo `.env` existe e está preenchido corretamente.

### ❌ Testes falhando por timeout

- Verifique sua conexão com a internet
- Aumente o timeout em `playwright.config.ts` se necessário
- Verifique se a aplicação está acessível

### ❌ Erro de autenticação

- Verifique as credenciais no arquivo `.env`
- Confirme se as credenciais estão válidas no ambiente de teste
- Verifique a URL da API de login

### ❌ Erro: "Permission denied" no Git

Verifique suas credenciais do GitHub e configure o SSH ou token de acesso.

---

## 💬 Precisa de Ajuda?

- 📖 Leia o [README.md](./README.md) completo
- 🔀 Consulte o [Git Flow Guide](./GIT_FLOW_GUIDE.md)
- 💬 Entre em contato com o time no Slack/Teams: `#qa-automation`
- 🐛 Reporte bugs ou dúvidas via GitHub Issues

---

## ✅ Checklist de Setup

- [ ] Node.js 20+ instalado
- [ ] Repositório clonado
- [ ] Dependências instaladas (`npm install`)
- [ ] Browsers instalados (`npx playwright install --with-deps`)
- [ ] Arquivo `.env` criado e preenchido
- [ ] Testes executados com sucesso (`npm test`)
- [ ] Git Flow entendido
- [ ] Primeiro teste criado

---

## 🎉 Parabéns!

Você está pronto para começar a contribuir com testes automatizados!

**Próximos passos:**

1. Explore os testes existentes em `tests/e2e/`
2. Leia o [Git Flow Guide](./GIT_FLOW_GUIDE.md) para contribuir
3. Crie sua primeira branch e teste
4. Peça review para outro QA

**🚀 Bons testes!**

---

**Última atualização:** Outubro 2025  
**Versão:** 1.0
