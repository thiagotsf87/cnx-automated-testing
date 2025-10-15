import { test, expect } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { SeedReservedLegalPage } from '../../../pages/seed-pages/SeedReservedLegalPage';
import { CropMonitoringHelper } from '../../../support/services/crop-monitoring.helper';
import { getAgricultor } from '../../../support/utils/env-agricultores';

assertEnvVars(
  ['ADMIN_CPF', 'ADMIN_PASSWORD', 'BASE_URL', 'API_BASE_URL'],
  'createTicketSeed.spec.ts'
);

/**
 * REGRAS DE BLOCKING RULES (Validação de Status de Agricultor):
 *
 * Status que PERMITEM criar e finalizar chamado:
 * - ✅ "Definindo auditor"
 * - ✅ "Em agendamento"
 * - ✅ "Agendado"
 *
 * Status que NÃO PERMITEM criar chamado (bloqueiam na criação com erro 422):
 * - ❌ "Em monitoramento"
 * - ❌ "Em Análise Backoffice" (corrigido)
 * - ❌ "Análise final" (corrigido)
 * - ❌ "Aguardando pagamento"
 * - ⏭️ "Finalizado pendente regularização" (skip - necessita averiguação)
 * - ⏭️ "Finalizado regularizado" (skip - necessita averiguação)
 * - ⏭️ "Finalizado auditoria recusada" (skip - necessita averiguação)
 * - ⏭️ "Finalizado auditoria não realizada" (skip - necessita averiguação)
 * - ⏭️ "Finalizado não regularizado" (skip - necessita averiguação)
 *
 * Esses testes validam que o sistema respeita as regras de negócio relacionadas
 * ao status do agricultor no momento de criar/finalizar chamados.
 *
 * NOTA: Testes com status "Finalizado*" estão em skip para averiguação futura.
 */
test.describe('Testes de Criacao de Chamado - Semente Reservada Legal', () => {
  let seedPage: SeedReservedLegalPage;
  let ticketNumber: string;

  // Helper para gerar número de NF único (evita conflitos em execuções paralelas)
  const gerarNumeroNF = (): string => {
    return `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  };

  test('Criar chamado completo: Semente reservada legal - Método detalhado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado não regularizado',
      0,
      'createTicketSeed.spec.ts'
    );

    // Login único feito dentro do helper
    await CropMonitoringHelper.prepararAgricultorParaChamado(page, request, documentoTeste);

    seedPage = new SeedReservedLegalPage(page);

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
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );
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

  test('Criar chamado completo: Semente reservada legal - Método simplificado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado não regularizado',
      1,
      'createTicketSeed.spec.ts'
    );

    await CropMonitoringHelper.prepararAgricultorParaChamado(page, request, documentoTeste);

    seedPage = new SeedReservedLegalPage(page);

    ticketNumber = await seedPage.criarChamadoCompleto({
      documento: documentoTeste,
      uf: 'ACRE',
      municipio: 'ACRELANDIA',
      comentario: 'Teste automatizado - Método simplificado',
      numeroNF: gerarNumeroNF(),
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

  test('@blocking-rules - Agricultor com status "Definindo auditor" pode finalizar', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Definindo auditor', 0, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Definindo auditor"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Definindo auditor'
      );
      console.warn('✅ Agricultor preparado com status: Definindo auditor');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Criar chamado completo e finalizar (deve ter sucesso)
    // ========================================
    await test.step('Criar e finalizar chamado de semente reservada legal', async () => {
      ticketNumber = await seedPage.criarChamadoCompleto({
        documento: documentoTeste,
        uf: 'ACRE',
        municipio: 'ACRELANDIA',
        comentario: 'Teste automatizado - Blocking rules: Definindo auditor',
        numeroNF: gerarNumeroNF(),
        marca: 'OUTRAS',
        variedade: 'Outros I2X',
        area: '700,000',
        tipoDocumento: 'Anexo XXXIII emitido pelo',
        arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
        analistaN2: 'ANALISTA N2 TESTE',
        observacoesN2: 'Teste automatizado - Blocking rules validation',
        justificativaFinal: 'Teste automatizado - Status Definindo auditor permite finalizar',
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado foi finalizado com sucesso', async () => {
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);

      // Valida que o chamado FOI finalizado (status permite)
      await seedPage.validarChamadoFinalizado();
      console.warn(
        `✅ Teste completo! Chamado ${ticketNumber} finalizado com sucesso (status: Definindo auditor)`
      );
    });
  });

  test('@blocking-rules - Agricultor com status "Em agendamento" pode finalizar', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Em agendamento', 1, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Em agendamento"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Em agendamento'
      );
      console.warn('✅ Agricultor preparado com status: Em agendamento');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Criar chamado completo e finalizar (deve ter sucesso)
    // ========================================
    await test.step('Criar e finalizar chamado de semente reservada legal', async () => {
      ticketNumber = await seedPage.criarChamadoCompleto({
        documento: documentoTeste,
        uf: 'ACRE',
        municipio: 'ACRELANDIA',
        comentario: 'Teste automatizado - Blocking rules: Em agendamento',
        numeroNF: gerarNumeroNF(),
        marca: 'OUTRAS',
        variedade: 'Outros I2X',
        area: '700,000',
        tipoDocumento: 'Anexo XXXIII emitido pelo',
        arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
        analistaN2: 'ANALISTA N2 TESTE',
        observacoesN2: 'Teste automatizado - Blocking rules validation',
        justificativaFinal: 'Teste automatizado - Status Em agendamento permite finalizar',
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado foi finalizado com sucesso', async () => {
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);

      // Valida que o chamado FOI finalizado (status permite)
      await seedPage.validarChamadoFinalizado();
      console.warn(
        `✅ Teste completo! Chamado ${ticketNumber} finalizado com sucesso (status: Em agendamento)`
      );
    });
  });

  test('@blocking-rules - Agricultor com status "Agendado" pode finalizar', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Agendado', 1, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Agendado"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Agendado'
      );
      console.warn('✅ Agricultor preparado com status: Agendado');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Criar chamado completo e finalizar (deve ter sucesso)
    // ========================================
    await test.step('Criar e finalizar chamado de semente reservada legal', async () => {
      ticketNumber = await seedPage.criarChamadoCompleto({
        documento: documentoTeste,
        uf: 'ACRE',
        municipio: 'ACRELANDIA',
        comentario: 'Teste automatizado - Blocking rules: Agendado',
        numeroNF: gerarNumeroNF(),
        marca: 'OUTRAS',
        variedade: 'Outros I2X',
        area: '700,000',
        tipoDocumento: 'Anexo XXXIII emitido pelo',
        arquivoDocumento: 'test-files/documents/Arquivo de teste.pdf',
        analistaN2: 'ANALISTA N2 TESTE',
        observacoesN2: 'Teste automatizado - Blocking rules validation',
        justificativaFinal: 'Teste automatizado - Status Agendado permite finalizar',
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado foi finalizado com sucesso', async () => {
      expect(ticketNumber).toBeTruthy();
      expect(ticketNumber).toMatch(/^\d+$/);

      // Valida que o chamado FOI finalizado (status permite)
      await seedPage.validarChamadoFinalizado();
      console.warn(
        `✅ Teste completo! Chamado ${ticketNumber} finalizado com sucesso (status: Agendado)`
      );
    });
  });

  test('@blocking-rules - Agricultor com status "Em Análise Backoffice" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Em Análise Backoffice', 1, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Em Análise Backoffice"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Em Análise Backoffice'
      );
      console.warn('✅ Agricultor preparado com status: Em Análise Backoffice');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const response422Promise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Configura listener para capturar qualquer outro erro (400, 500, etc)
      const anyErrorPromise = page.waitForResponse(
        response =>
          response.status() >= 400 &&
          response.status() !== 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Em Análise Backoffice'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação (faz upload E clica em "Avançar", que CRIA o chamado)
      // Para blocking rules, deve retornar erro 422 aqui
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // VALIDAÇÃO EM CAMADAS:
      // 1. Tentar capturar erro 422 (blocking rule funcionando) - TESTE PASSA
      const error422Occurred = await response422Promise
        .then(response => {
          expect(response.status()).toBe(422);
          console.warn(`✅ Status 422 recebido (blocking rule funcionando)`);
          return true;
        })
        .catch(() => {
          console.warn(`⚠️ Erro 422 não ocorreu, verificando outros erros...`);
          return false;
        });

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (error422Occurred) {
        const errorBody = await response422Promise.then(r => r.json());
        expect(errorBody).toHaveProperty('blockingRules');
        console.warn(`✅ Campo 'blockingRules' presente na resposta`);
        console.warn(
          `✅ Teste PASSOU! Blocking rule funcionou corretamente para status: Em Análise Backoffice`
        );
        return; // Teste passou, sai do step
      }

      // 2. Se não houve erro 422, verificar se houve outro erro (400, 500, etc)
      await anyErrorPromise
        .then(async response => {
          const status = response.status();
          let errorBody: Record<string, unknown> = {};
          let errorText = '';

          try {
            errorBody = await response.json();
            errorText = JSON.stringify(errorBody, null, 2);
          } catch {
            errorText = await response.text().catch(() => 'Não foi possível capturar o body');
          }

          console.error(`❌ Erro ${status} detectado no network (não é 422)`);
          console.error(`📋 Body do erro: ${errorText}`);
          console.error(`📋 Status do agricultor: Em Análise Backoffice`);
          console.error(`📋 Agricultor testado: ${documentoTeste}`);

          throw new Error(
            `BUG: Erro ${status} retornado ao criar chamado (esperado: 422). Body: ${errorText}`
          );
        })
        .catch(error => {
          // Se o erro foi lançado dentro do then acima, repropaga
          if (error.message.includes('BUG:')) {
            throw error;
          }
          console.warn(`⚠️ Nenhum erro detectado no network, verificando se chamado foi criado...`);
          return false;
        });

      // 3. Se não houve erro 422 nem outro erro, verificar se o chamado foi criado indevidamente
      console.warn(`⏳ Verificando mensagem de sucesso...`);
      const successHeading = page.getByRole('heading', { name: 'Chamado aberto com sucesso' });
      const isSuccessVisible = await successHeading.isVisible({ timeout: 5000 }).catch(() => false);

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (isSuccessVisible) {
        const ticketNumberElement = page.locator('[data-test-id="ticket-number"]');
        const createdTicketNumber = await ticketNumberElement.textContent().catch(() => 'N/A');
        console.error(`🐛 BUG CONFIRMADO! Chamado criado indevidamente!`);
        console.error(`📋 Número do chamado: ${createdTicketNumber}`);
        console.error(`📋 Status do agricultor: Em Análise Backoffice`);
        console.error(`📋 Agricultor testado: ${documentoTeste}`);

        throw new Error(
          `BUG: Blocking rule não funcionou! Chamado ${createdTicketNumber} foi criado com status "Em Análise Backoffice" (deveria retornar erro 422)`
        );
      }

      // Se chegou aqui, algo inesperado aconteceu
      console.error(`❌ Estado inesperado: sem erro 422, sem outro erro, sem mensagem de sucesso`);
      throw new Error(
        `Estado inesperado: Não foi possível validar se o chamado foi criado ou bloqueado (Agricultor: ${documentoTeste}, Status: Em Análise Backoffice)`
      );
    });
  });

  test('@blocking-rules - Agricultor com status "Análise final" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Análise final', 0, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Análise final"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Análise final'
      );
      console.warn('✅ Agricultor preparado com status: Análise final');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const response422Promise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Configura listener para capturar qualquer outro erro (400, 500, etc)
      const anyErrorPromise = page.waitForResponse(
        response =>
          response.status() >= 400 &&
          response.status() !== 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Análise final'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação (faz upload E clica em "Avançar", que CRIA o chamado)
      // Para blocking rules, deve retornar erro 422 aqui
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // VALIDAÇÃO EM CAMADAS:
      // 1. Tentar capturar erro 422 (blocking rule funcionando) - TESTE PASSA
      const error422Occurred = await response422Promise
        .then(response => {
          expect(response.status()).toBe(422);
          console.warn(`✅ Status 422 recebido (blocking rule funcionando)`);
          return true;
        })
        .catch(() => {
          console.warn(`⚠️ Erro 422 não ocorreu, verificando outros erros...`);
          return false;
        });

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (error422Occurred) {
        const errorBody = await response422Promise.then(r => r.json());
        expect(errorBody).toHaveProperty('blockingRules');
        console.warn(`✅ Campo 'blockingRules' presente na resposta`);
        console.warn(
          `✅ Teste PASSOU! Blocking rule funcionou corretamente para status: Análise final`
        );
        return; // Teste passou, sai do step
      }

      // 2. Se não houve erro 422, verificar se houve outro erro (400, 500, etc)
      await anyErrorPromise
        .then(async response => {
          const status = response.status();
          let errorBody: Record<string, unknown> = {};
          let errorText = '';

          try {
            errorBody = await response.json();
            errorText = JSON.stringify(errorBody, null, 2);
          } catch {
            errorText = await response.text().catch(() => 'Não foi possível capturar o body');
          }

          console.error(`❌ Erro ${status} detectado no network (não é 422)`);
          console.error(`📋 Body do erro: ${errorText}`);
          console.error(`📋 Status do agricultor: Análise final`);
          console.error(`📋 Agricultor testado: ${documentoTeste}`);

          throw new Error(
            `BUG: Erro ${status} retornado ao criar chamado (esperado: 422). Body: ${errorText}`
          );
        })
        .catch(error => {
          // Se o erro foi lançado dentro do then acima, repropaga
          if (error.message.includes('BUG:')) {
            throw error;
          }
          console.warn(`⚠️ Nenhum erro detectado no network, verificando se chamado foi criado...`);
          return false;
        });

      // 3. Se não houve erro 422 nem outro erro, verificar se o chamado foi criado indevidamente
      console.warn(`⏳ Verificando mensagem de sucesso...`);
      const successHeading = page.getByRole('heading', { name: 'Chamado aberto com sucesso' });
      const isSuccessVisible = await successHeading.isVisible({ timeout: 5000 }).catch(() => false);

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (isSuccessVisible) {
        const ticketNumberElement = page.locator('[data-test-id="ticket-number"]');
        const createdTicketNumber = await ticketNumberElement.textContent().catch(() => 'N/A');
        console.error(`🐛 BUG CONFIRMADO! Chamado criado indevidamente!`);
        console.error(`📋 Número do chamado: ${createdTicketNumber}`);
        console.error(`📋 Status do agricultor: Análise final`);
        console.error(`📋 Agricultor testado: ${documentoTeste}`);

        throw new Error(
          `BUG: Blocking rule não funcionou! Chamado ${createdTicketNumber} foi criado com status "Análise final" (deveria retornar erro 422)`
        );
      }

      // Se chegou aqui, algo inesperado aconteceu
      console.error(`❌ Estado inesperado: sem erro 422, sem outro erro, sem mensagem de sucesso`);
      throw new Error(
        `Estado inesperado: Não foi possível validar se o chamado foi criado ou bloqueado (Agricultor: ${documentoTeste}, Status: Análise final)`
      );
    });
  });

  test('@blocking-rules - Agricultor com status "Aguardando pagamento" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Aguardando pagamento', 1, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Aguardando pagamento"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Aguardando pagamento'
      );
      console.warn('✅ Agricultor preparado com status: Aguardando pagamento');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const response422Promise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Configura listener para capturar qualquer outro erro (400, 500, etc)
      const anyErrorPromise = page.waitForResponse(
        response =>
          response.status() >= 400 &&
          response.status() !== 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Aguardando pagamento'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação (faz upload E clica em "Avançar", que CRIA o chamado)
      // Para blocking rules, deve retornar erro 422 aqui
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // VALIDAÇÃO EM CAMADAS:
      // 1. Tentar capturar erro 422 (blocking rule funcionando) - TESTE PASSA
      const error422Occurred = await response422Promise
        .then(response => {
          expect(response.status()).toBe(422);
          console.warn(`✅ Status 422 recebido (blocking rule funcionando)`);
          return true;
        })
        .catch(() => {
          console.warn(`⚠️ Erro 422 não ocorreu, verificando outros erros...`);
          return false;
        });

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (error422Occurred) {
        const errorBody = await response422Promise.then(r => r.json());
        expect(errorBody).toHaveProperty('blockingRules');
        console.warn(`✅ Campo 'blockingRules' presente na resposta`);
        console.warn(
          `✅ Teste PASSOU! Blocking rule funcionou corretamente para status: Aguardando pagamento`
        );
        return; // Teste passou, sai do step
      }

      // 2. Se não houve erro 422, verificar se houve outro erro (400, 500, etc)
      await anyErrorPromise
        .then(async response => {
          const status = response.status();
          let errorBody: Record<string, unknown> = {};
          let errorText = '';

          try {
            errorBody = await response.json();
            errorText = JSON.stringify(errorBody, null, 2);
          } catch {
            errorText = await response.text().catch(() => 'Não foi possível capturar o body');
          }

          console.error(`❌ Erro ${status} detectado no network (não é 422)`);
          console.error(`📋 Body do erro: ${errorText}`);
          console.error(`📋 Status do agricultor: Aguardando pagamento`);
          console.error(`📋 Agricultor testado: ${documentoTeste}`);

          throw new Error(
            `BUG: Erro ${status} retornado ao criar chamado (esperado: 422). Body: ${errorText}`
          );
        })
        .catch(error => {
          // Se o erro foi lançado dentro do then acima, repropaga
          if (error.message.includes('BUG:')) {
            throw error;
          }
          console.warn(`⚠️ Nenhum erro detectado no network, verificando se chamado foi criado...`);
          return false;
        });

      // 3. Se não houve erro 422 nem outro erro, verificar se o chamado foi criado indevidamente
      console.warn(`⏳ Verificando mensagem de sucesso...`);
      const successHeading = page.getByRole('heading', { name: 'Chamado aberto com sucesso' });
      const isSuccessVisible = await successHeading.isVisible({ timeout: 5000 }).catch(() => false);

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (isSuccessVisible) {
        const ticketNumberElement = page.locator('[data-test-id="ticket-number"]');
        const createdTicketNumber = await ticketNumberElement.textContent().catch(() => 'N/A');
        console.error(`🐛 BUG CONFIRMADO! Chamado criado indevidamente!`);
        console.error(`📋 Número do chamado: ${createdTicketNumber}`);
        console.error(`📋 Status do agricultor: Aguardando pagamento`);
        console.error(`📋 Agricultor testado: ${documentoTeste}`);

        throw new Error(
          `BUG: Blocking rule não funcionou! Chamado ${createdTicketNumber} foi criado com status "Aguardando pagamento" (deveria retornar erro 422)`
        );
      }

      // Se chegou aqui, algo inesperado aconteceu
      console.error(`❌ Estado inesperado: sem erro 422, sem outro erro, sem mensagem de sucesso`);
      throw new Error(
        `Estado inesperado: Não foi possível validar se o chamado foi criado ou bloqueado (Agricultor: ${documentoTeste}, Status: Aguardando pagamento)`
      );
    });
  });

  // eslint-disable-next-line playwright/no-skipped-test
  test.skip('@blocking-rules - Agricultor com status "Finalizado pendente regularização" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado pendente regularização',
      1,
      'createTicketSeed.spec.ts'
    );

    await test.step('Preparar agricultor com status "Finalizado pendente regularização"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Finalizado pendente regularização'
      );
      console.warn('✅ Agricultor preparado com status: Finalizado pendente regularização');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 60000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Finalizado pendente regularização'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // Tenta confirmar criação (deve retornar erro 422)
      await page.getByRole('button', { name: 'Criar chamado' }).click();

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido na criação do chamado (conforme esperado)`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));

      // Valida que a mensagem de erro está visível na tela
      const errorMessage = page.locator('text=/não é permitido criar chamado/i').first();
      await errorMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
        console.warn('⚠️ Mensagem de erro não encontrada na tela (mas erro 422 foi capturado)');
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado NÃO foi criado', async () => {
      console.warn(
        `✅ Teste completo! Criação de chamado bloqueada por blocking rules (status: Finalizado pendente regularização)`
      );
    });
  });

  // eslint-disable-next-line playwright/no-skipped-test
  test.skip('@blocking-rules - Agricultor com status "Finalizado regularizado" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Finalizado regularizado', 0, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Finalizado regularizado"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Finalizado regularizado'
      );
      console.warn('✅ Agricultor preparado com status: Finalizado regularizado');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 60000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Finalizado regularizado'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // Tenta confirmar criação (deve retornar erro 422)
      await page.getByRole('button', { name: 'Criar chamado' }).click();

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido na criação do chamado (conforme esperado)`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));

      // Valida que a mensagem de erro está visível na tela
      const errorMessage = page.locator('text=/não é permitido criar chamado/i').first();
      await errorMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
        console.warn('⚠️ Mensagem de erro não encontrada na tela (mas erro 422 foi capturado)');
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado NÃO foi criado', async () => {
      console.warn(
        `✅ Teste completo! Criação de chamado bloqueada por blocking rules (status: Finalizado regularizado)`
      );
    });
  });

  // eslint-disable-next-line playwright/no-skipped-test
  test.skip('@blocking-rules - Agricultor com status "Finalizado auditoria recusada" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado auditoria recusada',
      0,
      'createTicketSeed.spec.ts'
    );

    await test.step('Preparar agricultor com status "Finalizado auditoria recusada"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Finalizado auditoria recusada'
      );
      console.warn('✅ Agricultor preparado com status: Finalizado auditoria recusada');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 60000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Finalizado auditoria recusada'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // Tenta confirmar criação (deve retornar erro 422)
      await page.getByRole('button', { name: 'Criar chamado' }).click();

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido na criação do chamado (conforme esperado)`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));

      // Valida que a mensagem de erro está visível na tela
      const errorMessage = page.locator('text=/não é permitido criar chamado/i').first();
      await errorMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
        console.warn('⚠️ Mensagem de erro não encontrada na tela (mas erro 422 foi capturado)');
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado NÃO foi criado', async () => {
      console.warn(
        `✅ Teste completo! Criação de chamado bloqueada por blocking rules (status: Finalizado auditoria recusada)`
      );
    });
  });

  // eslint-disable-next-line playwright/no-skipped-test
  test.skip('@blocking-rules - Agricultor com status "Finalizado auditoria não realizada" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado auditoria não realizada',
      0,
      'createTicketSeed.spec.ts'
    );

    await test.step('Preparar agricultor com status "Finalizado auditoria não realizada"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Finalizado auditoria não realizada'
      );
      console.warn('✅ Agricultor preparado com status: Finalizado auditoria não realizada');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 60000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Finalizado auditoria não realizada'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // Tenta confirmar criação (deve retornar erro 422)
      await page.getByRole('button', { name: 'Criar chamado' }).click();

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido na criação do chamado (conforme esperado)`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));

      // Valida que a mensagem de erro está visível na tela
      const errorMessage = page.locator('text=/não é permitido criar chamado/i').first();
      await errorMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
        console.warn('⚠️ Mensagem de erro não encontrada na tela (mas erro 422 foi capturado)');
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado NÃO foi criado', async () => {
      console.warn(
        `✅ Teste completo! Criação de chamado bloqueada por blocking rules (status: Finalizado auditoria não realizada)`
      );
    });
  });

  // eslint-disable-next-line playwright/no-skipped-test
  test.skip('@blocking-rules - Agricultor com status "Finalizado não regularizado" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor(
      'Finalizado não regularizado',
      2,
      'createTicketSeed.spec.ts'
    );

    await test.step('Preparar agricultor com status "Finalizado não regularizado"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Finalizado não regularizado'
      );
      console.warn('✅ Agricultor preparado com status: Finalizado não regularizado');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const responsePromise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 60000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Finalizado não regularizado'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // Tenta confirmar criação (deve retornar erro 422)
      await page.getByRole('button', { name: 'Criar chamado' }).click();

      // Aguarda e valida a resposta de erro 422
      const errorResponse = await responsePromise;
      expect(errorResponse.status()).toBe(422);
      console.warn(`✅ Status 422 recebido na criação do chamado (conforme esperado)`);

      const errorBody = await errorResponse.json();
      expect(errorBody).toHaveProperty('blockingRules');
      console.warn(`✅ Campo 'blockingRules' presente na resposta`);
      console.warn('📋 Resposta completa do erro:', JSON.stringify(errorBody, null, 2));

      // Valida que a mensagem de erro está visível na tela
      const errorMessage = page.locator('text=/não é permitido criar chamado/i').first();
      await errorMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
        console.warn('⚠️ Mensagem de erro não encontrada na tela (mas erro 422 foi capturado)');
      });
    });

    // ========================================
    // VALIDAÇÃO FINAL
    // ========================================
    await test.step('Validar que o chamado NÃO foi criado', async () => {
      console.warn(
        `✅ Teste completo! Criação de chamado bloqueada por blocking rules (status: Finalizado não regularizado)`
      );
    });
  });

  test('@blocking-rules - Agricultor com status "Em monitoramento" não pode criar chamado', async ({
    page,
    request,
  }) => {
    const documentoTeste = getAgricultor('Em monitoramento', 1, 'createTicketSeed.spec.ts');

    await test.step('Preparar agricultor com status "Em monitoramento"', async () => {
      await CropMonitoringHelper.prepararAgricultorParaChamado(
        page,
        request,
        documentoTeste,
        ['2025/2026'],
        'Em monitoramento'
      );
      console.warn('✅ Agricultor preparado com status: Em monitoramento');
    });

    seedPage = new SeedReservedLegalPage(page);

    // ========================================
    // ETAPA 1: Abrir novo chamado
    // ========================================
    await test.step('Abrir novo chamado de Semente reservada legal', async () => {
      await seedPage.abrirNovoChamadoSementeReservadaLegal();
    });

    // ========================================
    // ETAPA 2: Tentar criar chamado (deve bloquear na criação)
    // ========================================
    await test.step('Tentar criar chamado e validar erro 422 na criação', async () => {
      // Configura listener ANTES de buscar o agricultor para capturar o erro 422
      const response422Promise = page.waitForResponse(
        response =>
          response.status() === 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Configura listener para capturar qualquer outro erro (400, 500, etc)
      const anyErrorPromise = page.waitForResponse(
        response =>
          response.status() >= 400 &&
          response.status() !== 422 &&
          response.url().includes('ticket') &&
          response.request().method() === 'POST',
        { timeout: 15000 }
      );

      // Busca e verifica agricultor
      await seedPage.buscarEVerificarAgricultor(documentoTeste);

      // Preenche dados de localização
      await seedPage.preencherDadosLocalizacao(
        'ACRE',
        'ACRELANDIA',
        'Teste automatizado - Blocking rules: Em monitoramento'
      );

      // Adiciona informações das sementes
      await seedPage.adicionarInformacoesSementes(
        gerarNumeroNF(),
        'OUTRAS',
        'Outros I2X',
        '700,000'
      );

      // Adiciona documentação (faz upload E clica em "Avançar", que CRIA o chamado)
      // Para blocking rules, deve retornar erro 422 aqui
      await seedPage.adicionarDocumentacao(
        'Anexo XXXIII emitido pelo',
        'test-files/documents/Arquivo de teste.pdf'
      );

      // VALIDAÇÃO EM CAMADAS:
      // 1. Tentar capturar erro 422 (blocking rule funcionando) - TESTE PASSA
      const error422Occurred = await response422Promise
        .then(response => {
          expect(response.status()).toBe(422);
          console.warn(`✅ Status 422 recebido (blocking rule funcionando)`);
          return true;
        })
        .catch(() => {
          console.warn(`⚠️ Erro 422 não ocorreu, verificando outros erros...`);
          return false;
        });

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (error422Occurred) {
        const errorBody = await response422Promise.then(r => r.json());
        expect(errorBody).toHaveProperty('blockingRules');
        console.warn(`✅ Campo 'blockingRules' presente na resposta`);
        console.warn(
          `✅ Teste PASSOU! Blocking rule funcionou corretamente para status: Em monitoramento`
        );
        return; // Teste passou, sai do step
      }

      // 2. Se não houve erro 422, verificar se houve outro erro (400, 500, etc)
      await anyErrorPromise
        .then(async response => {
          const status = response.status();
          let errorBody: Record<string, unknown> = {};
          let errorText = '';

          try {
            errorBody = await response.json();
            errorText = JSON.stringify(errorBody, null, 2);
          } catch {
            errorText = await response.text().catch(() => 'Não foi possível capturar o body');
          }

          console.error(`❌ Erro ${status} detectado no network (não é 422)`);
          console.error(`📋 Body do erro: ${errorText}`);
          console.error(`📋 Status do agricultor: Em monitoramento`);
          console.error(`📋 Agricultor testado: ${documentoTeste}`);

          throw new Error(
            `BUG: Erro ${status} retornado ao criar chamado (esperado: 422). Body: ${errorText}`
          );
        })
        .catch(error => {
          // Se o erro foi lançado dentro do then acima, repropaga
          if (error.message.includes('BUG:')) {
            throw error;
          }
          console.warn(`⚠️ Nenhum erro detectado no network, verificando se chamado foi criado...`);
          return false;
        });

      // 3. Se não houve erro 422 nem outro erro, verificar se o chamado foi criado indevidamente
      console.warn(`⏳ Verificando mensagem de sucesso...`);
      const successHeading = page.getByRole('heading', { name: 'Chamado aberto com sucesso' });
      const isSuccessVisible = await successHeading.isVisible({ timeout: 5000 }).catch(() => false);

      // eslint-disable-next-line playwright/no-conditional-in-test
      if (isSuccessVisible) {
        const ticketNumberElement = page.locator('[data-test-id="ticket-number"]');
        const createdTicketNumber = await ticketNumberElement.textContent().catch(() => 'N/A');
        console.error(`🐛 BUG CONFIRMADO! Chamado criado indevidamente!`);
        console.error(`📋 Número do chamado: ${createdTicketNumber}`);
        console.error(`📋 Status do agricultor: Em monitoramento`);
        console.error(`📋 Agricultor testado: ${documentoTeste}`);

        throw new Error(
          `BUG: Blocking rule não funcionou! Chamado ${createdTicketNumber} foi criado com status "Em monitoramento" (deveria retornar erro 422)`
        );
      }

      // Se chegou aqui, algo inesperado aconteceu
      console.error(`❌ Estado inesperado: sem erro 422, sem outro erro, sem mensagem de sucesso`);
      throw new Error(
        `Estado inesperado: Não foi possível validar se o chamado foi criado ou bloqueado (Agricultor: ${documentoTeste}, Status: Em monitoramento)`
      );
    });
  });
});
