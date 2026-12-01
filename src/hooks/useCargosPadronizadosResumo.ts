import { useState, useEffect } from "react"
import type { ResumoCargoPadronizado } from "@/types"
import { cargoPadronizadoService } from "@/services/cargoPadronizadoService"

interface UseCargosPadronizadosResumoResult {
  data: ResumoCargoPadronizado[]
  isLoading: boolean
  error: string | null
}

export function useCargosPadronizadosResumo(grupo?: string): UseCargosPadronizadosResumoResult {
  const [data, setData] = useState<ResumoCargoPadronizado[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Ignora a resposta de um grupo anterior que chegue depois da do grupo atual
    let ativo = true
    setIsLoading(true)
    setError(null)
    cargoPadronizadoService
      .listarResumos(grupo ? { grupo_cargo: grupo } : {})
      .then((d) => ativo && setData(d))
      .catch((err: Error) => ativo && setError(err.message))
      .finally(() => ativo && setIsLoading(false))
    return () => {
      ativo = false
    }
  }, [grupo])

  return { data, isLoading, error }
}
