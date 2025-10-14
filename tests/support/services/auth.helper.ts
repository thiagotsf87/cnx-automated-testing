import { Page, request as playwrightRequest } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { LoginPage } from '../../pages/login-pages/LoginPages';

export class AuthHelper {
  private static tokenCache: Map<string, { token: string; expires: number }> = new Map();

  /**
   * Obtem token de autenticacao via API direta (RAPIDO - ~500ms)
   * Ideal para: preparacao de massa, fixtures, testes de API
   * @param document CPF/CNPJ do usuario
   * @param password Senha do usuario
   * @returns Token JWT
   */
  static async getAuthTokenViaAPI(document: string, password: string): Promise<string> {
    if (!document || document.trim() === '') {
      throw new Error('Document is required to obtain auth token');
    }
    if (!password || password.trim() === '') {
      throw new Error('Password is required to obtain auth token');
    }
    assertEnvVars(['API_LOGIN_URL'], 'AuthHelper.getAuthTokenViaAPI');

    const cacheKey = `api_${document}`;
    const cached = this.tokenCache.get(cacheKey);

    if (cached && cached.expires > Date.now()) {
      console.warn(
        '🚀 Usando token do cache API (válido por mais',
        Math.round((cached.expires - Date.now()) / 1000),
        'segundos)'
      );
      return cached.token;
    }

    const apiLoginUrl = process.env.API_LOGIN_URL as string;

    const context = await playwrightRequest.newContext();

    try {
      const response = await context.post(apiLoginUrl, {
        headers: {
          accept: '*/*',
          source: 'portal',
          fcm_token: 'automated-test-token',
          'Content-Type': 'application/json',
        },
        data: {
          document,
          password,
        },
      });

      if (!response.ok()) {
        const body = await response.text();
        throw new Error(
          `Falha ao obter token via API. Status: ${response.status()}, Body: ${body}`
        );
      }

      const responseData = await response.json();
      const token = responseData.token;

      if (!token) {
        throw new Error('Token não encontrado na resposta da API');
      }

      if (!this.isValidJWT(token)) {
        throw new Error('Token retornado não é um JWT válido');
      }

      const decoded = this.decodeJWT(token);
      const exp = typeof decoded?.exp === 'number' ? decoded.exp : null;
      const expiresAt = exp ? exp * 1000 : Date.now() + 3600000;

      this.tokenCache.set(cacheKey, {
        token,
        expires: expiresAt,
      });

      console.warn('✅ Token obtido via API com sucesso');

      return token;
    } finally {
      await context.dispose();
    }
  }

  /**
   * Obtem token de autenticacao via Browser/UI (LENTO - ~5-10s)
   * Ideal para: testes que validam o fluxo de login na interface
   * @param page Pagina do Playwright
   * @param cpf CPF do usuario
   * @param senha Senha do usuario
   * @returns Token JWT
   */
  static async getAuthTokenViaBrowser(page: Page, cpf: string, senha: string): Promise<string> {
    if (!cpf || cpf.trim() === '') {
      throw new Error('CPF is required to obtain auth token');
    }
    if (!senha || senha.trim() === '') {
      throw new Error('Senha is required to obtain auth token');
    }
    assertEnvVars(['BASE_URL'], 'AuthHelper.getAuthTokenViaBrowser');

    const cacheKey = `browser_${cpf}`;
    const cached = this.tokenCache.get(cacheKey);

    if (cached && cached.expires > Date.now()) {
      console.warn(
        '🖥️ Usando token do cache Browser (válido por mais',
        Math.round((cached.expires - Date.now()) / 1000),
        'segundos)'
      );
      return cached.token;
    }

    let capturedToken: string | null = null;

    await page.route('**/user/details', async route => {
      const response = await route.fetch();

      const authHeader = route.request().headers()['authorization'];
      if (authHeader && !capturedToken) {
        capturedToken = authHeader.replace(/^Bearer\s+/i, '').trim();
      }

      route.fulfill({ response });
    });

    const loginPage = new LoginPage(page);

    await loginPage.navegarParaHome();
    await loginPage.clicarEmEntrar();
    await loginPage.verificarTelaLogin();
    await loginPage.fazerLogin(cpf, senha);

    await page.waitForURL(/meus-chamados/, { timeout: 15000 });

    await page
      .waitForResponse(response => response.url().includes('/user/details'), { timeout: 10000 })
      .catch(() => {});

    if (!capturedToken) {
      await page.waitForLoadState('networkidle').catch(() => {});
      capturedToken = await this.tryGetFromLocalStorage(page);
    }

    if (!capturedToken) {
      throw new Error('Falha ao capturar token. A rota /user/details n??o foi interceptada.');
    }

    if (!this.isValidJWT(capturedToken)) {
      throw new Error('Token capturado n??o ?? um JWT v??lido');
    }

    const decoded = this.decodeJWT(capturedToken);
    const exp = typeof decoded?.exp === 'number' ? decoded.exp : null;
    const expiresAt = exp ? exp * 1000 : Date.now() + 3600000;

    this.tokenCache.set(cacheKey, {
      token: capturedToken,
      expires: expiresAt,
    });

    return capturedToken;
  }

  private static async tryGetFromLocalStorage(page: Page): Promise<string | null> {
    return await page.evaluate(() => {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.includes('CognitoIdentityServiceProvider')) {
          const value = localStorage.getItem(key);
          if (value && (key.includes('idToken') || key.includes('accessToken'))) {
            return value;
          }
        }
      }

      const possibleKeys = ['token', 'authToken', 'accessToken', 'idToken'];
      for (const key of possibleKeys) {
        const value = localStorage.getItem(key);
        if (value) {
          try {
            const parsed = JSON.parse(value);
            if (parsed.idToken) return parsed.idToken;
            if (parsed.accessToken) return parsed.accessToken;
            if (parsed.token) return parsed.token;
          } catch {
            if (value.split('.').length === 3) {
              return value;
            }
          }
        }
      }

      return null;
    });
  }

  static clearCache(): void {
    this.tokenCache.clear();
  }

  static isValidJWT(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    try {
      JSON.parse(atob(parts[0]));
      JSON.parse(atob(parts[1]));
      return true;
    } catch {
      return false;
    }
  }

  static decodeJWT(token: string): Record<string, unknown> | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch (error) {
      console.error('Erro ao decodificar JWT:', error);
      return null;
    }
  }

  static isTokenExpired(token: string): boolean {
    const decoded = this.decodeJWT(token);
    if (!decoded || !decoded.exp) return true;

    const exp = decoded.exp as number;
    const now = Math.floor(Date.now() / 1000);
    return exp < now;
  }

  static debugToken(token: string): void {
    console.warn('\n=== TOKEN DEBUG ===');
    console.warn('Token (primeiros 30 chars):', token.substring(0, 30) + '...');
    console.warn('Token (??ltimos 30 chars):', '...' + token.substring(token.length - 30));
    console.warn('Tamanho:', token.length, 'caracteres');
    console.warn('?? JWT v??lido?', this.isValidJWT(token));

    const decoded = this.decodeJWT(token);
    if (decoded) {
      console.warn('Payload:', JSON.stringify(decoded, null, 2));
      const exp = decoded.exp as number | undefined;
      console.warn('Expira em:', exp ? new Date(exp * 1000).toLocaleString() : 'N/A');
      console.warn('Est?? expirado?', this.isTokenExpired(token));
    }
    console.warn('=== FIM DEBUG ===\n');
  }
}
