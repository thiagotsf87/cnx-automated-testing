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
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_1,
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_2,
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_3,
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_4,
    process.env.AGRICULTOR_FINALIZADO_NAO_REGULARIZADO_5,
  ],
  'Definindo auditor': [
    process.env.AGRICULTOR_DEFININDO_AUDITOR_1,
    process.env.AGRICULTOR_DEFININDO_AUDITOR_2,
    process.env.AGRICULTOR_DEFININDO_AUDITOR_3,
    process.env.AGRICULTOR_DEFININDO_AUDITOR_4,
    process.env.AGRICULTOR_DEFININDO_AUDITOR_5,
  ],
  'Em agendamento': [
    process.env.AGRICULTOR_EM_AGENDAMENTO_1,
    process.env.AGRICULTOR_EM_AGENDAMENTO_2,
    process.env.AGRICULTOR_EM_AGENDAMENTO_3,
    process.env.AGRICULTOR_EM_AGENDAMENTO_4,
    process.env.AGRICULTOR_EM_AGENDAMENTO_5,
  ],
  Agendado: [
    process.env.AGRICULTOR_AGENDADO_1,
    process.env.AGRICULTOR_AGENDADO_2,
    process.env.AGRICULTOR_AGENDADO_3,
    process.env.AGRICULTOR_AGENDADO_4,
    process.env.AGRICULTOR_AGENDADO_5,
  ],
  'Em monitoramento': [
    process.env.AGRICULTOR_EM_MONITORAMENTO_1,
    process.env.AGRICULTOR_EM_MONITORAMENTO_2,
    process.env.AGRICULTOR_EM_MONITORAMENTO_3,
    process.env.AGRICULTOR_EM_MONITORAMENTO_4,
    process.env.AGRICULTOR_EM_MONITORAMENTO_5,
  ],
  'Em Análise Backoffice': [
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_1,
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_2,
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_3,
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_4,
    process.env.AGRICULTOR_EM_ANALISE_BACKOFFICE_5,
  ],
  'Análise final': [
    process.env.AGRICULTOR_AVALIACAO_FINAL_1,
    process.env.AGRICULTOR_AVALIACAO_FINAL_2,
    process.env.AGRICULTOR_AVALIACAO_FINAL_3,
    process.env.AGRICULTOR_AVALIACAO_FINAL_4,
    process.env.AGRICULTOR_AVALIACAO_FINAL_5,
  ],
  'Aguardando pagamento': [
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_1,
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_2,
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_3,
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_4,
    process.env.AGRICULTOR_AGUARDANDO_PAGAMENTO_5,
  ],
  'Finalizado regularizado': [
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_1,
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_2,
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_3,
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_4,
    process.env.AGRICULTOR_FINALIZADO_REGULARIZADO_5,
  ],
  'Finalizado pendente regularização': [
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_1,
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_2,
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_3,
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_4,
    process.env.AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO_5,
  ],
  'Finalizado auditoria recusada': [
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_1,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_2,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_3,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_4,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA_5,
  ],
  'Finalizado auditoria não realizada': [
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_1,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_2,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_3,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_4,
    process.env.AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA_5,
  ],
} as const;

export type StatusAgricultor = keyof typeof AGRICULTORES_POOL;

/**
 * Valida que um agricultor do pool está definido e não é vazio.
 * Lança um erro com mensagem clara se o agricultor não estiver configurado.
 *
 * @param status - Status do agricultor no pool
 * @param index - Índice do agricultor no array (0-4)
 * @param testFile - Nome do arquivo de teste (para mensagem de erro mais clara)
 * @throws Error se o agricultor não estiver definido ou for vazio
 */
export function assertAgricultorDefined(
  status: StatusAgricultor,
  index: number,
  testFile: string
): void {
  const agricultor = AGRICULTORES_POOL[status][index];

  if (!agricultor || agricultor.trim() === '') {
    const envVarName = getEnvVarName(status, index);
    throw new Error(
      `❌ Agricultor não configurado em ${testFile}!\n` +
        `   Status: "${status}"\n` +
        `   Índice: ${index}\n` +
        `   Variável de ambiente necessária: ${envVarName}\n\n` +
        `   Por favor, configure a variável de ambiente ${envVarName} com um CPF válido.`
    );
  }
}

/**
 * Retorna o nome da variável de ambiente para um agricultor específico.
 * Útil para mensagens de erro e debugging.
 */
function getEnvVarName(status: StatusAgricultor, index: number): string {
  const statusMap: Record<StatusAgricultor, string> = {
    'Finalizado não regularizado': 'AGRICULTOR_FINALIZADO_NAO_REGULARIZADO',
    'Definindo auditor': 'AGRICULTOR_DEFININDO_AUDITOR',
    'Em agendamento': 'AGRICULTOR_EM_AGENDAMENTO',
    Agendado: 'AGRICULTOR_AGENDADO',
    'Em monitoramento': 'AGRICULTOR_EM_MONITORAMENTO',
    'Em Análise Backoffice': 'AGRICULTOR_EM_ANALISE_BACKOFFICE',
    'Análise final': 'AGRICULTOR_AVALIACAO_FINAL',
    'Aguardando pagamento': 'AGRICULTOR_AGUARDANDO_PAGAMENTO',
    'Finalizado regularizado': 'AGRICULTOR_FINALIZADO_REGULARIZADO',
    'Finalizado pendente regularização': 'AGRICULTOR_FINALIZADO_PENDENTE_REGULARIZACAO',
    'Finalizado auditoria recusada': 'AGRICULTOR_FINALIZADO_AUDITORIA_RECUSADA',
    'Finalizado auditoria não realizada': 'AGRICULTOR_FINALIZADO_AUDITORIA_NAO_REALIZADA',
  };

  return `${statusMap[status]}_${index + 1}`;
}

/**
 * Retorna um agricultor do pool após validar que está definido.
 * Wrapper conveniente que combina acesso ao pool + validação.
 *
 * @param status - Status do agricultor no pool
 * @param index - Índice do agricultor no array (0-4)
 * @param testFile - Nome do arquivo de teste
 * @returns O documento (CPF) do agricultor
 */
export function getAgricultor(status: StatusAgricultor, index: number, testFile: string): string {
  assertAgricultorDefined(status, index, testFile);
  return AGRICULTORES_POOL[status][index] as string;
}
