/**
 * Pools de agricultores organizados por status
 *
 * Cada teste deve usar um índice diferente do array para evitar conflitos em testes paralelos.
 * Exemplo:
 *   Teste 1 → AGRICULTORES_POOL['Finalizado não regularizado'][0]
 *   Teste 2 → AGRICULTORES_POOL['Finalizado não regularizado'][1]
 *   Teste 3 → AGRICULTORES_POOL['Finalizado não regularizado'][2]
 */

export const AGRICULTORES_POOL = {
  'Finalizado não regularizado': [
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_1 || '',
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_2 || '',
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_3 || '',
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_4 || '',
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_5 || '',
  ],
  'Definindo auditor': [
    process.env.AGRICULTOR_DEFININDO_AUDITOR_1 || '',
    process.env.AGRICULTOR_DEFININDO_AUDITOR_2 || '',
    process.env.AGRICULTOR_DEFININDO_AUDITOR_3 || '',
    process.env.AGRICULTOR_DEFININDO_AUDITOR_4 || '',
    process.env.AGRICULTOR_DEFININDO_AUDITOR_5 || '',
  ],
  'Em agendamento': [
    process.env.AGRICULTOR_EM_AGENDAMENTO_1 || '',
    process.env.AGRICULTOR_EM_AGENDAMENTO_2 || '',
    process.env.AGRICULTOR_EM_AGENDAMENTO_3 || '',
    process.env.AGRICULTOR_EM_AGENDAMENTO_4 || '',
    process.env.AGRICULTOR_EM_AGENDAMENTO_5 || '',
  ],
  Agendado: [
    process.env.AGRICULTOR_AGENDADO_1 || '',
    process.env.AGRICULTOR_AGENDADO_2 || '',
    process.env.AGRICULTOR_AGENDADO_3 || '',
    process.env.AGRICULTOR_AGENDADO_4 || '',
    process.env.AGRICULTOR_AGENDADO_5 || '',
  ],
  'Em monitoramento': [
    process.env.AGRICULTOR_EM_MONITORAMENTO_1 || '',
    process.env.AGRICULTOR_EM_MONITORAMENTO_2 || '',
    process.env.AGRICULTOR_EM_MONITORAMENTO_3 || '',
    process.env.AGRICULTOR_EM_MONITORAMENTO_4 || '',
    process.env.AGRICULTOR_EM_MONITORAMENTO_5 || '',
  ],
  'Em Análise Backoffice': [
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_1 || '',
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_2 || '',
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_3 || '',
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_4 || '',
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_5 || '',
  ],
  'Análise final': [
    process.env.AGRICULTOR_AVALIACAO_FINAL_1 || '',
    process.env.AGRICULTOR_AVALIACAO_FINAL_2 || '',
    process.env.AGRICULTOR_AVALIACAO_FINAL_3 || '',
    process.env.AGRICULTOR_AVALIACAO_FINAL_4 || '',
    process.env.AGRICULTOR_AVALIACAO_FINAL_5 || '',
  ],
  'Aguardando pagamento': [
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_1 || '',
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_2 || '',
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_3 || '',
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_4 || '',
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_5 || '',
  ],
  'Finalizado regularizado': [
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_1 || '',
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_2 || '',
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_3 || '',
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_4 || '',
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_5 || '',
  ],
  'Finalizado pendente regularização': [
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_1 || '',
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_2 || '',
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_3 || '',
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_4 || '',
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_5 || '',
  ],
  'Finalizado auditoria recusada': [
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_1 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_2 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_3 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_4 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_5 || '',
  ],
  'Finalizado auditoria não realizada': [
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_1 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_2 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_3 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_4 || '',
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_5 || '',
  ],
} as const;

export type StatusAgricultor = keyof typeof AGRICULTORES_POOL;
