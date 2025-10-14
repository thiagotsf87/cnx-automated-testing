import { test, expect } from '@playwright/test';
import { test as authTest } from '@/support/fixtures/auth.fixture';

test.describe('Login - Multiple Profiles Example', () => {
  test('should login with different profiles', async ({ page }) => {
    // Exemplo de teste com múltiplos perfis
    console.log('Este é um exemplo de teste para demonstração do Git Flow');
  });
});

authTest.describe('Authenticated Tests Examples', () => {
  authTest('should access as Admin', async ({ authenticatedPageAsAdmin }) => {
    await authenticatedPageAsAdmin.goto('/dashboard');
    await expect(authenticatedPageAsAdmin.locator('h1')).toContainText('Dashboard');
  });

  authTest('should access as N1', async ({ authenticatedPageAsN1 }) => {
    await authenticatedPageAsN1.goto('/dashboard');
    await expect(authenticatedPageAsN1.locator('h1')).toContainText('Dashboard');
  });
});

