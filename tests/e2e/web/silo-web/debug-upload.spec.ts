import { test } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { LoginPage } from '../../../pages/login-pages/LoginPages';

assertEnvVars(['ADMIN_CPF', 'ADMIN_PASSWORD', 'BASE_URL'], 'debug-upload');

test('DEBUG: Testar upload de documento em Armazenamento de Grãos', async ({ page }) => {
  const loginPage = new LoginPage(page);

  // Login
  await loginPage.navegarParaHome();
  await loginPage.clicarEmEntrar();
  await loginPage.verificarTelaLogin();
  await loginPage.fazerLogin(process.env.ADMIN_CPF as string, process.env.ADMIN_PASSWORD as string);
  await loginPage.verificarUsuarioAdminLogado();
  await page.waitForURL(/meus-chamados/, { timeout: 15000 });

  // Abrir chamado de Armazenamento de Grãos
  await page.getByText('Abrir chamado').click();
  await page.getByRole('menuitem', { name: 'Armazenamento de grãos' }).click();

  // PASSO 1: Buscar agricultor
  await page.getByRole('button', { name: 'procurar' }).click();
  await page
    .getByRole('textbox', { name: 'Busque por nome ou número do' })
    .fill(process.env.AGRICULTOR_TESTE_20 as string);
  await page.getByRole('button', { name: 'SELECIONAR' }).click();

  const btnAdicionarAgricultor = page.getByRole('button', { name: 'IR PARA ADIÇÃO DE AGRICULTOR' });
  await btnAdicionarAgricultor.waitFor({ state: 'visible', timeout: 10000 });
  await btnAdicionarAgricultor.click();

  const btnTecnologias = page.getByRole('button', { name: 'IR PARA TECNOLOGIAS' });
  await btnTecnologias.waitFor({ state: 'visible', timeout: 15000 });
  await btnTecnologias.click();

  // PASSO 2: Preencher localização
  await page.getByRole('combobox', { name: 'UF*' }).click();
  await page.getByRole('option', { name: 'ACRE' }).click();
  await page.getByRole('combobox', { name: 'Município*' }).click();
  await page.getByRole('option', { name: 'ACRELANDIA' }).click();

  // PASSO 3: Preencher tecnologias
  await page
    .getByRole('row', { name: 'Enlist E3 (E) Área plantada (' })
    .getByLabel('Área plantada (ha)')
    .fill('700,000');
  await page
    .getByRole('row', { name: 'Enlist E3 (E) Área plantada (' })
    .getByLabel('Produtividade (sc/ha)')
    .fill('6,700');

  // PASSO 4: Ir para documentos
  await page.getByRole('button', { name: 'Ir para envio de documentos' }).click();

  // PAUSA AQUI PARA ANÁLISE MANUAL
  console.log('🔍 PAUSADO NA TELA DE UPLOAD DE DOCUMENTOS');
  console.log('Inspecione a página manualmente para encontrar os elementos corretos');

  // Espera 5 minutos para você analisar
  await page.waitForTimeout(300000);
});

