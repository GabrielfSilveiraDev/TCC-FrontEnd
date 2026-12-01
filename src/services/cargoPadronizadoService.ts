import apiClient from "./apiClient"
import type { CargoPadronizado, ComparacaoCargoItem, ResumoCargoPadronizado } from "@/types"

/** Cargos padronizados entre tribunais (objetivo f): a equivalência é por tribunal + cargo publicado */
export const cargoPadronizadoService = {
  /** GET /cargos/padronizados */
  async listar(): Promise<CargoPadronizado[]> {
    const { data } = await apiClient.get<CargoPadronizado[]>("/cargos/padronizados")
    return data
  },

  /** GET /cargos/padronizados/resumo */
  async listarResumos(filtros: { estado?: string; grupo_cargo?: string; ano?: number } = {}): Promise<ResumoCargoPadronizado[]> {
    const { data } = await apiClient.get<ResumoCargoPadronizado[]>("/cargos/padronizados/resumo", {
      params: filtros,
    })
    return data
  },

  /** Um cargo padronizado nos tribunais, por ano: GET /cargos/padronizados/{cargo}/estados/resumo */
  async compararEntreTribunais(cargo: string): Promise<ComparacaoCargoItem[]> {
    const { data } = await apiClient.get<ComparacaoCargoItem[]>(
      `/cargos/padronizados/${encodeURIComponent(cargo)}/estados/resumo`
    )
    return data
  },
}
