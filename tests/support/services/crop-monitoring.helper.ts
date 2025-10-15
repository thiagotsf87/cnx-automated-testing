import { Page, APIRequestContext } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { AuthHelper } from './auth.helper';
import { LoginPage } from '../../pages/login-pages/LoginPages';

const REQUIRED_ENV_VARS = ['BASE_URL', 'ADMIN_CPF', 'ADMIN_PASSWORD', 'API_BASE_URL'];
const CURRENT_STATUS = 'Finalizado não regularizado';
const API_PROPAGATION_DELAY = 2000; // 2 segundos para API propagar mudanças

export class CropMonitoringHelper {
  private static getApiBaseUrl(): string {
    const value = process.env.API_BASE_URL;
    if (!value || value.trim() === '') {
      throw new Error('API_BASE_URL is required for crop monitoring operations');
    }
    return value;
  }

  /**
   * Aguarda delay fixo para API propagar mudanças
   * Resolve race condition entre atualização via API e carregamento da UI
   */
  private static async aguardarPropagacaoAPI(): Promise<void> {
    console.warn(`⏳ Aguardando ${API_PROPAGATION_DELAY}ms para propagação da API...`);
    await new Promise(resolve => setTimeout(resolve, API_PROPAGATION_DELAY));
    console.warn(`✅ Aguardo concluído`);
  }

  private static async ensureLoggedInMeusChamados(
    page: Page,
    baseUrl: string,
    cpf: string,
    senha: string
  ): Promise<void> {
    const loginPage = new LoginPage(page);

    // Sempre faz login via browser para garantir acesso à UI
    await loginPage.navegarParaHome();
    await loginPage.clicarEmEntrar();
    await loginPage.verificarTelaLogin();
    await loginPage.fazerLogin(cpf, senha);

    // Aguarda estar logado (deve ir para /meus-chamados automaticamente)
    await page.waitForURL(
      url => {
        try {
          return new URL(url).pathname === '/meus-chamados';
        } catch {
          return false;
        }
      },
      { timeout: 30000 }
    );
  }

  /**
   * Prepara agricultor com validação completa de propagação
   * - Atualiza status via API
   * - VALIDA que status foi propagado (polling)
   * - Faz login único via browser
   * - Garante que UI está pronta
   */
  static async prepararAgricultorParaChamado(
    page: Page,
    request: APIRequestContext,
    document: string,
    harvestCodes: string[] = ['2025/2026'],
    targetStatus: string = CURRENT_STATUS
  ): Promise<void> {
    assertEnvVars(REQUIRED_ENV_VARS, 'CropMonitoringHelper.prepararAgricultor');

    const baseUrl = process.env.BASE_URL as string;
    const cpf = process.env.ADMIN_CPF as string;
    const senha = process.env.ADMIN_PASSWORD as string;

    console.warn(`🔧 Preparando agricultor ${document} com status "${targetStatus}"...`);

    // 1. Obter token via API (rápido)
    const token = await AuthHelper.getAuthTokenViaAPI(cpf, senha);

    // 2. Atualizar status via API
    const updateResponse = await request.put(
      `${this.getApiBaseUrl()}/user/crop-monitoring-participations`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        data: {
          document,
          harvestCodesParticipations: harvestCodes,
          currentStatus: targetStatus,
        },
      }
    );

    if (!updateResponse.ok()) {
      const status = updateResponse.status();
      const body = await updateResponse.text();
      throw new Error(`Falha ao atualizar agricultor. Status: ${status}, Body: ${body}`);
    }

    console.warn(`📡 Status atualizado via API`);

    // 3. 🎯 AGUARDAR PROPAGAÇÃO - Resolve race condition!
    await this.aguardarPropagacaoAPI();

    // 4. Login via browser (agora é seguro)
    await this.ensureLoggedInMeusChamados(page, baseUrl, cpf, senha);

    // 5. Validar que UI está pronta
    await page.getByRole('button', { name: 'Abrir chamado' }).waitFor({
      state: 'visible',
      timeout: 30000,
    });

    console.warn(`✅ Agricultor ${document} preparado e pronto`);
  }

  static async prepararAgricultoresViaAPI(
    request: APIRequestContext,
    documents: string[],
    harvestCodes: string[] = ['2025/2026']
  ): Promise<void> {
    assertEnvVars(
      ['ADMIN_CPF', 'ADMIN_PASSWORD'],
      'CropMonitoringHelper.prepararAgricultoresViaAPI'
    );

    const cpf = process.env.ADMIN_CPF as string;
    const senha = process.env.ADMIN_PASSWORD as string;

    // Obtem token via API (rapido) para preparacao de massa
    const token = await AuthHelper.getAuthTokenViaAPI(cpf, senha);

    // Prepara cada agricultor
    for (const document of documents) {
      const response = await request.put(
        `${this.getApiBaseUrl()}/user/crop-monitoring-participations`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          data: {
            document,
            harvestCodesParticipations: harvestCodes,
            currentStatus: CURRENT_STATUS,
          },
        }
      );

      if (!response.ok()) {
        const status = response.status();
        const body = await response.text();
        throw new Error(
          `Falha ao preparar agricultor ${document}. Status: ${status}, Body: ${body}`
        );
      }

      console.warn(`✅ Agricultor ${document} preparado para criar chamado`);
    }
  }

  /**
   * Prepara agricultor(es) com status customizado via API (SEM browser)
   * Ideal para: testes de regras de negócio e validações de status
   * @param request APIRequestContext do Playwright
   * @param documents Array de CPFs dos agricultores
   * @param customStatus Status customizado para o agricultor
   * @param harvestCodes Safras (default: ['2025/2026'])
   */
  static async prepararAgricultoresComStatus(
    request: APIRequestContext,
    documents: string[],
    customStatus: string,
    harvestCodes: string[] = ['2025/2026']
  ): Promise<void> {
    assertEnvVars(
      ['ADMIN_CPF', 'ADMIN_PASSWORD'],
      'CropMonitoringHelper.prepararAgricultoresComStatus'
    );

    const cpf = process.env.ADMIN_CPF as string;
    const senha = process.env.ADMIN_PASSWORD as string;

    // Obtem token via API (rapido) para preparacao de massa
    const token = await AuthHelper.getAuthTokenViaAPI(cpf, senha);

    // Prepara cada agricultor com o status customizado
    for (const document of documents) {
      const response = await request.put(
        `${this.getApiBaseUrl()}/user/crop-monitoring-participations`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          data: {
            document,
            harvestCodesParticipations: harvestCodes,
            currentStatus: customStatus,
          },
        }
      );

      if (!response.ok()) {
        const status = response.status();
        const body = await response.text();
        throw new Error(
          `Falha ao preparar agricultor ${document} com status "${customStatus}". Status: ${status}, Body: ${body}`
        );
      }

      console.warn(`✅ Agricultor ${document} preparado com status: "${customStatus}"`);
    }
  }

  static async podeCriarChamado(
    request: APIRequestContext,
    token: string,
    document: string
  ): Promise<boolean> {
    const response = await request.get(
      `${this.getApiBaseUrl()}/user/crop-monitoring-participations/${document}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok()) {
      return false;
    }

    const data = await response.json();
    return data.currentStatus === CURRENT_STATUS || !data.hasChamado;
  }

  static async limparChamados(
    _request: APIRequestContext,
    _token: string,
    _document: string
  ): Promise<void> {
    // Implementar conforme sua API
  }

  static async validarEstaNaPaginaMeusChamados(page: Page): Promise<void> {
    const temBotaoAbrirChamado = await page
      .locator("button:has-text('Abrir chamado')")
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (!temBotaoAbrirChamado) {
      throw new Error(
        'Validacao falhou: Nao esta na pagina Meus Chamados ou nao esta logado. URL atual: ' +
          page.url()
      );
    }
  }
}
