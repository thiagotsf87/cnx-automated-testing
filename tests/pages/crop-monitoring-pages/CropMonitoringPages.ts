import { Page, Locator, expect } from '@playwright/test';

export class CropMonitoringPage {
  readonly page: Page;
  private readonly timeout = 15000;

  constructor(page: Page) {
    this.page = page;
  }

  // ============================================
  // LOCATORS
  // ============================================

  get buttonAbrirChamado(): Locator {
    return this.page.getByRole('button', { name: 'Abrir chamado' });
  }

  get menuItemMonitoramentoLavoura(): Locator {
    return this.page.getByRole('menuitem', { name: 'Monitoramento de lavoura' });
  }

  get buttonProcurar(): Locator {
    return this.page.getByRole('button', { name: 'procurar' });
  }

  get inputBuscarAgricultor(): Locator {
    return this.page.getByRole('textbox', { name: /Busque por nome ou n/i });
  }

  get buttonSelecionar(): Locator {
    return this.page.getByRole('button', { name: 'SELECIONAR' });
  }

  get buttonIrParaSelecao(): Locator {
    return this.page.getByRole('button', { name: /IR PARA SELE/i });
  }

  get selectUF(): Locator {
    return this.page.locator('#mui-component-select-uf');
  }

  get inputAreaPotencial(): Locator {
    return this.page.getByRole('textbox', { name: /potencial \(ha\)/i });
  }

  get inputAreaHistorica(): Locator {
    return this.page.getByRole('textbox', { name: /hist/i });
  }

  get buttonIrParaContato(): Locator {
    return this.page.getByRole('button', { name: 'IR PARA INCLUSÃO DE CONTATO' });
  }

  get comboTipoContato(): Locator {
    return this.page.getByRole('combobox', { name: 'Tipo de contato' });
  }

  get inputTelefone(): Locator {
    return this.page.getByRole('textbox', { name: 'Telefone' });
  }

  get inputEmail(): Locator {
    return this.page.getByRole('textbox', { name: 'E-mail' });
  }

  get buttonIrParaConferir(): Locator {
    return this.page.getByRole('button', { name: /IR PARA CONFERIR/i });
  }

  get buttonCriarChamado(): Locator {
    return this.page.getByRole('button', { name: 'Criar chamado de monitoramento' });
  }

  get buttonCopiar(): Locator {
    return this.page.getByLabel('Copiar', { exact: true });
  }

  // ============================================
  // ACTIONS - Fluxo Principal
  // ============================================

  async abrirNovoChamado(): Promise<void> {
    await this.buttonAbrirChamado.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async selecionarMonitoramentoDeLavoura(): Promise<void> {
    await this.menuItemMonitoramentoLavoura.click();
    await expect(this.page).not.toHaveURL(/meus-chamados$/);
  }

  async buscarESelecionarAgricultor(documento: string): Promise<void> {
    await this.buttonProcurar.click();
    await this.inputBuscarAgricultor.click();
    await this.inputBuscarAgricultor.fill(documento);
    await this.buttonSelecionar.click();
  }

  async irParaSelecaoDeDados(): Promise<void> {
    await this.buttonIrParaSelecao.click();
  }

  async preencherDadosLavoura(dados: {
    uf: string;
    motivo: string;
    areaPotencial: string;
    areaHistorica: string;
  }): Promise<void> {
    await this.selectUF.click();
    await this.page.getByRole('option', { name: dados.uf }).click();

    await this.page.getByLabel('', { exact: true }).click();
    await this.page.getByRole('option', { name: dados.motivo, exact: false }).click();

    await this.inputAreaPotencial.click();
    await this.inputAreaPotencial.fill(dados.areaPotencial);

    await this.inputAreaHistorica.click();
    await this.inputAreaHistorica.fill(dados.areaHistorica);
    await this.inputAreaPotencial.click();
  }

  async irParaInclusaoDeContato(): Promise<void> {
    await this.buttonIrParaContato.click();
  }

  async preencherDadosContato(contato: {
    tipo: string;
    telefone: string;
    email: string;
  }): Promise<void> {
    await this.comboTipoContato.click();
    await this.page.getByRole('option', { name: contato.tipo, exact: false }).click();

    await this.inputTelefone.click();
    await this.inputTelefone.fill(contato.telefone);

    await this.inputEmail.click();
    await this.inputEmail.fill(contato.email);
  }

  async irParaConferirInformacoes(): Promise<void> {
    await this.buttonIrParaConferir.click();
  }

  async confirmarCriacaoDoChamado(): Promise<void> {
    await this.buttonCriarChamado.click();
    await this.buttonCopiar.click();
  }

  async criarChamadoMonitoramento(dados: {
    documento: string;
    uf: string;
    motivo: string;
    areaPotencial: string;
    areaHistorica: string;
    tipoContato: string;
    telefone: string;
    email: string;
  }): Promise<void> {
    await this.abrirNovoChamado();
    await this.selecionarMonitoramentoDeLavoura();
    await this.buscarESelecionarAgricultor(dados.documento);
    await this.irParaSelecaoDeDados();

    await this.preencherDadosLavoura({
      uf: dados.uf,
      motivo: dados.motivo,
      areaPotencial: dados.areaPotencial,
      areaHistorica: dados.areaHistorica,
    });

    await this.irParaInclusaoDeContato();

    await this.preencherDadosContato({
      tipo: dados.tipoContato,
      telefone: dados.telefone,
      email: dados.email,
    });

    await this.irParaConferirInformacoes();
    await this.confirmarCriacaoDoChamado();
  }

  async validarTelaDeSelecaoDeAgricultor(): Promise<void> {
    await expect(this.buttonProcurar).toBeVisible({ timeout: this.timeout });
  }

  async validarSaiuDeChevMeusChamados(): Promise<void> {
    await expect(this.page).not.toHaveURL(/meus-chamados$/);
  }

  async validarChamadoCriado(): Promise<void> {
    // Adapte conforme sua aplica????o mostra sucesso
  }
}
