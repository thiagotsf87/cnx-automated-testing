import { test, expect } from '../../../support/fixtures/auth.fixture';
import { assertEnvVars } from '@/support/utils/env';
import { APIRequestContext } from '@playwright/test';

assertEnvVars(['API_BASE_URL', 'TEST_DOCUMENT'], 'cropMonitoringParticipations.spec.ts');

const API_BASE_URL = process.env.API_BASE_URL as string;
const TEST_DOCUMENT = process.env.TEST_DOCUMENT as string;

test.describe('API - Crop Monitoring Participations', () => {
  test('Deve atualizar participacoes de monitoramento de lavoura', async ({
    authenticatedRequest,
  }) => {
    const testData = {
      document: TEST_DOCUMENT,
      harvestCodesParticipations: ['2025/2026'],
      currentStatus: 'Finalizado não regularizado',
    };

    const response = await authenticatedRequest.context.put(
      '/user/crop-monitoring-participations',
      { data: testData }
    );

    console.warn('Status recebido:', response.status());

    expect(response.status()).toBe(200);

    const responseBody = await response.json();
    console.warn('Resposta:', JSON.stringify(responseBody, null, 2));

    expect(responseBody).toBeDefined();
  });

  test('Deve validar resposta com documento invalido', async ({ authenticatedRequest }) => {
    const response = await authenticatedRequest.context.put(
      '/user/crop-monitoring-participations',
      {
        data: {
          document: '00000000000',
          harvestCodesParticipations: ['2025/2026'],
          currentStatus: 'Finalizado não regularizado',
        },
      }
    );

    console.warn('Status para documento invalido:', response.status());

    expect([400, 422, 404]).toContain(response.status());
  });

  test('Deve retornar 403 com token invalido', async ({
    request,
  }: {
    request: APIRequestContext;
  }) => {
    const response = await request.put(`${API_BASE_URL}/user/crop-monitoring-participations`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token_invalido_ou_expirado',
      },
      data: {
        document: '23032157064',
        harvestCodesParticipations: ['2025/2026'],
        currentStatus: 'Finalizado não regularizado',
      },
    });

    expect(response.status()).toBe(403);
  });

  test('Deve retornar 401 sem token de autorizacao', async ({
    request,
  }: {
    request: APIRequestContext;
  }) => {
    const response = await request.put(`${API_BASE_URL}/user/crop-monitoring-participations`, {
      headers: {
        'Content-Type': 'application/json',
      },
      data: {
        document: '77726992042',
        harvestCodesParticipations: ['2025/2026'],
        currentStatus: 'Finalizado não regularizado',
      },
    });

    expect(response.status()).toBe(401);
  });
});
