# Git Flow - Guia para Time de QA

## 📋 Índice

- [Quick Reference](#-quick-reference)
- [Visão Geral](#visão-geral)
- [Estrutura de Branches](#estrutura-de-branches)
- [Fluxo de Trabalho](#fluxo-de-trabalho)
- [Padrão de Mensagens de Commit](#padrão-de-mensagens-de-commit)
- [Comandos Git Essenciais](#comandos-git-essenciais)
- [Boas Práticas](#boas-práticas)
- [Resolução de Conflitos](#resolução-de-conflitos)
- [Integração Azure DevOps + GitHub](#-integração-azure-devops--github)
- [Proteção de Branches](#️-proteção-de-branches-no-github)
- [Regras de Ouro](#-regras-de-ouro)

---

## ⚡ Quick Reference

### Estrutura de Branches

```bash
main                               # 🛡️  Produção - sempre estável
develop                            # 🔄 Integração - validação antes da main
feature/US-XXXX-descricao-curta    # 🚀 Nova funcionalidade/teste
fix/BUG-XXXX-descricao-curta       # 🐛 Correção de bug
hotfix/BUG-XXXX-descricao-curta    # 🚨 Correção urgente na main
refactor/descricao-curta           # ♻️  Refatoração
chore/descricao-curta              # 🔧 Manutenção
```

### Fluxo Principal

```
feature → develop (PR + review) → main (quando estável)
```

### Padrão de Commits

```bash
test:      # Novos testes ou alterações em testes
feat:      # Nova funcionalidade (helper, page, fixture)
fix:       # Correção de bugs
refactor:  # Refatoração de código
chore:     # Tarefas de manutenção
docs:      # Documentação
ci:        # CI/CD
```

### Vinculação Azure DevOps

```bash
# No commit
git commit -m "test: add login tests

AB#1234"

# No PR (descrição)
Closes AB#1234
```

### Comandos Mais Usados

```bash
# Iniciar nova feature (sempre a partir de develop)
git checkout develop && git pull origin develop
git checkout -b feature/US-XXXX-descricao

# Commitar
git add . && git commit -m "tipo: descrição"

# Enviar e criar PR para develop
git push -u origin feature/US-XXXX-descricao

# Após merge no develop, deletar branch
git checkout develop && git pull origin develop
git branch -d feature/US-XXXX-descricao

# Merge develop → main (quando acumular features)
git checkout main && git pull origin main
git merge develop --no-ff
git push origin main
```

---

## 🎯 Visão Geral

Este guia define o fluxo de trabalho Git para um time de 2 QAs trabalhando em automação de testes. Utilizamos uma estratégia com **3 níveis de branches** para garantir que a `main` esteja sempre estável e pronta para testes de regressão pré-produção.

### Por que usar branch `develop`?

🎯 **Problema:** Suite de testes quebrada na `main` pode bloquear deploy para produção  
✅ **Solução:** Branch `develop` como camada de integração e validação

### Princípios

- ✅ Uma feature = uma branch
- ✅ Commits pequenos e frequentes
- ✅ Mensagens descritivas e padronizadas
- ✅ Code review obrigatório (via Pull Request)
- ✅ **NUNCA** commitar direto na `main` ou `develop`
- ✅ Features sempre começam a partir de `develop`
- ✅ `main` sempre estável e confiável para regressão pré-produção

---

## 🌳 Estrutura de Branches

### Branches Principais

```
main
├── 🛡️  Produção - sempre estável e confiável
├── 📊 Base para testes de regressão pré-produção
├── ⛔ NUNCA fazer commit direto
└── ✅ Recebe merges apenas do develop (ou hotfix em emergências)

develop
├── 🔄 Integração - branch de trabalho principal
├── 🧪 Validação e testes antes de ir para main
├── ⛔ NUNCA fazer commit direto
└── ✅ Recebe merges das features via Pull Request
```

### Diagrama do Fluxo

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  feature/US-1234  ─────PR + Review────→  develop       │
│                                             │           │
│  feature/US-5678  ─────PR + Review────→  develop       │
│                                             │           │
│                                          (validar)      │
│                                             │           │
│                                             ↓           │
│                                           main          │
│                                        (sempre estável) │
│                                                         │
│  hotfix/BUG-9999  ──────Emergência─────→  main         │
│         │                                   │           │
│         └────────(sync back)───────────→  develop      │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Branches de Desenvolvimento

#### 1. **Feature Branches** (novas funcionalidades/testes)

```
feature/<US-ID>-<descrição-curta>
```

**Exemplos:**

- `feature/US-1234-test-login-validations`
- `feature/US-5678-api-crop-monitoring`
- `feature/US-9012-helper-seed-module`
- `feature/US-3456-page-object-silo`

> 💡 **Dica:** O `US-ID` deve corresponder ao ID da User Story no Azure DevOps (ex: US-1234, US-5678)

#### 2. **Fix Branches** (correções de bugs nos testes)

```
fix/<BUG-ID>-<descrição-curta>
```

**Exemplos:**

- `fix/BUG-7890-test-upload-timeout`
- `fix/BUG-1122-selector-crop-monitoring`
- `fix/BUG-3344-flaky-test-login`
- `fix/BUG-5566-api-authentication`

> 💡 **Dica:** Use o ID do Bug do Azure DevOps. Se não houver bug cadastrado, pode omitir o ID.

#### 3. **Refactor Branches** (refatoração/melhoria)

```
refactor/<descrição-curta>
```

**Exemplos:**

- `refactor/crop-monitoring-helper`
- `refactor/page-objects-structure`
- `refactor/authentication-fixture`

#### 4. **Chore Branches** (tarefas de manutenção)

```
chore/<descrição-curta>
```

**Exemplos:**

- `chore/update-dependencies`
- `chore/add-prettier-config`
- `chore/setup-ci-pipeline`

#### 5. **Hotfix Branches** (correções urgentes na main)

```
hotfix/<BUG-ID>-<descrição-curta>
```

**Exemplos:**

- `hotfix/BUG-9999-critical-auth-failure`
- `hotfix/BUG-8888-regression-blocker`

> ⚠️ **Quando usar:** APENAS para bugs críticos encontrados na `main` que bloqueiam produção

**Fluxo especial:**

```bash
# 1. Criar a partir da main
git checkout main
git checkout -b hotfix/BUG-9999-critical-bug

# 2. Corrigir e commitar
git commit -m "fix: critical bug

AB#9999"

# 3. Merge direto na main
# PR: hotfix/BUG-9999 → main

# 4. IMPORTANTE: Sync de volta para develop
git checkout develop
git merge main
git push origin develop
```

---

## 🔄 Fluxo de Trabalho

### Cenário 1: Criar Nova Feature/Teste

#### Passo 1: Atualizar a branch develop

```bash
git checkout develop
git pull origin develop
```

> 💡 **IMPORTANTE:** Sempre crie features a partir de `develop`, NUNCA de `main`

#### Passo 2: Criar nova branch

```bash
# Criar e mudar para a nova branch (incluindo ID da US do Azure DevOps)
git checkout -b feature/US-1234-test-volume-transfer

# Verificar se está na branch correta
git branch
```

#### Passo 3: Desenvolver e commitar

```bash
# Verificar alterações
git status

# Adicionar arquivos específicos (RECOMENDADO)
git add tests/e2e/web/volume-transfer-web/createTicket.spec.ts
git add tests/pages/volume-transfer-pages/VolumeTransferPage.ts

# OU adicionar todos os arquivos (use com cuidado)
git add .

# Commitar com mensagem padronizada
git commit -m "test: add volume transfer creation test"

# Continuar desenvolvendo...
git add tests/support/services/volume-transfer.helper.ts
git commit -m "feat: add volume transfer helper methods"
```

#### Passo 4: Enviar para o repositório remoto

```bash
# Primeira vez (criar branch remota)
git push -u origin feature/US-1234-test-volume-transfer

# Próximos pushes
git push
```

#### Passo 5: Criar Pull Request para DEVELOP

1. Acessar GitHub
2. Clicar em "New Pull Request" ou "Create Pull Request"
3. **IMPORTANTE:** Selecionar: `feature/US-1234-test-volume-transfer` → **`develop`**
4. Preencher:
   - **Título:** `[US-1234] Add volume transfer creation test`
   - **Descrição:**

     ```markdown
     ## 🔗 Azure DevOps

     **User Story:** [US-1234](https://dev.azure.com/sua-org/projeto/_workitems/edit/1234)

     ## 📝 Descrição

     Adiciona testes automatizados para criação de transferência de volume

     ## ✅ Testes incluídos

     - ✅ Criação de transferência com dados válidos
     - ✅ Validação de campos obrigatórios
     - ✅ Upload de documentos

     ## ✔️ Checklist

     - [x] Testes executando sem erros localmente
     - [x] Page Objects criados
     - [x] Helpers implementados
     - [x] Seguindo padrões do projeto
     - [x] Linter sem erros

     ## 📎 Vinculação Azure DevOps

     AB#1234
     ```

5. Solicitar review do outro QA
6. Aguardar aprovação e realizar merge em **`develop`**

> 💡 **Integração Azure DevOps:** Use `AB#1234` na descrição do PR ou commit para vincular automaticamente com a User Story no Azure DevOps.

#### Passo 6: Após o merge, deletar a branch

```bash
# Voltar para develop
git checkout develop

# Atualizar develop
git pull origin develop

# Deletar branch local
git branch -d feature/US-1234-test-volume-transfer

# Deletar branch remota (se não foi deletada automaticamente)
git push origin --delete feature/US-1234-test-volume-transfer
```

---

### Cenário 2: Merge develop → main (Release)

> 🎯 **Quando fazer:** Após acumular várias features validadas no `develop` ou antes de deploy para produção

#### Passo 1: Validar que develop está estável

```bash
# Garantir que todos os testes passam em develop
git checkout develop
git pull origin develop
npm test
npm run lint
```

#### Passo 2: Criar Pull Request develop → main

1. Acessar GitHub
2. Criar PR: `develop` → `main`
3. **Título:** `[RELEASE] Merge develop to main - [Data]`
4. **Descrição:**

```markdown
## 🚀 Release Notes

**Data:** [Data atual]

## ✅ Features Incluídas

- US-1234: Add volume transfer creation test
- US-5678: Add crop monitoring API tests
- US-9012: Refactor authentication helper

## 🧪 Validação

- [x] Todos os testes passando no develop
- [x] Linter sem erros
- [x] Code review realizado
- [x] Integração validada

## 📎 Work Items

AB#1234 AB#5678 AB#9012
```

#### Passo 3: Review e Merge

- Solicitar review do time
- Após aprovação, merge em `main`
- **IMPORTANTE:** Use merge commit (não squash) para manter histórico

```bash
# Localmente (se preferir)
git checkout main
git pull origin main
git merge develop --no-ff -m "chore: merge develop to main - release [data]"
git push origin main
```

#### Passo 4: Tag de versão (opcional)

```bash
git tag -a v1.2.0 -m "Release version 1.2.0"
git push origin v1.2.0
```

---

### Cenário 3: Trabalhando em Paralelo (2 QAs)

**QA 1** trabalhando em: `feature/US-2345-test-crop-monitoring`  
**QA 2** trabalhando em: `feature/US-6789-test-seed-module`

#### Cada QA segue seu fluxo independente:

```bash
# QA 1 (trabalhando na US-2345) - a partir de develop
git checkout develop
git pull origin develop
git checkout -b feature/US-2345-test-crop-monitoring
# ... desenvolve e commita
git push -u origin feature/US-2345-test-crop-monitoring

# QA 2 (trabalhando na US-6789, ao mesmo tempo) - a partir de develop
git checkout develop
git pull origin develop
git checkout -b feature/US-6789-test-seed-module
# ... desenvolve e commita
git push -u origin feature/US-6789-test-seed-module
```

#### Quando QA 1 faz merge em develop primeiro:

```bash
# QA 2 precisa atualizar sua branch com as mudanças do develop
git checkout feature/US-6789-test-seed-module
git fetch origin
git merge origin/develop

# Se houver conflitos, resolver e commitar
git add .
git commit -m "chore: merge develop into feature branch"
git push
```

> 💡 **Dica:** Mantenha sua branch sincronizada com `develop` frequentemente para evitar conflitos grandes

---

### Cenário 4: Hotfix Crítico (Emergência)

> ⚠️ **ATENÇÃO:** Use APENAS para bugs críticos na `main` que bloqueiam produção

#### Quando usar Hotfix:

- ✅ Bug crítico encontrado na `main` durante regressão pré-produção
- ✅ Teste quebrado bloqueando deploy
- ❌ **NÃO use para bugs normais** (use feature/fix normal via develop)

#### Fluxo do Hotfix:

```bash
# 1. Criar branch a partir da MAIN (não develop!)
git checkout main
git pull origin main
git checkout -b hotfix/BUG-9999-critical-regression-blocker

# 2. Fazer a correção RÁPIDA
git add tests/e2e/web/login.spec.ts
git commit -m "fix: critical regression blocker in login test

AB#9999"

# 3. Push e criar PR para MAIN (urgente)
git push -u origin hotfix/BUG-9999-critical-regression-blocker
# PR: hotfix/BUG-9999 → main

# 4. CRUCIAL: Após merge em main, sync de volta para develop
git checkout develop
git pull origin develop
git merge main
git push origin develop
```

**Checklist Hotfix:**

- [ ] Bug realmente é crítico e bloqueia produção?
- [ ] Fix testado localmente
- [ ] PR criado para `main`
- [ ] Após merge, sincronizado de volta para `develop`

> 💡 **Dica:** Sempre sincronize `main → develop` após hotfix para evitar perder a correção!

---

## 📝 Padrão de Mensagens de Commit

### Formato Conventional Commits

```
<tipo>(<escopo>): <descrição curta>

[corpo opcional]

[rodapé opcional]
```

### Tipos Principais

#### `test:` - Novos testes ou alterações em testes existentes

```bash
git commit -m "test: add login validation test cases"
git commit -m "test: add API authentication tests"
git commit -m "test: update crop monitoring assertions"
```

#### `feat:` - Nova funcionalidade (helpers, pages, fixtures)

```bash
git commit -m "feat: add crop monitoring helper methods"
git commit -m "feat: create seed page object"
git commit -m "feat: implement authentication fixture"
```

#### `fix:` - Correção de bugs

```bash
git commit -m "fix: correct selector for submit button"
git commit -m "fix: resolve flaky test in login spec"
git commit -m "fix: handle timeout error in upload"
```

#### `refactor:` - Refatoração de código

```bash
git commit -m "refactor: improve crop monitoring helper structure"
git commit -m "refactor: simplify page object methods"
git commit -m "refactor: extract common test utilities"
```

#### `chore:` - Tarefas de manutenção

```bash
git commit -m "chore: update playwright to version 1.40"
git commit -m "chore: add prettier configuration"
git commit -m "chore: update test documentation"
```

#### `docs:` - Documentação

```bash
git commit -m "docs: update README with setup instructions"
git commit -m "docs: add migration guide for new auth"
git commit -m "docs: document crop monitoring helper usage"
```

#### `style:` - Formatação (não afeta lógica)

```bash
git commit -m "style: format test files with prettier"
git commit -m "style: fix linting errors in helpers"
```

#### `ci:` - Configuração de CI/CD

```bash
git commit -m "ci: add GitHub Actions workflow"
git commit -m "ci: update pipeline to run on PR"
```

### Exemplos com Escopo

```bash
git commit -m "test(crop-monitoring): add ticket creation tests"
git commit -m "feat(auth): implement new authentication helper"
git commit -m "fix(silo): correct upload file path"
git commit -m "refactor(pages): restructure login page object"
```

### Exemplos com Corpo e Rodapé (Integração Azure DevOps)

```bash
# Vinculando com User Story
git commit -m "test(crop-monitoring): add ticket creation tests

Implementa testes E2E para criação de tickets no módulo
de monitoramento de safra conforme especificação da US.

AB#1234"

# Vinculando com Bug
git commit -m "fix(login): resolve timeout in authentication

The login test was failing intermittently due to network delays.
Increased timeout from 5s to 10s and added retry logic.

AB#9999"

# Vinculando múltiplos itens
git commit -m "feat(auth): implement new authentication helper

Implementa helper de autenticação conforme US-1234 e corrige BUG-5555.

AB#1234 AB#5555"
```

> 💡 **Sintaxe Azure DevOps:**
>
> - `AB#<ID>` - Vincula commit ao work item (US, Bug, Task, etc.)
> - Use no corpo ou rodapé do commit
> - Pode vincular múltiplos IDs no mesmo commit

### ❌ Exemplos de Mensagens RUINS

```bash
git commit -m "fix"
git commit -m "update"
git commit -m "changes"
git commit -m "wip"
git commit -m "teste"
git commit -m "arrumei bug"
```

### ✅ Exemplos de Mensagens BOAS

```bash
git commit -m "test: add volume extension creation flow"
git commit -m "fix: update crop monitoring API endpoint"
git commit -m "feat: add upload helper for seed documents"
git commit -m "refactor: simplify authentication fixture logic"
```

---

## 🛠️ Comandos Git Essenciais

### Informações e Status

```bash
# Ver status dos arquivos
git status

# Ver histórico de commits
git log --oneline --graph --all

# Ver diferenças não commitadas
git diff

# Ver diferenças de um arquivo específico
git diff tests/e2e/web/login.spec.ts

# Ver branches locais
git branch

# Ver branches remotas
git branch -r

# Ver todas as branches
git branch -a
```

### Trabalhando com Branches

```bash
# Criar nova branch
git checkout -b feature/nova-feature

# Mudar de branch
git checkout main

# Atualizar branch atual com mudanças remotas
git pull

# Atualizar informações do repositório remoto
git fetch origin

# Deletar branch local
git branch -d nome-da-branch

# Deletar branch local (forçado)
git branch -D nome-da-branch

# Deletar branch remota
git push origin --delete nome-da-branch
```

### Commits e Alterações

```bash
# Adicionar arquivos específicos
git add arquivo1.ts arquivo2.ts

# Adicionar todos os arquivos modificados
git add .

# Adicionar interativamente (escolher o que incluir)
git add -p

# Commitar
git commit -m "mensagem"

# Adicionar e commitar em um comando (apenas arquivos já rastreados)
git add . && git commit -m "mensagem"

# Alterar último commit (NÃO USE se já fez push!)
git commit --amend -m "nova mensagem"

# Adicionar arquivos ao último commit (NÃO USE se já fez push!)
git add arquivo.ts
git commit --amend --no-edit
```

### Desfazendo Alterações

```bash
# Descartar alterações de um arquivo (não commitado)
git checkout -- arquivo.ts

# Descartar todas as alterações não commitadas
git checkout .

# Remover arquivo do stage (desfazer git add)
git reset arquivo.ts

# Remover todos os arquivos do stage
git reset

# Voltar ao commit anterior (mantém alterações)
git reset --soft HEAD~1

# Voltar ao commit anterior (descarta alterações)
git reset --hard HEAD~1

# Criar novo commit que desfaz um commit anterior
git revert <hash-do-commit>
```

### Sincronização

```bash
# Baixar e integrar mudanças da branch remota
git pull origin main

# Apenas baixar mudanças (sem integrar)
git fetch origin

# Enviar commits para o repositório remoto
git push

# Enviar e criar branch remota
git push -u origin nome-da-branch

# Forçar push (CUIDADO! Use apenas em branches pessoais)
git push --force
```

### Stash (Guardar Alterações Temporariamente)

```bash
# Guardar alterações não commitadas
git stash

# Guardar com mensagem
git stash save "mensagem descritiva"

# Ver lista de stashes
git stash list

# Aplicar último stash (mantém na lista)
git stash apply

# Aplicar e remover último stash
git stash pop

# Aplicar stash específico
git stash apply stash@{0}

# Deletar último stash
git stash drop

# Deletar todos os stashes
git stash clear
```

---

## 🌟 Boas Práticas

### 1. Commits Pequenos e Frequentes

✅ **BOM:**

```bash
git commit -m "feat: add login page object"
git commit -m "test: add successful login test"
git commit -m "test: add invalid credentials test"
```

❌ **RUIM:**

```bash
# Um único commit com tudo
git commit -m "add all login tests and helpers"
```

### 2. Pull Request com Descrição Clara

```markdown
## 🎯 Objetivo

Adicionar testes automatizados para o módulo de Crop Monitoring

## 📋 O que foi feito

- ✅ Criados testes E2E para criação de ticket
- ✅ Implementado helper com métodos reutilizáveis
- ✅ Criado page object para telas de monitoramento
- ✅ Adicionados testes de API

## 🧪 Testes

- [x] Todos os testes passando localmente
- [x] Não há testes flaky
- [x] Code review realizado

## 📸 Screenshots (se aplicável)

...

## 🔗 Issue relacionada

Closes #456
```

### 3. Sincronização Diária

```bash
# Todo início do dia
git checkout main
git pull origin main

# Antes de começar nova feature
git checkout -b feature/nova-feature

# Várias vezes ao dia (na sua branch)
git pull origin main  # Manter branch atualizada
```

### 4. Code Review

- ✅ Todo PR deve ser revisado pelo outro QA
- ✅ Executar os testes localmente antes de aprovar
- ✅ Verificar padrões de código
- ✅ Sugerir melhorias construtivamente

### 5. Nomenclatura Consistente

```bash
# ✅ BOM
feature/US-1234-test-crop-monitoring-creation
fix/BUG-5678-login-selector-update
refactor/authentication-helper
chore/update-dependencies

# ❌ RUIM
feature/tests
feature/1234  # sem descrição
fix/bug
minha-branch
teste123
```

> 💡 **Padrão:** `<tipo>/<ID>-<descrição-clara-e-curta>`

---

## 🔧 Resolução de Conflitos

### Quando Acontecem Conflitos?

Quando dois QAs modificam o mesmo arquivo na mesma região.

### Como Resolver:

#### 1. Identificar o conflito

```bash
git pull origin main
# ou
git merge origin/main

# Output:
# CONFLICT (content): Merge conflict in tests/support/services/crop-monitoring.helper.ts
```

#### 2. Abrir arquivo com conflito

O arquivo terá marcações assim:

```typescript
export class CropMonitoringHelper {
<<<<<<< HEAD
  // Sua versão
  async createTicket(data: TicketData) {
    // seu código
  }
=======
  // Versão da main
  async createNewTicket(ticketData: TicketData) {
    // código da main
  }
>>>>>>> origin/main
}
```

#### 3. Resolver manualmente

Edite o arquivo removendo as marcações e mantendo o código correto:

```typescript
export class CropMonitoringHelper {
  // Versão final (combinada ou escolhida)
  async createTicket(data: TicketData) {
    // código correto
  }
}
```

#### 4. Marcar como resolvido

```bash
git add tests/support/services/crop-monitoring.helper.ts
git commit -m "chore: resolve merge conflict in crop monitoring helper"
git push
```

### Dica: Evitar Conflitos

- ✅ Comunicação entre QAs sobre quem está trabalhando em quê
- ✅ Dividir responsabilidades por módulos
- ✅ Fazer merges frequentes da main
- ✅ PRs pequenos que são mergeados rapidamente

---

## 🎓 Workflow Resumido para o Dia a Dia

### Começar Novo Trabalho (Feature Normal)

```bash
git checkout develop
git pull origin develop
# Substituir US-XXXX pelo ID real da User Story
git checkout -b feature/US-XXXX-minha-feature
```

### Durante o Desenvolvimento

```bash
# Fazer alterações...
git status
git add .
git commit -m "tipo: descrição

AB#XXXX"
git push
```

### Manter Branch Atualizada

```bash
# Sincronizar com develop frequentemente
git fetch origin
git merge origin/develop
# Resolver conflitos se houver
```

### Finalizar Feature

```bash
git push
# Criar PR: feature → DEVELOP (incluir AB#XXXX na descrição)
# Aguardar review
# Merge em develop
git checkout develop
git pull origin develop
git branch -d feature/US-XXXX-minha-feature
```

### Release para Main (Periódico)

```bash
# Quando acumular várias features ou antes de deploy
git checkout develop
npm test && npm run lint  # Validar
# Criar PR: develop → main
# Após review e merge:
git checkout main
git pull origin main
git tag -a v1.2.0 -m "Release 1.2.0"  # Opcional
git push origin v1.2.0
```

### Hotfix Emergencial

```bash
# APENAS para bugs críticos na main
git checkout main
git pull origin main
git checkout -b hotfix/BUG-XXXX-critical

# Corrigir e commitar
git commit -m "fix: critical bug

AB#XXXX"

# PR: hotfix → main
# Após merge, sync de volta:
git checkout develop
git merge main
git push origin develop
```

---

## 📞 Comunicação no Time

### Slack/Teams - Canal #qa-automation

```
🔄 [GIT] Comecei a trabalhar em feature/US-1234-test-volume-transfer
✅ [GIT] PR criado: feature/US-2345-test-crop-monitoring → main (preciso de review!)
🎉 [GIT] Merged: feature/US-3456-api-authentication
⚠️  [GIT] Trabalhando no arquivo crop-monitoring.helper.ts - evitem conflitos
🐛 [GIT] Criada branch de fix: fix/BUG-7890-timeout-issue
```

---

## 🔗 Integração Azure DevOps + GitHub

### Vinculação Automática de Work Items

O Azure DevOps se integra automaticamente com o GitHub quando você usa as palavras-chave corretas:

#### 1. **Em Commits**

```bash
# Vincular a um work item
git commit -m "test: add login tests

AB#1234"

# Vincular e fechar automaticamente (ao mergear)
git commit -m "fix: correct authentication bug

Fixes AB#9999"

# Vincular múltiplos work items
git commit -m "feat: implement new feature

AB#1234 AB#5678"
```

#### 2. **Em Pull Requests**

No corpo da descrição do PR no GitHub, use:

```markdown
## Azure DevOps

Closes AB#1234
Related AB#5678
```

**Palavras-chave disponíveis:**

- `AB#<ID>` - Vincula ao work item
- `Fixes AB#<ID>` - Vincula e fecha ao mergear
- `Closes AB#<ID>` - Vincula e fecha ao mergear
- `Resolves AB#<ID>` - Vincula e fecha ao mergear

### Benefícios da Integração

✅ Rastreabilidade completa entre código e requisitos  
✅ Atualização automática do status do work item  
✅ Histórico de commits visível no Azure DevOps  
✅ Links bidirecionais entre GitHub e Azure DevOps  
✅ Facilita auditorias e reviews

### Exemplo Completo

**Azure DevOps:**

- User Story: US-1234 - "Implementar testes de login"

**Fluxo:**

```bash
# 1. Criar branch
git checkout -b feature/US-1234-implement-login-tests

# 2. Desenvolver e commitar
git commit -m "test: add login validation tests

Implementa cenários de teste conforme US-1234

AB#1234"

# 3. Push
git push -u origin feature/US-1234-implement-login-tests

# 4. Criar PR no GitHub com descrição:
```

```markdown
## 🔗 Azure DevOps

**User Story:** [US-1234](https://dev.azure.com/sua-org/projeto/_workitems/edit/1234)

## Descrição

Implementa testes automatizados para validação de login

## Work Item

Closes AB#1234
```

**Resultado:** Quando o PR for mergeado, a US-1234 será automaticamente atualizada no Azure DevOps! 🎉

---

## 🛡️ Proteção de Branches no GitHub

### Configuração Recomendada

Para evitar commits acidentais e garantir qualidade, configure branch protection rules no GitHub:

#### Branch `main`

**Settings → Branches → Add rule → Branch name pattern: `main`**

- ✅ **Require a pull request before merging**
  - Require approvals: `1`
  - Dismiss stale pull request approvals when new commits are pushed
- ✅ **Require status checks to pass before merging**
  - Require branches to be up to date before merging
  - Status checks: `CI / Test`, `CI / Lint`
- ✅ **Require conversation resolution before merging**
- ✅ **Do not allow bypassing the above settings**
- ❌ **Lock branch** (desabilitado para permitir merges)

#### Branch `develop`

**Settings → Branches → Add rule → Branch name pattern: `develop`**

- ✅ **Require a pull request before merging**
  - Require approvals: `1`
- ✅ **Require status checks to pass before merging**
  - Status checks: `CI / Test`, `CI / Lint`
- ✅ **Require conversation resolution before merging**
- ❌ **Do not allow bypassing** (ou permitir para admins em emergências)

### Benefícios da Proteção

✅ **Impossível commitar direto** em `main` ou `develop`  
✅ **Code review obrigatório** antes de qualquer merge  
✅ **CI deve passar** antes de mergear  
✅ **Previne acidentes** e mantém qualidade  
✅ **Rastreabilidade** completa de mudanças

---

## 🚨 Regras de Ouro

1. **NUNCA** faça commit direto na `main` ou `develop`
2. **SEMPRE** crie features a partir de `develop` (não de `main`)
3. **SEMPRE** inclua o ID da User Story (US-XXXX) ou Bug (BUG-XXXX) no nome da branch
4. **SEMPRE** use mensagens de commit descritivas (Conventional Commits)
5. **SEMPRE** vincule commits e PRs ao Azure DevOps usando `AB#<ID>`
6. **SEMPRE** faça pull request para `develop` primeiro
7. **SEMPRE** mantenha sua branch atualizada com `develop`
8. **NUNCA** use `git push --force` em `main` ou `develop`
9. **SEMPRE** delete branches após o merge
10. **NUNCA** commite arquivos sensíveis (.env, credenciais)
11. **SEMPRE** sincronize `main → develop` após hotfix
12. **SEMPRE** valide testes antes de merge `develop → main`

---

## 📚 Recursos Adicionais

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow Original](https://nvie.com/posts/a-successful-git-branching-model/)
- [GitHub Flow](https://guides.github.com/introduction/flow/)
- [Documentação Oficial Git](https://git-scm.com/doc)
- [Azure DevOps + GitHub Integration](https://learn.microsoft.com/en-us/azure/devops/boards/github/)
- [Linking to Work Items - Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/boards/github/link-to-from-github)

---

## 📊 Resumo Visual do Fluxo

### Fluxo Normal (90% do tempo)

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  1️⃣  QA cria feature a partir de develop                         │
│      git checkout develop                                       │
│      git checkout -b feature/US-1234-meu-teste                  │
│                                                                  │
│  2️⃣  Desenvolve, commita e push                                  │
│      git commit -m "test: add new test                          │
│                                                                  │
│      AB#1234"                                                   │
│      git push                                                   │
│                                                                  │
│  3️⃣  Cria PR: feature → develop                                  │
│      Review do outro QA                                         │
│      CI passa (testes + lint)                                   │
│                                                                  │
│  4️⃣  Merge em develop                                            │
│      Branch deletada                                            │
│                                                                  │
│  ... Acumula várias features no develop ...                    │
│                                                                  │
│  5️⃣  Release: develop → main                                     │
│      npm test && npm run lint                                   │
│      PR: develop → main                                         │
│      Merge (main sempre estável!)                              │
│                                                                  │
│  6️⃣  Main pronta para regressão pré-produção ✅                  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Fluxo de Hotfix (Emergência)

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  🚨 Bug crítico encontrado na main                              │
│                                                                  │
│  1️⃣  Cria hotfix a partir de main                                │
│      git checkout main                                          │
│      git checkout -b hotfix/BUG-9999-critical                   │
│                                                                  │
│  2️⃣  Fix rápido e PR → main                                      │
│                                                                  │
│  3️⃣  CRUCIAL: Sync main → develop                                │
│      git checkout develop                                       │
│      git merge main                                             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Comparação: Antes vs Depois

#### ❌ ANTES (SEM develop)

```
feature → main → 💥 BOOM!
              ↓
         (quebrou main)
              ↓
      (bloqueia produção)
```

#### ✅ AGORA (COM develop)

```
feature → develop → validação → main (sempre estável) → produção ✅
```

---

**Criado para:** Time de QA - Automação de Testes  
**Estratégia:** Git Flow com `develop` como camada de proteção  
**Última atualização:** Outubro 2025  
**Versão:** 2.0
