import { test, expect } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { LoginPage } from '../../pages/login-pages/LoginPages';

type LoginScenario = {
  title: string;
  cpfEnv: string;
  passwordEnv: string;
  screenshot: string;
  verify: (loginPage: LoginPage) => Promise<void>;
};

const requiredLoginEnvs = [
  'BASE_URL',
  'ADMIN_CPF',
  'ADMIN_PASSWORD',
  'N1_CPF',
  'N1_PASSWORD',
  'N2_CPF',
  'N2_PASSWORD',
  'N3_CPF',
  'N3_PASSWORD',
  'AUDITOR_CPF',
  'AUDITOR_PASSWORD',
  'AGRICULTOR_CPF',
  'AGRICULTOR_PASSWORD',
  'RTVS_CPF',
  'RTVS_PASSWORD',
  'RTVI_CPF',
  'RTVI_PASSWORD',
  'B2B_CPF',
  'B2B_PASSWORD',
  'AVALIADOR_CPF',
  'AVALIADOR_PASSWORD',
  'AVALIADOR_CASHBACK_CPF',
  'AVALIADOR_CASHBACK_PASSWORD',
  'MULTIPLICADOR_CPF',
  'MULTIPLICADOR_PASSWORD',
  'DISTRIBUIDOR_CPF',
  'DISTRIBUIDOR_PASSWORD',
];

assertEnvVars(requiredLoginEnvs, 'login.spec.ts');

const loginScenarios: LoginScenario[] = [
  {
    title: 'Login: admin',
    cpfEnv: 'ADMIN_CPF',
    passwordEnv: 'ADMIN_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-admin.png',
    verify: loginPage => loginPage.verificarUsuarioAdminLogado(),
  },
  {
    title: 'Login: n1',
    cpfEnv: 'N1_CPF',
    passwordEnv: 'N1_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-n1.png',
    verify: loginPage => loginPage.verificarUsuarioN1Logado(),
  },
  {
    title: 'Login: n2',
    cpfEnv: 'N2_CPF',
    passwordEnv: 'N2_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-n2.png',
    verify: loginPage => loginPage.verificarUsuarioN2Logado(),
  },
  {
    title: 'Login: n3',
    cpfEnv: 'N3_CPF',
    passwordEnv: 'N3_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-n3.png',
    verify: loginPage => loginPage.verificarUsuarioN3Logado(),
  },
  {
    title: 'Login: auditor',
    cpfEnv: 'AUDITOR_CPF',
    passwordEnv: 'AUDITOR_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-auditor.png',
    verify: loginPage => loginPage.verificarUsuarioAuditorLogado(),
  },
  {
    title: 'Login: agricultor',
    cpfEnv: 'AGRICULTOR_CPF',
    passwordEnv: 'AGRICULTOR_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-agricultor.png',
    verify: loginPage => loginPage.verificarUsuarioAgricultorLogado(),
  },
  {
    title: 'Login: rtvs',
    cpfEnv: 'RTVS_CPF',
    passwordEnv: 'RTVS_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-rtvs.png',
    verify: loginPage => loginPage.verificarUsuarioRtvsLogado(),
  },
  {
    title: 'Login: rtvi',
    cpfEnv: 'RTVI_CPF',
    passwordEnv: 'RTVI_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-rtvi.png',
    verify: loginPage => loginPage.verificarUsuarioRtviLogado(),
  },
  {
    title: 'Login: b2b',
    cpfEnv: 'B2B_CPF',
    passwordEnv: 'B2B_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-b2b.png',
    verify: loginPage => loginPage.verificarUsuarioB2bLogado(),
  },
  {
    title: 'Login: avaliador',
    cpfEnv: 'AVALIADOR_CPF',
    passwordEnv: 'AVALIADOR_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-avaliador.png',
    verify: loginPage => loginPage.verificarUsuarioAvaliadorLogado(),
  },
  {
    title: 'Login: avaliador cashback',
    cpfEnv: 'AVALIADOR_CASHBACK_CPF',
    passwordEnv: 'AVALIADOR_CASHBACK_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-avaliador-cashback.png',
    verify: loginPage => loginPage.verificarUsuarioAvaliadorCashbackLogado(),
  },
  {
    title: 'Login: multiplicador',
    cpfEnv: 'MULTIPLICADOR_CPF',
    passwordEnv: 'MULTIPLICADOR_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-multiplicador.png',
    verify: loginPage => loginPage.verificarUsuarioMultiplicadorLogado(),
  },
  {
    title: 'Login: distribuidor',
    cpfEnv: 'DISTRIBUIDOR_CPF',
    passwordEnv: 'DISTRIBUIDOR_PASSWORD',
    screenshot: 'test-files/screenshots/screenshot-distribuidor.png',
    verify: loginPage => loginPage.verificarUsuarioDistribuidorLogado(),
  },
];

const getEnvCredential = (key: string): string => {
  const value = process.env[key];
  if (!value || value.trim() === '') {
    throw new Error(`Variavel de ambiente ausente: ${key}`);
  }
  return value;
};

test.describe('Testes de Login', () => {
  for (const scenario of loginScenarios) {
    test(scenario.title, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navegarParaHome();
      await loginPage.verificarTituloPagina();
      await loginPage.clicarEmEntrar();
      await loginPage.verificarTelaLogin();
      await loginPage.fazerLogin(
        getEnvCredential(scenario.cpfEnv),
        getEnvCredential(scenario.passwordEnv)
      );
      await scenario.verify(loginPage);
      await loginPage.tirarScreenshot(scenario.screenshot);

      await expect(page.getByRole('link', { name: 'Meus chamados' })).toBeVisible();
    });
  }
});
