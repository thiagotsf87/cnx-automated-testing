import { Page, expect, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  private readonly timeout = 15000;

  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  get linkEntrar(): Locator {
    return this.page
      .locator('//a[contains(@href, "login=true") and contains(text(), "Entrar")]')
      .first();
  }

  get textAcesseSuaConta(): Locator {
    return this.page.getByText('Acesse sua conta', { exact: true });
  }

  get inputCpfCnpj(): Locator {
    return this.page.getByRole('textbox', { name: 'CPF ou CNPJ' });
  }

  get inputSenha(): Locator {
    return this.page.getByRole('textbox', { name: 'Senha' });
  }

  get buttonEntrar(): Locator {
    return this.page.getByRole('button', { name: 'ENTRAR' });
  }

  get textAdministrador(): Locator {
    return this.page.locator('//p[text()="Administrador"]');
  }

  get textN1(): Locator {
    return this.page.locator('//p[text()="Analista N1"]');
  }

  get textN2(): Locator {
    return this.page.locator('//p[text()="Analista N2"]');
  }

  get textN3(): Locator {
    return this.page.locator('//p[text()="Supervisor N3"]');
  }

  get textAuditor(): Locator {
    return this.page.locator('//p[text()="Auditor"]');
  }

  get textAgricultor(): Locator {
    return this.page.locator('//p[text()="Agricultor"]');
  }

  get textRtvs(): Locator {
    return this.page.locator('//p[text()="RTVs"]');
  }

  get textRtvi(): Locator {
    return this.page.locator('//p[text()="RTVi"]');
  }

  get textB2b(): Locator {
    return this.page.getByRole('link', { name: 'Meus chamados' });
  }

  get textAvaliador(): Locator {
    return this.page.locator('//p[text()="Avaliador"]');
  }

  get textAvaliadorCashback(): Locator {
    return this.page.locator('//p[text()="Avaliador Cashback"]');
  }

  get textMultiplicador(): Locator {
    return this.page.locator('//p[text()="Multiplicador"]');
  }

  get textDistribuidor(): Locator {
    return this.page.getByRole('link', { name: 'Meus chamados' });
  }

  // Locator dinâmico para qualquer perfil de usuário
  perfilUsuario(nomePerfil: string): Locator {
    return this.page.locator(`//p[text()="${nomePerfil}"]`);
  }

  // Actions
  async navegarParaHome(): Promise<void> {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL não está definida no arquivo .env');
    }
    await this.page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  }

  async verificarTituloPagina(): Promise<void> {
    const title = await this.page.title();
    expect(title).toContain('v1.886.2 - Conexão Biotec');
  }

  async clicarEmEntrar(): Promise<void> {
    await this.linkEntrar.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async verificarTelaLogin(): Promise<void> {
    await expect(this.textAcesseSuaConta).toBeVisible({ timeout: this.timeout });
  }

  async preencherCpf(cpf: string): Promise<void> {
    await this.inputCpfCnpj.waitFor({ state: 'visible' });
    await this.inputCpfCnpj.click();
    await this.inputCpfCnpj.fill(cpf);
  }

  async preencherSenha(senha: string): Promise<void> {
    await this.inputSenha.waitFor({ state: 'visible' });
    await this.inputSenha.click();
    await this.inputSenha.fill(senha);
  }

  async clicarBotaoEntrar(): Promise<void> {
    await this.buttonEntrar.waitFor({ state: 'visible' });
    await expect(this.buttonEntrar).toBeEnabled({ timeout: 10000 });
    await this.buttonEntrar.click();
  }

  async fazerLogin(cpf: string, senha: string): Promise<void> {
    await this.preencherCpf(cpf);
    await this.preencherSenha(senha);
    await this.clicarBotaoEntrar();
  }

  async tirarScreenshot(nomeArquivo: string): Promise<void> {
    await this.page.screenshot({ path: nomeArquivo, fullPage: true });
  }

  // Validação genérica para qualquer perfil de usuário
  async verificarUsuarioLogado(perfil: string): Promise<void> {
    const perfilLocator = this.page.locator(`//p[text()="${perfil}"]`);
    await expect(perfilLocator).toBeVisible({ timeout: this.timeout });
    await expect(this.page).not.toHaveURL(/login/);
  }

  // Métodos específicos de validação (mantidos para compatibilidade)
  async verificarUsuarioAdminLogado(): Promise<void> {
    await this.verificarUsuarioLogado('Administrador');
  }

  async verificarUsuarioN1Logado(): Promise<void> {
    await this.verificarUsuarioLogado('Analista N1');
  }

  async verificarUsuarioN2Logado(): Promise<void> {
    await this.verificarUsuarioLogado('Analista N2');
  }

  async verificarUsuarioN3Logado(): Promise<void> {
    await this.verificarUsuarioLogado('Supervisor N3');
  }

  async verificarUsuarioAuditorLogado(): Promise<void> {
    await this.verificarUsuarioLogado('Auditor');
  }

  async verificarUsuarioAgricultorLogado(): Promise<void> {
    await this.verificarUsuarioLogado('Agricultor');
  }

  async verificarUsuarioRtvsLogado(): Promise<void> {
    await this.verificarUsuarioLogado('RTVs');
  }

  async verificarUsuarioRtviLogado(): Promise<void> {
    await this.verificarUsuarioLogado('RTVi');
  }

  async verificarUsuarioB2bLogado(): Promise<void> {
    await expect(this.textB2b).toBeVisible({ timeout: this.timeout });
    await expect(this.page).not.toHaveURL(/login/);
  }

  async verificarUsuarioAvaliadorLogado(): Promise<void> {
    await this.verificarUsuarioLogado('Avaliador');
  }

  async verificarUsuarioAvaliadorCashbackLogado(): Promise<void> {
    await this.verificarUsuarioLogado('Avaliador Cashback');
  }

  async verificarUsuarioMultiplicadorLogado(): Promise<void> {
    await this.verificarUsuarioLogado('Multiplicador');
  }

  async verificarUsuarioDistribuidorLogado(): Promise<void> {
    await expect(this.textDistribuidor).toBeVisible({ timeout: this.timeout });
    await expect(this.page).not.toHaveURL(/login/);
  }

  // Método completo de login (opcional - simplifica testes)
  async fazerLoginCompleto(cpf: string, senha: string, perfil: string): Promise<void> {
    await this.navegarParaHome();
    await this.verificarTituloPagina();
    await this.clicarEmEntrar();
    await this.verificarTelaLogin();
    await this.fazerLogin(cpf, senha);
    await this.verificarUsuarioLogado(perfil);
  }
}
