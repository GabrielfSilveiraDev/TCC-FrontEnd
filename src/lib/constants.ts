import type { GrupoCargo } from "@/types"

/**
 * Estados disponíveis no banco de dados do backend.
 * O banco atual contém dados apenas para esses 6 estados.
 * Atualizar esta lista conforme o backend for expandido.
 */
export const ESTADOS_BR = [
  { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PR", nome: "Paraná" },
  { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" },
]

export const PAGE_SIZES = [10, 25, 50, 100]

/** Grupos dos cargos padronizados, na ordem de exibição (mesma ordem da API) */
export const GRUPOS_CARGO: { value: GrupoCargo; label: string }[] = [
  { value: "membro", label: "Membros" },
  { value: "controle_externo", label: "Controle externo" },
  { value: "comissionado", label: "Comissionados" },
  { value: "apoio", label: "Apoio" },
  { value: "cedido", label: "Cedidos" },
  { value: "inativo", label: "Inativos" },
  { value: "pensionista", label: "Pensionistas" },
  { value: "estagiario", label: "Estagiários" },
  { value: "nao_informado", label: "Não informado" },
]

export function rotuloGrupo(grupo: string | null | undefined): string {
  return GRUPOS_CARGO.find((g) => g.value === grupo)?.label ?? grupo ?? "—"
}

/** Cor fixa por tribunal, para os gráficos de comparação entre TCEs */
export const CORES_ESTADO: Record<string, string> = {
  ES: "hsl(221.2 83.2% 53.3%)",
  MG: "hsl(0 84.2% 60.2%)",
  PR: "hsl(160 60% 45%)",
  RJ: "hsl(38 92% 50%)",
  RS: "hsl(280 65% 60%)",
  SC: "hsl(199 89% 48%)",
  SP: "hsl(330 75% 55%)",
}

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api"

