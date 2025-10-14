import { test, expect } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { LoginPage } from '../../../pages/login-pages/LoginPages';
import { SeedReservedLegalPage } from '../../../pages/seed-pages/SeedReservedLegalPage';
import { CropMonitoringHelper } from '../../../support/services/crop-monitoring.helper';

// Valida que as variáveis necessárias estão definidas
const requiredAgricultorEnvs = [
  'AGRICULTOR_TESTE_4',
  'AGRICULTOR_TESTE_5',
  'AGRICULTOR_TESTE_6',
  'AGRICULTOR_TESTE_7',
  'AGRICULTOR_TESTE_8',
];
assertEnvVars(
  ['ADMIN_CPF', 'ADMIN_PASSWORD', 'BASE_URL', 'API_BASE_URL', ...requiredAgricultorEnvs],
  'createTicketSeed.spec.ts'
);

const agricultores = {
  teste4: process.env.AGRICULTOR_TESTE_4 as string,
  teste5: process.env.AGRICULTOR_TESTE_5 as string,
  teste6: process.env.AGRICULTOR_TESTE_6 as string,
  teste7: process.env.AGRICULTOR_TESTE_7 as string,
  teste8: process.env.AGRICULTOR_TESTE_8 as string,
};

test.describe('Testes de Criacao de Chamado - Semente Reservada Legal', () => {
  let loginPage: LoginPage;
  let seedPage: SeedReservedLegalPage;
  let ticketNumber: string;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    seedPage = new SeedReservedLegalPage(page);

    // Login como Administrador
    await loginPage.navegarParaHome();
    await loginPage.clicarEmEntrar();
    await loginPage.verificarTelaLogin();
    await loginPage.fazerLogin(
      process.env.ADMIN_CPF as string,
      process.env.ADMIN_PASSWORD as string
    );

    // Valida que o usuário está logado como Administrador
    await loginPage.verificarUsuarioAdminLogado();

    // Aguarda carregar a página de chamados
    await page.waitForURL(/meus-chamados/, { timeout: 15000 });
  });

  test('Criar chamado completo: Semente reservada legal - Método detalhado', async () => {
    const documentoTeste = agricultores.teste4;

    // ========================================
    // ETAPA 1: Abertura do Chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Identificação do Agricultor
    // ========================================
    await test.step('Buscar e verificar agricultor', async () => {
      await seedPage.buscarEVerificarAgricultor(documentoTeste);
    });

    // ========================================
    // ETAPA 3: Dados da Localização
    // ========================================
    await test.step('Preencher dados de localização', async () => {
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Semente reservada legal'
      );
    });

    // ========================================
    // ETAPA 4: Dados das Sementes
    // ========================================
    await test.step('Adicionar informações das sementes', async () => {
      await seedPage.adicionarInformacoesSementes('15236547', 'OUTRAS', 'Outros I2X', '700,000');
    });

    // ========================================
    // ETAPA 5: Upload de Documentos
    // ========================================
    await test.step('Adicionar documentação obrigatória', async () => {
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );
    });

    // ========================================
    // ETAPA 6: Confirmação e Captura do Número
    // ========================================
    await test.step('Confirmar criação e capturar número do chamado', async () => {
      ticketNumber = await seedPage.confirmarCriacaoECapturarNumero();
      console.warn(`📋 Número do chamado criado: ${ticketNumber}`);
    });

    // ========================================
    // ETAPA 7: Buscar Chamado Criado
    // ========================================
    await test.step('Buscar o chamado criado', async () => {
      await seedPage.buscarChamadoPorNumero(ticketNumber);
    });

    // ========================================
    // ETAPA 8: Análise N1 - Aprovar e Encaminhar para N2
    // ========================================
    await test.step('Realizar análise N1 e encaminhar para N2', async () => {
      await seedPage.realizarAnaliseN1('ANALISTA N2 TESTE');
    });

    // ========================================
    // ETAPA 9: Análise N2 - Avaliar e Encaminhar para Finalização
    // ========================================
    await test.step('Realizar análise N2 e encaminhar para avaliação final', async () => {
      await seedPage.realizarAnaliseN2('Teste automatizado - Análise N2');
    });

    // ========================================
    // ETAPA 10: Finalização da Análise
    // ========================================
    await test.step('Finalizar análise do chamado', async () => {
      await seedPage.finalizarAnalise('Teste automatizado - Chamado finalizado com sucesso');
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado foi finalizado', async () => {
      await seedPage.validarChamadoFinalizado();
      console.warn(`✅ Chamado ${ticketNumber} finalizado com sucesso!`);

      // Validação explícita para o linter
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);
    });
  });

  test('Criar chamado completo: Semente reservada legal - Método simplificado', async () => {
    const documentoTeste = agricultores.teste5;

    ticketNumber = await seedPage.criarChamadoCompleto({
      documento: documentoTeste,
      uf: 'ACRE',
      municipio: 'ACRELANDIA',
      comentario: 'Teste automatizado - Método simplificado',
      numeroNF: '15236547',
      marca: 'OUTRAS',
      variedade: 'Outros I2X',
      area: '700,000',
      tipoDocumento: 'Anexo XXXIII emitido pelo',
      arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
      analistaN2: 'ANALISTA N2 TESTE',
      observacoesN2: 'Teste automatizado - Análise N2 simplificada',
      justificativaFinal: 'Teste automatizado - Finalização simplificada',
    });

    // Validação: Verifica que o número do chamado foi gerado
    expect(ticketNumber).toBeTruthy();
    expect(ticketNumber).toMatch(/^\d+$/); // Valida que é um número
  });

  test('Criar chamado com agricultor em status específico: Definindo auditor', async ({
    request,
  }) => {
    const documentoTeste = agricultores.teste6;

    // ========================================
    // ETAPA 0: Preparação - Atualizar status do agricultor
    // ========================================
    await test.step('Preparar agricultor com status "Definindo auditor"', async () => {
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [documentoTeste],
        'Definindo auditor'
      );
      console.warn('✅ Agricultor preparado com status: Definindo auditor');
    });

    // ========================================
    // ETAPA 1: Criar chamado completo (fluxo normal)
    // ========================================
    await test.step('Criar chamado de semente reservada legal', async () => {
      ticketNumber = await seedPage.criarChamadoCompleto({
        documento: documentoTeste,
        uf: 'ACRE',
        municipio: 'ACRELANDIA',
        comentario: 'Teste automatizado - Agricultor com status Definindo auditor',
        numeroNF: '15236548',
        marca: 'OUTRAS',
        variedade: 'Outros I2X',
        area: '700,000',
        tipoDocumento: 'Anexo XXXIII emitido pelo',
        arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
        analistaN2: 'ANALISTA N2 TESTE',
        observacoesN2: 'Teste automatizado - Análise N2 com status específico',
        justificativaFinal: 'Teste automatizado - Finalização com status específico',
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar resultado final', async () => {
      // Valida que o número do chamado foi gerado
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);
      console.warn(
        `✅ Teste completo! Chamado ${ticketNumber} criado com agricultor em status específico`
      );
    });
  });

  test('Validar blocking rules: Agricultor com status "Em agendamento" não pode finalizar', async ({
    page,
    request,
  }) => {
    const documentoTeste = agricultores.teste7;

    // ========================================
    // ETAPA 0: Preparação - Atualizar status do agricultor
    // ========================================
    await test.step('Preparar agricultor com status "Em agendamento"', async () => {
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [documentoTeste],
        'Em agendamento'
      );
      console.warn('✅ Agricultor preparado com status: Em agendamento');
    });

    // ========================================
    // ETAPA 1: Criar chamado completo (fluxo normal)
    // ========================================
    await test.step('Criar chamado de semente reservada legal', async () => {
      // Configura listener ANTES de criar o chamado para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          (response.status() === 422 || response.status() === 400) &&
          response.url().includes('ticket'),
        { timeout: 60000 }
      );

      // Tenta criar chamado completo (vai falhar na finalização devido ao blocking rule)
      await seedPage
        .criarChamadoCompleto({
          documento: documentoTeste,
          uf: 'ACRE',
          municipio: 'ACRELANDIA',
          comentario: 'Teste automatizado - Agricultor com status Em agendamento',
          numeroNF: '15236549',
          marca: 'OUTRAS',
          variedade: 'Outros I2X',
          area: '700,000',
          tipoDocumento: 'Anexo XXXIII emitido pelo',
          arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
          analistaN2: 'ANALISTA N2 TESTE',
          observacoesN2: 'Teste automatizado - Blocking rules validation',
          justificativaFinal: 'Teste automatizado - Deve gerar blocking rules',
        })
        .catch(async () => {
          // Erro esperado - captura número do chamado da página
          const ticketNumberElement = page.locator('[data-test-id="ticket-number"]');
          await ticketNumberElement.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
          ticketNumber = (await ticketNumberElement.textContent()) as string;
          console.warn('⚠️ Erro esperado na finalização (blocking rules)');
        });

      console.warn(`📋 Número do chamado criado: ${ticketNumber}`);

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido conforme esperado`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);

      const errorMessage = JSON.stringify(errorBody);
      expect(errorMessage).toContain(ticketNumber);
      console.warn(`✅ Número do chamado ${ticketNumber} encontrado na mensagem de erro`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar resultado final', async () => {
      // Valida que o número do chamado foi gerado
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);

      // Valida que NÃO está finalizado (blocking rules impediu)
      const statusFinalizado = await page
        .locator('text=Finalizado')
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      expect(statusFinalizado).toBe(false);
      console.warn(
        `✅ Teste completo! Chamado ${ticketNumber} bloqueado por blocking rules (status: Em agendamento)`
      );
    });
  });

  test('Validar blocking rules: Agricultor com status "Em monitoramento" não pode finalizar', async ({
    page,
    request,
  }) => {
    const documentoTeste = agricultores.teste8;

    // ========================================
    // ETAPA 0: Preparação - Atualizar status do agricultor
    // ========================================
    await test.step('Preparar agricultor com status "Em monitoramento"', async () => {
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [documentoTeste],
        'Em monitoramento'
      );
      console.warn('✅ Agricultor preparado com status: Em monitoramento');
    });

    // ========================================
    // ETAPA 1: Criar chamado completo (fluxo normal)
    // ========================================
    await test.step('Criar chamado de semente reservada legal', async () => {
      // Configura listener ANTES de criar o chamado para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          (response.status() === 422 || response.status() === 400) &&
          response.url().includes('ticket'),
        { timeout: 60000 }
      );

      // Tenta criar chamado completo (vai falhar na finalização devido ao blocking rule)
      await seedPage
        .criarChamadoCompleto({
          documento: documentoTeste,
          uf: 'ACRE',
          municipio: 'ACRELANDIA',
          comentario: 'Teste automatizado - Agricultor com status Em monitoramento',
          numeroNF: '15236550',
          marca: 'OUTRAS',
          variedade: 'Outros I2X',
          area: '700,000',
          tipoDocumento: 'Anexo XXXIII emitido pelo',
          arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
          analistaN2: 'ANALISTA N2 TESTE',
          observacoesN2: 'Teste automatizado - Blocking rules validation',
          justificativaFinal: 'Teste automatizado - Deve gerar blocking rules',
        })
        .catch(async () => {
          // Erro esperado - captura número do chamado da página
          const ticketNumberElement = page.locator('[data-test-id="ticket-number"]');
          await ticketNumberElement.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
          ticketNumber = (await ticketNumberElement.textContent()) as string;
          console.warn('⚠️ Erro esperado na finalização (blocking rules)');
        });

      console.warn(`📋 Número do chamado criado: ${ticketNumber}`);

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido conforme esperado`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);

      const errorMessage = JSON.stringify(errorBody);
      expect(errorMessage).toContain(ticketNumber);
      console.warn(`✅ Número do chamado ${ticketNumber} encontrado na mensagem de erro`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar resultado final', async () => {
      // Valida que o número do chamado foi gerado
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);

      // Valida que NÃO está finalizado (blocking rules impediu)
      const statusFinalizado = await page
        .locator('text=Finalizado')
        .isVisible({ timeout: 3000 })
        .catch(() => false);

      expect(statusFinalizado).toBe(false);
      console.warn(
        `✅ Teste completo! Chamado ${ticketNumber} bloqueado por blocking rules (status: Em monitoramento)`
      );
    });
  });
});
