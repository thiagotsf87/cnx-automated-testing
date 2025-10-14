import { test as base, APIRequestContext } from '@playwright/test';
import { AuthHelper } from '../services/auth.helper';
import { assertEnvVars } from '@/support/utils/env';

type AuthFixtures = {
  authenticatedRequest: {
    context: APIRequestContext;
    token: string;
    headers: Record<string, string>;
  };
};

assertEnvVars(['ADMIN_CPF', 'ADMIN_PASSWORD', 'API_BASE_URL', 'API_LOGIN_URL'], 'auth.fixture');

export const test = base.extend<AuthFixtures>({
  authenticatedRequest: async ({ request: _request }, use) => {
    // Obtem token via API (rapido, ~500ms) - nao precisa de browser
    const token = await AuthHelper.getAuthTokenViaAPI(
      process.env.ADMIN_CPF || '',
      process.env.ADMIN_PASSWORD || ''
    );
    const apiBaseUrl = process.env.API_BASE_URL as string;

    const { request } = await import('@playwright/test');
    const authenticatedContext = await request.newContext({
      baseURL: apiBaseUrl,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    await use({
      context: authenticatedContext,
      token,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    await authenticatedContext.dispose();
    AuthHelper.clearCache();
  },
});

export { expect } from '@playwright/test';
