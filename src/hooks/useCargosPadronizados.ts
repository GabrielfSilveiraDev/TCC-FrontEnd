import { useState, useEffect } from "react"
import type { CargoPadronizado } from "@/types"
import { cargoPadronizadoService } from "@/services/cargoPadronizadoService"

interface UseCargosPadronizadosResult {
  data: CargoPadronizado[]
  isLoading: boolean
  error: string | null
}

export function useCargosPadronizados(): UseCargosPadronizadosResult {
  const [data, setData] = useState<CargoPadronizado[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setIsLoading(true)
    cargoPadronizadoService
      .listar()
      .then(setData)
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  return { data, isLoading, error }
}
