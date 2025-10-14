import { test, expect } from '@playwright/test';
import { assertEnvVars } from '@/support/utils/env';
import { CropMonitoringHelper } from '../../../support/services/crop-monitoring.helper';
import { CropMonitoringPage } from '../../../pages/crop-monitoring-pages/CropMonitoringPages';

const requiredAgricultorEnvs = ['AGRICULTOR_TESTE_1', 'AGRICULTOR_TESTE_2', 'AGRICULTOR_TESTE_3'];
assertEnvVars(requiredAgricultorEnvs, 'createTicket.spec.ts');

const agricultores = {
  teste1: process.env.AGRICULTOR_TESTE_1 as string,
  teste2: process.env.AGRICULTOR_TESTE_2 as string,
  teste3: process.env.AGRICULTOR_TESTE_3 as string,
};

test.describe('Testes de Criacao de Chamado', () => {
  test('Criar chamado: Monitoramento de Lavoura - Metodo detalhado', async ({ page, request }) => {
    const documentoTeste = agricultores.teste1;

    // Prepara agricultor - ja garante que esta em meus-chamados
    await CropMonitoringHelper.prepararAgricultorParaChamado(page, request, documentoTeste);

    // Opcional: validacao extra para garantir contexto correto
    await CropMonitoringHelper.validarEstaNaPaginaMeusChamados(page);

    const cropPage = new CropMonitoringPage(page);

    await cropPage.abrirNovoChamado();
    await cropPage.selecionarMonitoramentoDeLavoura();
    await cropPage.buscarESelecionarAgricultor(documentoTeste);
    await cropPage.irParaSelecaoDeDados();

    await cropPage.preencherDadosLavoura({
      uf: 'DF',
      motivo: 'Necessidade de regularização',
      areaPotencial: '120000',
      areaHistorica: '100000',
    });

    await cropPage.irParaInclusaoDeContato();

    await cropPage.preencherDadosContato({
      tipo: 'Próprio',
      telefone: '(51) 9876-78767',
      email: 'teste1@teste.com',
    });

    await cropPage.irParaConferirInformacoes();
    await cropPage.confirmarCriacaoDoChamado();
    await expect(page.getByText('Chamado de monitoramento de')).toBeVisible();
  });

  test('Criar chamado: Monitoramento de Lavoura - Metodo simplificado', async ({
    page,
    request,
  }) => {
    const documentoTeste = agricultores.teste2;

    // Prepara agricultor - ja garante que esta em meus-chamados
    await CropMonitoringHelper.prepararAgricultorParaChamado(page, request, documentoTeste);

    const cropPage = new CropMonitoringPage(page);

    await cropPage.criarChamadoMonitoramento({
      documento: documentoTeste,
      uf: 'SP',
      motivo: 'Necessidade de regularização',
      areaPotencial: '80000',
      areaHistorica: '75000',
      tipoContato: 'Próprio',
      telefone: '(11) 98765-4321',
      email: 'teste2@teste.com',
    });

    await expect(page.getByText('Chamado de monitoramento de')).toBeVisible();
  });

  test('Criar chamado: Com dados diferentes', async ({ page, request }) => {
    const documentoTeste = agricultores.teste3;

    // Prepara agricultor - ja garante que esta em meus-chamados
    await CropMonitoringHelper.prepararAgricultorParaChamado(page, request, documentoTeste);

    const cropPage = new CropMonitoringPage(page);

    await cropPage.criarChamadoMonitoramento({
      documento: documentoTeste,
      uf: 'RS',
      motivo: 'Necessidade de regularização',
      areaPotencial: '50000',
      areaHistorica: '45000',
      tipoContato: 'Próprio',
      telefone: '(51) 99999-8888',
      email: 'teste3@teste.com',
    });

    await expect(page.getByText('Chamado de monitoramento de')).toBeVisible();
  });
});
