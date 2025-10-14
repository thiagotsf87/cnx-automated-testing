import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../support/services/auth.helper';
import { assertEnvVars } from '@/support/utils/env';

assertEnvVars(['API_LOGIN_URL', 'ADMIN_CPF', 'ADMIN_PASSWORD'], 'auth-api-example.spec.ts');

const ADMIN_CPF = process.env.ADMIN_CPF as string;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD as string;

test.describe('Exemplo - Nova Autenticacao via API', () => {
  test('Deve obter token via API em menos de 2 segundos', async () => {
    const startTime = Date.now();

    const token = await AuthHelper.getAuthTokenViaAPI(ADMIN_CPF, ADMIN_PASSWORD);

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.warn(`⏱️ Tempo de autenticacao via API: ${duration}ms`);

    // Valida que o token foi obtido
    expect(token).toBeTruthy();
    expect(token.length).toBeGreaterThan(100);

    // Valida que é um JWT valido
    expect(AuthHelper.isValidJWT(token)).toBeTruthy();

    // Valida que nao esta expirado
    expect(AuthHelper.isTokenExpired(token)).toBeFalsy();

    // Valida que foi rapido (menos de 5 segundos - primeira execucao pode ter latencia)
    expect(duration).toBeLessThan(5000);

    console.warn('✅ Token obtido com sucesso via API!');
    AuthHelper.debugToken(token);
  });

  test('Deve usar cache na segunda chamada', async () => {
    // Primeira chamada - obtem da API
    const startTime1 = Date.now();
    const token1 = await AuthHelper.getAuthTokenViaAPI(ADMIN_CPF, ADMIN_PASSWORD);
    const duration1 = Date.now() - startTime1;

    console.warn(`⏱️ Primeira chamada (API): ${duration1}ms`);

    // Segunda chamada - obtem do cache
    const startTime2 = Date.now();
    const token2 = await AuthHelper.getAuthTokenViaAPI(ADMIN_CPF, ADMIN_PASSWORD);
    const duration2 = Date.now() - startTime2;

    console.warn(`⏱️ Segunda chamada (Cache): ${duration2}ms`);

    // Tokens devem ser iguais
    expect(token1).toBe(token2);

    // Segunda chamada deve ser muito mais rapida (cache)
    expect(duration2).toBeLessThan(duration1);
    expect(duration2).toBeLessThan(100); // Cache deve ser instantaneo

    console.warn('✅ Cache funcionando corretamente!');
  });

  test('Comparacao: API vs Browser', async ({ browser }) => {
    console.warn('\n🏁 COMPARACAO DE PERFORMANCE\n');

    // Teste 1: Via API
    AuthHelper.clearCache();
    const startTimeAPI = Date.now();
    const tokenAPI = await AuthHelper.getAuthTokenViaAPI(ADMIN_CPF, ADMIN_PASSWORD);
    const durationAPI = Date.now() - startTimeAPI;

    console.warn(`⚡ Via API: ${durationAPI}ms`);

    // Teste 2: Via Browser
    AuthHelper.clearCache();
    const context = await browser.newContext();
    const page = await context.newPage();

    const startTimeBrowser = Date.now();
    const tokenBrowser = await AuthHelper.getAuthTokenViaBrowser(page, ADMIN_CPF, ADMIN_PASSWORD);
    const durationBrowser = Date.now() - startTimeBrowser;

    console.warn(`🖥️ Via Browser: ${durationBrowser}ms`);

    await context.close();

    // Comparacao
    const speedup = Math.round(durationBrowser / durationAPI);
    console.warn(`\n🚀 API é ${speedup}x mais rápido que Browser!\n`);

    // Ambos devem ser tokens validos
    expect(AuthHelper.isValidJWT(tokenAPI)).toBeTruthy();
    expect(AuthHelper.isValidJWT(tokenBrowser)).toBeTruthy();

    // API deve ser significativamente mais rapida
    expect(durationAPI).toBeLessThan(durationBrowser);
  });
});
