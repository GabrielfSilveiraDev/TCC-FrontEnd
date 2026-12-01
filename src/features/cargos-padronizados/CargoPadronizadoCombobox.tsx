import { useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { GRUPOS_CARGO } from "@/lib/constants"
import { useCargosPadronizados } from "@/hooks/useCargosPadronizados"
import { cn } from "@/lib/utils"

interface CargoPadronizadoComboboxProps {
  /** Cargo padronizado selecionado ("" = nenhum) */
  value: string
  onChange: (cargo: string) => void
  /** Restringe a lista a um grupo */
  grupo?: string
  /** Mostra a opção "Todos os cargos padronizados" (filtros); desligado quando um cargo é obrigatório */
  allowAll?: boolean
  className?: string
}

/** Combobox pesquisável dos 19 cargos padronizados, separados por grupo */
export function CargoPadronizadoCombobox({
  value,
  onChange,
  grupo,
  allowAll = true,
  className,
}: CargoPadronizadoComboboxProps) {
  const [open, setOpen] = useState(false)
  const { data: cargos } = useCargosPadronizados()

  const grupos = GRUPOS_CARGO.filter((g) => !grupo || g.value === grupo)
    .map((g) => ({ ...g, cargos: cargos.filter((c) => c.grupo_cargo === g.value) }))
    .filter((g) => g.cargos.length > 0)

  function selecionar(cargo: string) {
    onChange(cargo)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("justify-between font-normal", className)}
        >
          <span className="truncate">{value || "Todos os cargos padronizados"}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Pesquisar cargo padronizado..." />
          <CommandList>
            <CommandEmpty>Nenhum cargo encontrado.</CommandEmpty>
            {allowAll && (
              <CommandGroup>
                <CommandItem value="__all__" onSelect={() => selecionar("")}>
                  <Check className={cn("mr-2 h-4 w-4", !value ? "opacity-100" : "opacity-0")} />
                  Todos os cargos padronizados
                </CommandItem>
              </CommandGroup>
            )}
            {grupos.map((g) => (
              <CommandGroup key={g.value} heading={g.label}>
                {g.cargos.map((c) => (
                  <CommandItem
                    key={c.cargo_padronizado}
                    value={c.cargo_padronizado}
                    onSelect={() =>
                      selecionar(allowAll && c.cargo_padronizado === value ? "" : c.cargo_padronizado)
                    }
                  >
                    <Check
                      className={cn("mr-2 h-4 w-4", value === c.cargo_padronizado ? "opacity-100" : "opacity-0")}
                    />
                    {c.cargo_padronizado}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
