import { useState, useEffect } from "react"
import type { ComparacaoCargoItem } from "@/types"
import { cargoPadronizadoService } from "@/services/cargoPadronizadoService"

interface UseComparacaoCargoResult {
  data: ComparacaoCargoItem[]
  isLoading: boolean
  error: string | null
}

/** Um cargo padronizado nos tribunais, por ano (média e mediana) */
export function useComparacaoCargo(cargo: string | undefined): UseComparacaoCargoResult {
  const [data, setData] = useState<ComparacaoCargoItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!cargo) return
    // A consulta leva alguns segundos; troca rápida de cargo não pode exibir o resultado do anterior
    let ativo = true
    setIsLoading(true)
    setError(null)
    cargoPadronizadoService
      .compararEntreTribunais(cargo)
      .then((d) => ativo && setData(d))
      .catch((err: Error) => ativo && setError(err.message))
      .finally(() => ativo && setIsLoading(false))
    return () => {
      ativo = false
    }
  }, [cargo])

  return { data, isLoading, error }
}
