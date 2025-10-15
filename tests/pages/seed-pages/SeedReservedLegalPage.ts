import { Page, expect, Locator } from '@playwright/test';

export class SeedReservedLegalPage {
  readonly page: Page;
  private readonly timeout = 15000;

  constructor(page: Page) {
    this.page = page;
  }

  // ========================================
  // LOCATORS
  // ========================================

  // Navegação e Menu
  get linkAbrirChamado(): Locator {
    return this.page.getByText('Abrir chamado');
  }

  get menuItemSementeReservadaLegal(): Locator {
    return this.page.getByRole('menuitem', { name: 'Semente reservada legal' });
  }

  // Etapa 1: Identificação do Agricultor
  get inputCpfCnpj(): Locator {
    return this.page.getByRole('textbox', { name: 'CPF ou CNPJ' });
  }

  get buttonVerificarDocumento(): Locator {
    return this.page.getByRole('button', { name: 'Verificar documento' });
  }

  get buttonAvancar(): Locator {
    return this.page.getByRole('button', { name: 'Avançar' });
  }

  // Etapa 2: Localização
  get comboboxUF(): Locator {
    return this.page.getByRole('combobox', { name: 'UF' });
  }

  get comboboxMunicipio(): Locator {
    return this.page.getByRole('combobox', { name: 'Município' });
  }

  get inputComentario(): Locator {
    return this.page.getByRole('textbox', { name: 'Comentário' });
  }

  // Etapa 3: Dados das Sementes
  get buttonAdicionarSemente(): Locator {
    return this.page.getByRole('button', { name: 'Adicionar Semente' });
  }

  get inputNumeroNotaFiscal(): Locator {
    return this.page.locator('input[name="seeds.0.invoiceNumber"]');
  }

  get comboboxMarca(): Locator {
    return this.page.getByRole('cell', { name: 'listar marcas' }).getByRole('combobox');
  }

  get comboboxVariedade(): Locator {
    return this.page.getByRole('cell', { name: 'listar variedades' }).getByRole('combobox');
  }

  get inputAreaSementeSalva(): Locator {
    return this.page.locator('input[name="seeds.0.savedSeedArea"]');
  }

  // Etapa 4: Documentos
  get buttonAdicionarDocumento(): Locator {
    return this.page.getByRole('button', { name: 'Adicionar documento' });
  }

  get inputFileUpload(): Locator {
    return this.page.locator('input[type="file"]');
  }

  // Etapa 5: Confirmação
  get headingChamadoAberto(): Locator {
    return this.page.getByRole('heading', { name: 'Chamado aberto com sucesso' });
  }

  get ticketNumberElement(): Locator {
    return this.page.locator('[data-test-id="ticket-number"]');
  }

  get linkIrParaMeusChamados(): Locator {
    return this.page.getByRole('link', { name: 'Ir para meus chamados' });
  }

  // Filtros e Busca
  get buttonFiltros(): Locator {
    return this.page.getByRole('button', { name: 'Filtros' });
  }

  get inputNumeroChamado(): Locator {
    return this.page.getByRole('textbox', { name: 'Nº do chamado' });
  }

  get buttonAplicarFiltros(): Locator {
    return this.page.getByRole('button', { name: 'Aplicar filtros' });
  }

  // Análise
  get buttonEditar(): Locator {
    return this.page.getByRole('button', { name: 'Editar' });
  }

  get buttonSalvar(): Locator {
    return this.page.getByRole('button', { name: 'Salvar' });
  }

  get comboboxSelecione(): Locator {
    return this.page.getByRole('combobox', { name: 'Selecione' });
  }

  get inputObservacoesN2(): Locator {
    return this.page.getByRole('textbox', { name: 'Observações do N2' });
  }

  get comboboxStatusFase(): Locator {
    return this.page.getByRole('combobox', { name: 'Status fase do chamado Em Aná' });
  }

  get buttonFinalizarAnalise(): Locator {
    return this.page.getByRole('button', { name: 'Finalizar análise' });
  }

  get inputJustificativaFinal(): Locator {
    return this.page.getByRole('textbox', { name: 'Justificativa final' });
  }

  // ========================================
  // MÉTODOS DE AÇÃO
  // ========================================

  /**
   * Abre o menu e seleciona Semente Reservada Legal
   */
  async abrirNovoChamadoSementeReservadaLegal(): Promise<void> {
    await this.linkAbrirChamado.click();
    await this.menuItemSementeReservadaLegal.click();
  }

  /**
   * Busca e verifica um agricultor pelo CPF/CNPJ
   * @param documento CPF ou CNPJ do agricultor
   */
  async buscarEVerificarAgricultor(documento: string): Promise<void> {
    await this.inputCpfCnpj.click();
    await this.inputCpfCnpj.press('Control+a');
    await this.inputCpfCnpj.fill(documento);
    await this.buttonVerificarDocumento.click();

    // Aguarda requisições de rede terminarem e interface estar pronta
    await this.page
      .waitForFunction(
        () => {
          const loadingIndicators = document.querySelectorAll(
            '[role="progressbar"], .loading, .spinner, [aria-busy="true"]'
          );
          return loadingIndicators.length === 0;
        },
        { timeout: 10000 }
      )
      .catch(() => {
        // Se não encontrar indicadores, continua mesmo assim
      });

    // Aguarda o botão Avançar estar visível e habilitado
    await this.buttonAvancar.waitFor({ state: 'visible', timeout: 10000 });
    await expect(this.buttonAvancar).toBeEnabled({ timeout: 5000 });

    // Rola até o botão e clica
    await this.buttonAvancar.scrollIntoViewIfNeeded();
    await this.buttonAvancar.click();
  }

  /**
   * Preenche os dados de localização
   * @param uf Unidade Federativa
   * @param municipio Nome do município
   * @param comentario Comentário sobre o chamado
   */
  async preencherDadosLocalizacao(
    uf: string,
    municipio: string,
    comentario: string
  ): Promise<void> {
    await this.comboboxUF.click();
    await this.page.getByRole('option', { name: uf }).click();

    await this.comboboxMunicipio.click();
    await this.page.getByRole('option', { name: municipio }).click();

    await this.inputComentario.click();
    await this.inputComentario.fill(comentario);
  }

  /**
   * Adiciona informações das sementes
   * @param numeroNF Número da nota fiscal
   * @param marca Marca da semente
   * @param variedade Variedade da semente
   * @param area Área de semente salva
   */
  async adicionarInformacoesSementes(
    numeroNF: string,
    marca: string,
    variedade: string,
    area: string
  ): Promise<void> {
    await this.buttonAdicionarSemente.click();

    // Número da nota fiscal
    await this.inputNumeroNotaFiscal.click();
    await this.inputNumeroNotaFiscal.fill(numeroNF);

    // Marca da semente
    await this.comboboxMarca.click();
    await this.comboboxMarca.fill(marca.substring(0, 4));
    await this.page.getByRole('option', { name: marca, exact: true }).click();

    // Variedade da semente
    await this.comboboxVariedade.click();
    await this.page.getByRole('option', { name: variedade }).click();

    // Área de semente salva
    await this.inputAreaSementeSalva.click();
    await this.inputAreaSementeSalva.fill(area);

    // Avança para próxima etapa
    await this.buttonAvancar.scrollIntoViewIfNeeded();
    await this.buttonAvancar.click();
  }

  /**
   * Adiciona documentação obrigatória
   * @param tipoDocumento Tipo do documento a ser anexado
   * @param caminhoArquivo Caminho do arquivo a ser enviado
   */
  async adicionarDocumentacao(tipoDocumento: string, caminhoArquivo: string): Promise<void> {
    await this.buttonAdicionarDocumento.click();

    // Selecionar tipo de documento
    await this.page
      .getByRole('table')
      .locator('div')
      .filter({ hasText: 'Tipo de documento anexado' })
      .click();
    await this.page.locator('#menu-').getByText(tipoDocumento).click();

    // Fazer upload do arquivo
    await this.inputFileUpload.setInputFiles(caminhoArquivo);

    // Aguarda processamento do upload (tempo para o arquivo ser exibido e processado)
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await this.page.waitForTimeout(2000);

    // Avança para próxima etapa
    await this.buttonAvancar.scrollIntoViewIfNeeded();
    await this.buttonAvancar.click();
  }

  /**
   * Confirma a criação do chamado e captura o número
   * @returns Número do chamado criado
   */
  async confirmarCriacaoECapturarNumero(): Promise<string> {
    await expect(this.headingChamadoAberto).toBeVisible();

    // Captura o número do chamado
    await expect(this.ticketNumberElement).toBeVisible();
    const ticketNumber = (await this.ticketNumberElement.textContent()) as string;

    await this.linkIrParaMeusChamados.click();

    return ticketNumber;
  }

  /**
   * Busca um chamado pelo número
   * @param numeroChamado Número do chamado
   */
  async buscarChamadoPorNumero(numeroChamado: string): Promise<void> {
    await this.buttonFiltros.click();
    await this.inputNumeroChamado.click();
    await this.inputNumeroChamado.fill(numeroChamado);
    await this.buttonAplicarFiltros.click();

    // Valida que o chamado aparece na lista
    await expect(
      this.page.getByRole('button', { name: `Chamado: ${numeroChamado}` })
    ).toBeVisible();
  }

  /**
   * Realiza análise N1 e encaminha para N2
   * @param analistaN2 Nome do analista N2
   */
  async realizarAnaliseN1(analistaN2: string): Promise<void> {
    await this.buttonEditar.click();

    // Aprovar chamado
    await this.comboboxSelecione.click();
    await this.page.getByText('Aprovado').click();

    // Selecionar analista N2
    await this.page.getByTestId('analystN2-picker').getByRole('button', { name: 'Open' }).click();
    await this.page.getByRole('option', { name: analistaN2, exact: true }).click();

    await this.buttonSalvar.click();
  }

  /**
   * Realiza análise N2 e encaminha para avaliação final
   * @param observacoes Observações do N2
   */
  async realizarAnaliseN2(observacoes: string): Promise<void> {
    await this.buttonEditar.click();

    // Adicionar observações do N2
    await this.inputObservacoesN2.click();
    await this.inputObservacoesN2.fill(observacoes);

    // Mudar status para Avaliação Final
    await this.comboboxStatusFase.click();
    await this.page.getByText('Avaliação Final').click();

    await this.buttonSalvar.click();
  }

  /**
   * Finaliza a análise do chamado
   * @param justificativa Justificativa final
   */
  async finalizarAnalise(justificativa: string): Promise<void> {
    // Aguarda o botão Editar estar disponível
    await this.buttonEditar.waitFor({ state: 'visible', timeout: 10000 });
    await this.buttonEditar.click();

    // Aguarda o botão "Finalizar análise" aparecer
    await this.buttonFinalizarAnalise.waitFor({ state: 'visible', timeout: 10000 });
    await this.buttonFinalizarAnalise.scrollIntoViewIfNeeded();
    await this.buttonFinalizarAnalise.click();

    // Aguarda o campo de justificativa aparecer no modal
    await this.inputJustificativaFinal.waitFor({ state: 'visible', timeout: 10000 });
    await this.inputJustificativaFinal.click();
    await this.inputJustificativaFinal.fill(justificativa);

    // Clica no botão "Finalizar análise" do modal (último botão com esse nome)
    const botaoConfirmarFinalizacao = this.page
      .getByRole('button', { name: 'Finalizar análise' })
      .last();
    await botaoConfirmarFinalizacao.scrollIntoViewIfNeeded();
    await expect(botaoConfirmarFinalizacao).toBeEnabled({ timeout: 5000 });
    await botaoConfirmarFinalizacao.click();

    // Aguarda o modal fechar
    await this.inputJustificativaFinal.waitFor({ state: 'hidden', timeout: 10000 });
  }

  /**
   * Valida que o chamado foi finalizado
   */
  async validarChamadoFinalizado(): Promise<void> {
    await expect(
      this.page.locator('text=Finalizado').or(this.page.locator('[data-status="Finalizado"]'))
    ).toBeVisible({ timeout: 10000 });
  }

  /**
   * Método simplificado: Cria um chamado completo de Semente Reservada Legal
   * @param dados Dados do chamado
   * @returns Número do chamado criado
   */
  async criarChamadoCompleto(dados: {
    documento: string;
    uf: string;
    municipio: string;
    comentario: string;
    numeroNF: string;
    marca: string;
    variedade: string;
    area: string;
    tipoDocumento: string;
    arquivoDocumento: string;
    analistaN2: string;
    observacoesN2: string;
    justificativaFinal: string;
  }): Promise<string> {
    // Etapa 1: Abertura do chamado
    await this.abrirNovoChamadoSementeReservadaLegal();

    // Etapa 2: Identificação do agricultor
    await this.buscarEVerificarAgricultor(dados.documento);

    // Etapa 3: Dados de localização
    await this.preencherDadosLocalizacao(dados.uf, dados.municipio, dados.comentario);

    // Etapa 4: Dados das sementes
    await this.adicionarInformacoesSementes(
      dados.numeroNF,
      dados.marca,
      dados.variedade,
      dados.area
    );

    // Etapa 5: Upload de documentos
    await this.adicionarDocumentacao(dados.tipoDocumento, dados.arquivoDocumento);

    // Etapa 6: Confirmação e captura do número
    const ticketNumber = await this.confirmarCriacaoECapturarNumero();
    console.warn(`📋 Número do chamado criado: ${ticketNumber}`);

    // Etapa 7: Buscar chamado criado
    await this.buscarChamadoPorNumero(ticketNumber);

    // Etapa 8: Análise N1
    await this.realizarAnaliseN1(dados.analistaN2);

    // Etapa 9: Análise N2
    await this.realizarAnaliseN2(dados.observacoesN2);

    // Etapa 10: Finalização
    await this.finalizarAnalise(dados.justificativaFinal);

    // Validação final
    await this.validarChamadoFinalizado();
    console.warn(`✅ Chamado ${ticketNumber} finalizado com sucesso!`);

    return ticketNumber;
  }
}
