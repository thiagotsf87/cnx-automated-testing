import { test, expect } from '../../../support/fixtures/auth.fixture';
import { assertEnvVars } from '@/support/utils/env';
import { CropMonitoringHelper } from '@/support/services/crop-monitoring.helper';
import { APIRequestContext } from '@playwright/test';

assertEnvVars(
  [
    'AGRICULTOR_TESTE_1',
    'AGRICULTOR_TESTE_2',
    'AGRICULTOR_TESTE_3',
    'AGRICULTOR_TESTE_4',
    'AGRICULTOR_TESTE_5',
    'AGRICULTOR_TESTE_6',
    'AGRICULTOR_TESTE_7',
    'AGRICULTOR_TESTE_8',
    'AGRICULTOR_TESTE_9',
    'AGRICULTOR_TESTE_10',
    'AGRICULTOR_TESTE_11',
    'AGRICULTOR_TESTE_12',
    'ADMIN_CPF',
    'ADMIN_PASSWORD',
    'API_BASE_URL',
  ],
  'createTicketApi.spec.ts'
);

const AGRICULTOR_1 = process.env.AGRICULTOR_TESTE_1 as string;
const AGRICULTOR_2 = process.env.AGRICULTOR_TESTE_2 as string;
const AGRICULTOR_3 = process.env.AGRICULTOR_TESTE_3 as string;
const AGRICULTOR_4 = process.env.AGRICULTOR_TESTE_4 as string;
const AGRICULTOR_5 = process.env.AGRICULTOR_TESTE_5 as string;
const AGRICULTOR_6 = process.env.AGRICULTOR_TESTE_6 as string;
const AGRICULTOR_7 = process.env.AGRICULTOR_TESTE_7 as string;
const AGRICULTOR_8 = process.env.AGRICULTOR_TESTE_8 as string;
const AGRICULTOR_9 = process.env.AGRICULTOR_TESTE_9 as string;
const AGRICULTOR_10 = process.env.AGRICULTOR_TESTE_10 as string;
const AGRICULTOR_11 = process.env.AGRICULTOR_TESTE_11 as string;
const AGRICULTOR_12 = process.env.AGRICULTOR_TESTE_12 as string;
const API_BASE_URL = process.env.API_BASE_URL as string;

test.describe('Testes de criação de chamado por backend', () => {
  test.describe('Cenários de sucesso (Happy Path)', () => {
    test('Deve criar chamado com 1 agricultor via API', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara o agricultor para criar chamado
      await CropMonitoringHelper.prepararAgricultoresViaAPI(request, [AGRICULTOR_1], ['2025/2026']);

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_1,
            name: 'Agricultor Teste 1',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654322',
              contactEmail: 'agricultor.teste1@yopmail.com',
            },
          ],
        },
      };

      // Act: Cria o chamado via API
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Valida a resposta
      expect(response.status()).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toBeDefined();
      expect(responseBody.id || responseBody.ticketId || responseBody.chamadoId).toBeDefined();
    });

    test('Deve criar chamado com 2 agricultores via API', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara os 2 agricultores para criar chamado
      await CropMonitoringHelper.prepararAgricultoresViaAPI(
        request,
        [AGRICULTOR_2, AGRICULTOR_3],
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_2,
            name: 'Agricultor Teste 2',
          },
          {
            document: AGRICULTOR_3,
            name: 'Agricultor Teste 3',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'SP',
          growerGroupHarvestArea: {
            potentialArea: 120000,
            '2025/2026': 60000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_2,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11999887766',
            },
            {
              growerDocument: AGRICULTOR_2,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11999887767',
              contactEmail: 'agricultor.teste2@yopmail.com',
            },
            {
              growerDocument: AGRICULTOR_3,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11988776655',
            },
            {
              growerDocument: AGRICULTOR_3,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11988776656',
              contactEmail: 'agricultor.teste3@yopmail.com',
            },
          ],
        },
      };

      // Act: Cria o chamado via API
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Valida a resposta
      expect(response.status()).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toBeDefined();
      expect(responseBody.id || responseBody.ticketId || responseBody.chamadoId).toBeDefined();
    });

    test('Deve criar chamado com 3 agricultores via API', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara os 3 agricultores para criar chamado
      await CropMonitoringHelper.prepararAgricultoresViaAPI(
        request,
        [AGRICULTOR_1, AGRICULTOR_2, AGRICULTOR_3],
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_1,
            name: 'Agricultor Teste 1',
          },
          {
            document: AGRICULTOR_2,
            name: 'Agricultor Teste 2',
          },
          {
            document: AGRICULTOR_3,
            name: 'Agricultor Teste 3',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'MG',
          growerGroupHarvestArea: {
            potentialArea: 200000,
            '2025/2026': 100000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11911111111',
            },
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11911111112',
              contactEmail: 'agricultor.teste1@yopmail.com',
            },
            {
              growerDocument: AGRICULTOR_2,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11922222221',
            },
            {
              growerDocument: AGRICULTOR_2,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11922222222',
              contactEmail: 'agricultor.teste2@yopmail.com',
            },
            {
              growerDocument: AGRICULTOR_3,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11933333331',
            },
            {
              growerDocument: AGRICULTOR_3,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11933333332',
              contactEmail: 'agricultor.teste3@yopmail.com',
            },
          ],
        },
      };

      // Act: Cria o chamado via API
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Valida a resposta
      expect(response.status()).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toBeDefined();
      expect(responseBody.id || responseBody.ticketId || responseBody.chamadoId).toBeDefined();

      // Valida que os 3 agricultores foram incluídos
      expect(responseBody.growers).toBeDefined();
      expect(responseBody.growers.length).toBe(3);
    });
  });

  test.describe('Validação de campos obrigatórios', () => {
    test('Deve retornar erro 400 ao criar chamado sem growers', async ({
      authenticatedRequest,
    }) => {
      // Arrange: Dados sem agricultores
      const chamadoData = {
        growers: [],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado sem agricultores
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro 400
      expect(response.status()).toBe(400);
    });

    test('Deve retornar erro 400 ao criar chamado sem cropMonitoring', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor
      await CropMonitoringHelper.prepararAgricultoresViaAPI(request, [AGRICULTOR_4], ['2025/2026']);

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_4,
            name: 'Agricultor Teste 4',
          },
        ],
      };

      // Act: Tenta criar sem cropMonitoring
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro 400
      expect(response.status()).toBe(400);
    });

    test('Deve retornar erro ao criar chamado com CPF inválido', async ({
      authenticatedRequest,
    }) => {
      // Arrange: Dados com CPF inválido
      const chamadoData = {
        growers: [
          {
            document: '00000000000',
            name: 'CPF Inválido',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: '00000000000',
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar com CPF inválido
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro 400, 422 ou 500
      expect([400, 422, 404, 500]).toContain(response.status());
    });
  });

  test.describe('Segurança e autorização', () => {
    test('Deve retornar erro 401 ao criar chamado sem token', async ({
      request,
    }: {
      request: APIRequestContext;
    }) => {
      // Arrange: Dados válidos mas sem autenticação
      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_1,
            name: 'Agricultor Teste',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar sem token
      const response = await request.post(`${API_BASE_URL}/ticket/crop-monitoring`, {
        headers: {
          'Content-Type': 'application/json',
        },
        data: chamadoData,
      });

      // Assert: Deve retornar 401
      expect(response.status()).toBe(401);
    });

    test('Deve retornar erro 403 ao criar chamado com token inválido', async ({
      request,
    }: {
      request: APIRequestContext;
    }) => {
      // Arrange: Dados válidos mas com token inválido
      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_1,
            name: 'Agricultor Teste',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_1,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar com token inválido
      const response = await request.post(`${API_BASE_URL}/ticket/crop-monitoring`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token_invalido_ou_expirado',
        },
        data: chamadoData,
      });

      // Assert: Deve retornar 403
      expect(response.status()).toBe(403);
    });
  });

  test.describe('Regras de negócio - Status que NÃO permitem criar chamado', () => {
    test('Não deve criar chamado com agricultor no status "Definindo auditor"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Definindo auditor"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_5],
        'Definindo auditor',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_5,
            name: 'Agricultor Teste 5',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_5,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain('Definindo auditor');
    });

    test('Não deve criar chamado com agricultor no status "Em agendamento"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Em agendamento"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_6],
        'Em agendamento',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_6,
            name: 'Agricultor Teste 6',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_6,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain('Em agendamento');
    });

    test('Não deve criar chamado com agricultor no status "Agendado"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Agendado"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_7],
        'Agendado',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_7,
            name: 'Agricultor Teste 7',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_7,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain('Agendado');
    });

    test('Não deve criar chamado com agricultor no status "Em monitoramento"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Em monitoramento"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_8],
        'Em monitoramento',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_8,
            name: 'Agricultor Teste 8',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_8,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain('Em monitoramento');
    });

    test('Não deve criar chamado com agricultor no status "Em Análise Backoffice"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara AGRICULTOR_9 com status "Em Análise Backoffice"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_9], // ← Agricultor preparado aqui
        'Em Análise Backoffice',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_9, // ← MESMO Agricultor usado aqui
            name: 'Agricultor Teste 9',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_9,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado com AGRICULTOR_9
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain(
        'Em Análise Backoffice'
      );
    });

    test('Não deve criar chamado com agricultor no status "Análise final"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Análise final"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_10],
        'Análise final',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_10,
            name: 'Agricultor Teste 10',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_10,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain('Análise final');
    });

    test('Não deve criar chamado com agricultor no status "Aguardando pagamento"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Aguardando pagamento"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_11],
        'Aguardando pagamento',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_11,
            name: 'Agricultor Teste 11',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_11,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain(
        'Aguardando pagamento'
      );
    });

    test('Não deve criar chamado com agricultor no status "Pendente de regularização"', async ({
      authenticatedRequest,
      request,
    }) => {
      // Arrange: Prepara agricultor com status "Pendente de regularização"
      await CropMonitoringHelper.prepararAgricultoresComStatus(
        request,
        [AGRICULTOR_12],
        'Pendente de regularização',
        ['2025/2026']
      );

      const chamadoData = {
        growers: [
          {
            document: AGRICULTOR_12,
            name: 'Agricultor Teste 12',
          },
        ],
        cropMonitoring: {
          auditJustification: 'OTHERS',
          uf: 'CE',
          growerGroupHarvestArea: {
            potentialArea: 50000,
            '2025/2026': 25000,
          },
          preferredContacts: [
            {
              growerDocument: AGRICULTOR_12,
              contactType: 'PROPRIO',
              contactRole: '',
              contactName: '',
              contactPhone: '11987654321',
            },
          ],
        },
      };

      // Act: Tenta criar chamado
      const response = await authenticatedRequest.context.post('/ticket/crop-monitoring', {
        data: chamadoData,
      });

      // Assert: Deve retornar erro de validação (não deve permitir criar chamado)
      expect([400, 422, 409]).toContain(response.status());

      const responseBody = await response.json();
      expect(responseBody.message || responseBody.details?.message).toContain(
        'Pendente de regularização'
      );
    });
  });
});
