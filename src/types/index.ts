/** Registro de remuneração de um servidor público */
export interface Servidor {
  id: string
  nome: string
  cpf: string
  cargo: string
  /** Cargo comum entre tribunais (objetivo f) — a equivalência é por tribunal + cargo publicado */
  cargo_padronizado: string | null
  grupo_cargo: GrupoCargo | null
  orgao: string
  estado: string
  /** Matrícula do servidor — null para estados sem matrícula (ex: RS) */
  matricula: string | null
  /** Indica se há histórico mensal disponível para este servidor */
  tem_historico: boolean
  /** Remuneração bruta (salário base + gratificações) */
  remuneracao_bruta: number
  /** Total de descontos (INSS, IR, etc.) */
  descontos: number
  /** Benefícios (auxílios, etc.) */
  beneficios: number
  /** Remuneração líquida final */
  remuneracao_liquida: number
  competencia: string // "YYYY-MM"
}

/** Resumo agregado por estado */
export interface ResumoEstado {
  estado: string
  total_servidores: number
  media_bruta: number
  media_liquida: number
  media_descontos: number
  media_beneficios: number
}

/** Resumo agregado por cargo */
export interface ResumoCargo {
  cargo: string
  total_servidores: number
  media_bruta: number
  media_liquida: number
  media_descontos: number
  media_beneficios: number
}

/** Item do histórico mensal de um servidor */
export interface ServidorHistoricoItem {
  competencia: string
  remuneracao_bruta: number
  descontos: number
  beneficios: number
  remuneracao_liquida: number
}

/** Ponto de tendência nacional (histórico do overview) */
export interface TrendNacional {
  competencia: string
  media_bruta: number
  media_liquida: number
  media_descontos: number
}

/** Cargo disponível no banco */
export interface Cargo {
  id: number
  descricao: string
}

/** KPIs do overview */
export interface OverviewKPIs {
  total_servidores: number
  media_nacional_bruta: number
  media_nacional_liquida: number
  total_folha: number
  variacao_mes: number | null // percentual — null quando não há mês anterior para comparar
}

/** Parâmetros de paginação para API */
export interface PaginationParams {
  page: number
  page_size: number
}

/** Parâmetros de filtro para servidores */
export interface ServidorFiltros {
  nome?: string
  cargo?: string
  cargo_padronizado?: string
  grupo_cargo?: string
  estado?: string
  orgao?: string
  competencia?: string
}

/** Grupos dos cargos padronizados (ver GRUPOS_CARGO em lib/constants) */
export type GrupoCargo =
  | "membro"
  | "controle_externo"
  | "comissionado"
  | "apoio"
  | "cedido"
  | "inativo"
  | "pensionista"
  | "estagiario"
  | "nao_informado"

/** Cargo padronizado: GET /cargos/padronizados */
export interface CargoPadronizado {
  cargo_padronizado: string
  grupo_cargo: GrupoCargo
}

/** Resumo por cargo padronizado: GET /cargos/padronizados/resumo */
export interface ResumoCargoPadronizado extends CargoPadronizado {
  total_tribunais: number
  /** Servidores distintos (tribunal + matrícula) */
  total_servidores: number
  /** Registros servidor × mês */
  total_registros: number
  media_bruta: number
  media_salario_base: number
  media_liquida: number
  media_descontos: number
  media_beneficios: number
}

/** Métricas com média e mediana na comparação entre tribunais */
export type MetricaCargo = "bruta" | "salario_base" | "beneficios" | "liquida"
export type EstatisticaCargo = "media" | "mediana"

/** Um tribunal × ano na comparação: GET /cargos/padronizados/{cargo}/estados/resumo */
export type ComparacaoCargoItem = {
  estado: string
  ano: number
  total_registros: number
  total_servidores: number
} & Record<`${EstatisticaCargo}_${MetricaCargo}`, number | null>

/** Resposta paginada genérica da API */
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

