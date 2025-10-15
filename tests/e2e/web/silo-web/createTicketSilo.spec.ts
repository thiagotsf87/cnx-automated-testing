import { test, expect } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { CropMonitoringHelper } from '../../../support/services/crop-monitoring.helper';
import { getAgricultor } from '../../../support/utils/env-agricultores';

assertEnvVars(
  ['ADMIN_CPF', 'ADMIN_PASSWORD', 'BASE_URL', 'API_BASE_URL'],
  'createTicketSilo.spec.ts'
);

test.describe('Testes de Criacao de Chamado - Armazenamento de Grãos', () => {
  let ticketNumber: string;

  // eslint-disable-next-line playwright/no-skipped-test
  test.skip('Criar chamado completo: Armazenamento de Grãos - Método detalhado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado não regularizado',
      2,
      'createTicketSilo.spec.ts'
    );

    // Login único feito dentro do helper
    await CropMonitoringHelper.prepararAgricultorParaChamado(page, request, documentoTeste);

    // ========================================
    // ETAPA 1: Abertura do Chamado
    // ========================================
    await test.step('Abrir novo chamado de Armazenamento de Grãos', async () => {
      await page.getByText('Abrir chamado').click();
      await page.getByRole('menuitem', { name: 'Armazenamento de grãos' }).click();
    });

    // ========================================
    // ETAPA 2: Seleção do Agricultor
    // ========================================
    await test.step('Buscar e selecionar agricultor', async () => {
      await page.getByRole('button', { name: 'procurar' }).click();
      await page
        .getByRole('textbox', { name: 'Busque por nome ou número do' })
        .fill(documentoTeste);
      await page.getByRole('button', { name: 'SELECIONAR' }).click();

      // Aguarda o botão estar habilitado antes de clicar
      const btnAdicionarAgricultor = page.getByRole('button', {
        name: 'IR PARA ADIÇÃO DE AGRICULTOR',
      });
      await expect(btnAdicionarAgricultor).toBeEnabled({ timeout: 10000 });
      await btnAdicionarAgricultor.click();

      // Aguarda o botão "IR PARA TECNOLOGIAS" estar habilitado
      const btnTecnologias = page.getByRole('button', { name: 'IR PARA TECNOLOGIAS' });
      await expect(btnTecnologias).toBeEnabled({ timeout: 15000 });
      await btnTecnologias.click();
    });

    // ========================================
    // ETAPA 3: Dados de Localização e Tecnologias
    // ========================================
    await test.step('Preencher dados de localização e tecnologias', async () => {
      await page.getByRole('combobox', { name: 'UF*' }).click();
      await page.getByRole('option', { name: 'ACRE' }).click();

      await page.getByRole('combobox', { name: 'Município*' }).click();
      await page.getByRole('option', { name: 'ACRELANDIA' }).click();

      // Preencher área plantada - Intacta RR2 (IPRO) é a única ativa
      const areaPlantadaInput = page
        .getByRole('row', { name: 'Intacta RR2 (IPRO) Área' })
        .getByLabel('Área plantada (ha)');

      await areaPlantadaInput.click();
      await areaPlantadaInput.press('Control+A'); // Seleciona tudo
      await areaPlantadaInput.pressSequentially('70000', { delay: 50 }); // Valor reduzido para evitar erro de validação
      await areaPlantadaInput.blur(); // Dispara validação/formatação

      // Preencher produtividade
      const produtividadeInput = page
        .getByRole('row', { name: 'Intacta RR2 (IPRO) Área' })
        .getByLabel('Produtividade (sc/ha)');

      await produtividadeInput.click();
      await produtividadeInput.press('Control+A'); // Seleciona tudo
      await produtividadeInput.pressSequentially('67', { delay: 50 }); // Valor mais razoável
      await produtividadeInput.blur(); // Dispara validação/formatação
    });

    // ========================================
    // ETAPA 4: Upload de Documentos
    // ========================================
    await test.step('Adicionar documentação', async () => {
      await page.getByRole('button', { name: 'Ir para envio de documentos' }).click();

      // Aguarda o input file aparecer (indicando que a página carregou)
      const inputFile = page.locator('input[type="file"]').first();
      await inputFile.waitFor({ state: 'attached', timeout: 10000 });

      // Faz upload direto
      await inputFile.setInputFiles('test-files/documents/Arquivo de teste.pdf');

      // Verifica se o botão de avançar está habilitado
      const btnAvancar = page.getByRole('button', { name: 'IR PARA CONFERIR INFORMAÇÕES' });
      await btnAvancar.waitFor({ state: 'visible', timeout: 10000 });
      await expect(btnAvancar).toBeEnabled({ timeout: 10000 });
      await btnAvancar.click();
    });

    // ========================================
    // ETAPA 5: Criar Chamado e Capturar Número
    // ========================================
    await test.step('Confirmar criação e capturar número do chamado', async () => {
      await page.getByRole('button', { name: 'Criar solicitação de volume' }).click();

      // Aguarda elemento com número do chamado aparecer
      const ticketNumberLocator = page
        .locator('[data-test-id="ticket-number"]')
        .or(page.locator('text=/^\\d{17}$/').first());

      await ticketNumberLocator.waitFor({ state: 'visible', timeout: 15000 });
      ticketNumber = (await ticketNumberLocator.textContent()) as string;

      console.warn(`📋 Número do chamado criado: ${ticketNumber}`);

      // Validação: garante que o número foi capturado
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);

      // Aguarda botão estar pronto para clicar
      const btnPaginaInicial = page.getByRole('button', { name: 'IR PARA PÁGINA INICIAL' });
      await btnPaginaInicial.waitFor({ state: 'visible', timeout: 10000 });
      await btnPaginaInicial.click();
    });

    // ========================================
    // ETAPA 6: Buscar Chamado Criado
    // ========================================
    await test.step('Buscar o chamado criado', async () => {
      // Aguarda o botão Filtros estar visível (indicando que está na página de listagem)
      const btnFiltros = page.getByRole('button', { name: 'Filtros' });
      await btnFiltros.waitFor({ state: 'visible', timeout: 20000 });
      await btnFiltros.click();

      await page.getByRole('textbox', { name: 'Nº do chamado' }).click();
      await page.getByRole('textbox', { name: 'Nº do chamado' }).fill(ticketNumber);
      await page.getByRole('button', { name: 'Aplicar filtros' }).click();

      // Valida que o chamado aparece na lista
      await expect(page.getByRole('button', { name: `Chamado: ${ticketNumber}` })).toBeVisible({
        timeout: 10000,
      });
    });

    // ========================================
    // ETAPA 7: Assinar Termo Físico
    // ========================================
    await test.step('Assinar termo físico', async () => {
      await page.getByRole('button', { name: 'Termo físico' }).click();
      await page.getByRole('button', { name: 'Continuar' }).click();
      await page.getByRole('button', { name: 'Editar' }).click();
      await page.getByRole('button', { name: 'Avançar' }).click();

      // Adicionar documento
      await page.getByRole('button', { name: 'Adicionar documento' }).click();
      await page.getByRole('combobox', { name: 'Tipo de documento anexado' }).click();
      await page.locator('#menu-').getByText('Notas fiscais de compra ou').click();

      // Anexar arquivo PDF - Localiza o input file diretamente
      const inputFile = page.locator('input[type="file"]').first();
      await inputFile.setInputFiles('test-files/documents/Arquivo de teste.pdf');

      await page.getByRole('button', { name: 'Avançar' }).click();
      await page.getByRole('button', { name: 'copiar' }).click();
      await page.getByRole('link', { name: 'Ir para meus chamados' }).click();
    });

    // ========================================
    // ETAPA 8: Análise N1 - Aprovar e Encaminhar para N2
    // ========================================
    await test.step('Realizar análise N1 e encaminhar para N2', async () => {
      const btnEditar = page.getByRole('button', { name: 'Editar' });
      await btnEditar.waitFor({ state: 'visible', timeout: 10000 });
      await btnEditar.click();

      // Aguarda o primeiro combobox aparecer (existem 2 campos "Selecione")
      const comboSelecione = page.getByRole('combobox', { name: 'Selecione' }).first();
      await comboSelecione.waitFor({ state: 'visible', timeout: 15000 });
      await comboSelecione.click();

      await page.getByText('Aprovado').click();

      // Segundo campo "Selecione"
      await page.getByRole('combobox', { name: 'Selecione' }).click();
      await page.locator('#menu-').getByText('Aprovado').click();

      // Selecionar analista N2
      await page.getByRole('combobox', { name: 'Nome do analista N2' }).click();
      await page.getByRole('option', { name: 'ANALISTA N2 TESTE', exact: true }).click();

      const btnSalvar = page.getByRole('button', { name: 'Salvar' });
      await btnSalvar.waitFor({ state: 'visible', timeout: 10000 });
      await btnSalvar.click();

      // Aguarda o botão Editar voltar a aparecer (indicando que salvou)
      await page
        .getByRole('button', { name: 'Editar' })
        .waitFor({ state: 'visible', timeout: 10000 });
    });

    // ========================================
    // ETAPA 9: Análise N2 - Calculadora de Volumes
    // ========================================
    await test.step('Realizar análise N2 com calculadora de volumes', async () => {
      await page.getByRole('button', { name: 'Editar' }).click();
      await page.getByRole('button', { name: 'Calculadora de volumes' }).click();

      // Cadastrar Nota Fiscal
      await page.getByRole('button', { name: 'Cadastrar Nota' }).click();

      await page.getByRole('textbox', { name: 'CPF/CNPJ do emissor' }).click();
      await page.getByRole('textbox', { name: 'CPF/CNPJ do emissor' }).fill(documentoTeste);

      await page.getByRole('textbox', { name: 'CPF/CNPJ do destinatário' }).click();
      await page.getByRole('textbox', { name: 'CPF/CNPJ do destinatário' }).fill(documentoTeste);

      // Gerar número de NF dinâmico para evitar duplicação (timestamp + random)
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);
      const nfNumber = `${timestamp}${random}`;
      console.warn(`📝 Número da NF gerado: ${nfNumber}`);

      await page.getByRole('textbox', { name: 'Nº da nota fiscal' }).click();
      await page.getByRole('textbox', { name: 'Nº da nota fiscal' }).fill(nfNumber);

      await page.getByRole('combobox', { name: 'Uf do agricultor' }).click();
      await page.getByRole('option', { name: 'MS' }).click();

      await page.getByRole('combobox', { name: 'Município do agricultor' }).click();
      await page.getByRole('option', { name: 'ANGELICA' }).click();

      await page.getByRole('button', { name: 'Open' }).click();
      await page.getByRole('combobox', { name: 'Selecione a variedade' }).fill('outro');
      await page.getByRole('option', { name: 'Outros IPRO' }).click();

      await page.getByRole('combobox', { name: 'quilos' }).click();
      await page.getByRole('option', { name: 'sementes' }).click();

      await page.getByRole('combobox', { name: 'Embalagem' }).click();
      await page.getByRole('option', { name: 'BB' }).click();

      await page.locator('[id="varieties.0.volume"]').click();
      await page.locator('[id="varieties.0.volume"]').fill('650');

      await page.getByRole('combobox', { name: 'Medida (MM)' }).click();
      await page.getByRole('option', { name: '4', exact: true }).click();

      // Aguardar 10 segundos para garantir que todos os campos foram processados (bug conhecido do sistema)
      console.warn('⏳ Aguardando 10 segundos antes de salvar nota fiscal...');
      // eslint-disable-next-line playwright/no-wait-for-timeout
      await page.waitForTimeout(10000);

      await page.getByRole('button', { name: 'Salvar e fechar' }).click();

      // Aguardar botão "Salvar e voltar" estar visível (indica que salvou com sucesso)
      const btnSalvarVoltar = page.getByRole('button', { name: 'Salvar e voltar' });
      await btnSalvarVoltar.waitFor({ state: 'visible', timeout: 10000 });

      console.warn('✅ Nota fiscal cadastrada');

      await btnSalvarVoltar.click();
    });

    // ========================================
    // ETAPA 10: Finalizar Análise N2
    // ========================================
    await test.step('Finalizar análise N2 e definir avaliadores', async () => {
      await page.getByRole('button', { name: 'Ir para análise do chamado' }).click();

      await page.getByRole('textbox', { name: 'Anotações do N2' }).click();
      await page
        .getByRole('textbox', { name: 'Anotações do N2' })
        .fill('Teste automatizado - Anotações N2');

      await page.getByRole('textbox', { name: 'Observações do N2' }).click();
      await page
        .getByRole('textbox', { name: 'Observações do N2' })
        .fill('Teste automatizado - Observações N2');

      await page.getByRole('combobox', { name: 'Status fase do chamado Em Aná' }).click();
      await page.getByText('Definindo Avaliadores').click();

      await page.getByRole('combobox', { name: 'Nome do auditor' }).click();
      await page.getByText('AUDITOR DE TESTE').click();

      await page.getByRole('button', { name: 'Salvar' }).click();
    });

    // ========================================
    // ETAPA 11: Definir Avaliadores
    // ========================================
    await test.step('Definir avaliadores e finalizar', async () => {
      await page.getByRole('button', { name: 'Editar' }).click();

      await page.getByRole('combobox', { name: 'Nome do avaliador' }).click();
      await page.getByText('ISABELLE MAITÊ PATRÍCIA').click();

      await page.getByRole('combobox', { name: 'Nome do comercial' }).click();
      await page
        .locator('[id="menu-reviewerInfo.commercial.document"]')
        .getByText('ANALU ISABELLA ALESSANDRA')
        .click();

      await page.getByRole('button', { name: 'Finalizar análise' }).click();
    });

    // ========================================
    // ETAPA 12: Avaliação Final
    // ========================================
    await test.step('Realizar avaliação final e aprovar', async () => {
      await page.getByRole('button', { name: 'Editar' }).click();

      await page.getByRole('combobox', { name: 'Recomendação do avaliador' }).click();
      await page.getByText('Aprovar', { exact: true }).click();

      await page.getByRole('textbox', { name: 'Observação' }).click();
      await page.getByRole('textbox', { name: 'Observação' }).fill('Aprovado - Teste automatizado');

      await page.getByRole('button', { name: 'Finalizar análise' }).click();
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado foi finalizado', async () => {
      await expect(page.getByText('Finalizado')).toBeVisible({ timeout: 10000 });
      console.warn(`✅ Chamado ${ticketNumber} finalizado com sucesso!`);

      // Validação explícita para o linter
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);
    });
  });
});
