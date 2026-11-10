import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { AlertCircle, ArrowLeftRight, Info, Landmark, Scale, TrendingUp } from "lucide-react"
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { KpiCard } from "@/components/layout/KpiCard"
import { CargoPadronizadoCombobox } from "@/features/cargos-padronizados/CargoPadronizadoCombobox"
import { useComparacaoCargo } from "@/hooks/useComparacaoCargo"
import { useCargosPadronizadosResumo } from "@/hooks/useCargosPadronizadosResumo"
import { CORES_ESTADO, ESTADOS_BR, GRUPOS_CARGO, rotuloGrupo } from "@/lib/constants"
import { formatCurrency, formatCompact } from "@/lib/utils"
import type { ComparacaoCargoItem, EstatisticaCargo, MetricaCargo } from "@/types"

const CARGO_PADRAO = "Auditor de Controle Externo"

const METRICAS: { value: MetricaCargo; label: string; cor: string }[] = [
  { value: "bruta", label: "Rendimento bruto", cor: "hsl(221.2 83.2% 53.3%)" },
  { value: "salario_base", label: "Salário-base", cor: "hsl(38 92% 50%)" },
  { value: "beneficios", label: "Benefícios", cor: "hsl(160 60% 45%)" },
  { value: "liquida", label: "Líquido", cor: "hsl(280 65% 60%)" },
]

const ESTATISTICAS: { value: EstatisticaCargo; label: string }[] = [
  { value: "mediana", label: "Mediana" },
  { value: "media", label: "Média" },
]

function valor(item: ComparacaoCargoItem, estatistica: EstatisticaCargo, metrica: MetricaCargo): number | null {
  return item[`${estatistica}_${metrica}`]
}

/**
 * Ano padrão: o mais recente entre os que têm mais tribunais com dados.
 * O ano corrente é parcial e nem todo tribunal cobre o período inteiro (ex.: RJ até 2023).
 */
function anoComMaisTribunais(itens: ComparacaoCargoItem[]): number | null {
  const porAno = new Map<number, number>()
  itens.forEach((i) => porAno.set(i.ano, (porAno.get(i.ano) ?? 0) + 1))
  let melhor: number | null = null
  porAno.forEach((qtd, ano) => {
    if (melhor === null || qtd > porAno.get(melhor)! || (qtd === porAno.get(melhor)! && ano > melhor)) melhor = ano
  })
  return melhor
}

export default function CargosPadronizadosPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const cargo = searchParams.get("cargo") || CARGO_PADRAO

  const [metrica, setMetrica] = useState<MetricaCargo>("bruta")
  const [estatistica, setEstatistica] = useState<EstatisticaCargo>("mediana")
  const [anoEscolhido, setAnoEscolhido] = useState<number | null>(null)
  const [grupoResumo, setGrupoResumo] = useState("")

  const { data: comparacao, isLoading, error } = useComparacaoCargo(cargo)
  const { data: resumo, isLoading: loadingResumo, error: errorResumo } =
    useCargosPadronizadosResumo(grupoResumo || undefined)

  const anos = useMemo(() => [...new Set(comparacao.map((c) => c.ano))].sort((a, b) => a - b), [comparacao])
  const ano = anoEscolhido !== null && anos.includes(anoEscolhido) ? anoEscolhido : anoComMaisTribunais(comparacao)

  const metricaLabel = METRICAS.find((m) => m.value === metrica)!.label
  const estatisticaLabel = ESTATISTICAS.find((e) => e.value === estatistica)!.label
  const outraEstatistica: EstatisticaCargo = estatistica === "media" ? "mediana" : "media"

  // Tribunais no ano escolhido, do maior para o menor valor da métrica
  const doAno = comparacao
    .filter((c) => c.ano === ano)
    .sort((a, b) => (valor(b, estatistica, metrica) ?? 0) - (valor(a, estatistica, metrica) ?? 0))
  const semDados = ESTADOS_BR.map((e) => e.sigla).filter((s) => !doAno.some((d) => d.estado === s))

  const barData = doAno.map((d) => ({
    name: d.estado,
    ...Object.fromEntries(METRICAS.map((m) => [m.label, valor(d, estatistica, m.value)])),
  }))

  // Uma linha por tribunal ao longo dos anos
  const estadosNaSerie = [...new Set(comparacao.map((c) => c.estado))].sort()
  const lineData = anos.map((a) => ({
    ano: String(a),
    ...Object.fromEntries(
      comparacao.filter((c) => c.ano === a).map((c) => [c.estado, valor(c, estatistica, metrica)])
    ),
  }))

  const maior = doAno[0]
  const menor = doAno[doAno.length - 1]
  const vMaior = maior ? valor(maior, estatistica, metrica) : null
  const vMenor = menor ? valor(menor, estatistica, metrica) : null
  const razao = vMaior && vMenor ? vMaior / vMenor : null

  function trocarCargo(novo: string) {
    setSearchParams(novo ? { cargo: novo } : {})
  }

  return (
    <div className="space-y-6">
      {/* Controles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ArrowLeftRight className="h-4 w-4" />
            Comparar cargo entre tribunais
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex min-w-[280px] flex-1 flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">Cargo padronizado</Label>
              <CargoPadronizadoCombobox value={cargo} onChange={trocarCargo} allowAll={false} />
            </div>
            <div className="flex min-w-[180px] flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">Métrica</Label>
              <Select value={metrica} onValueChange={(v) => setMetrica(v as MetricaCargo)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {METRICAS.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex min-w-[130px] flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">Estatística</Label>
              <Select value={estatistica} onValueChange={(v) => setEstatistica(v as EstatisticaCargo)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ESTATISTICAS.map((e) => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex min-w-[110px] flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">Ano</Label>
              <Select
                value={ano !== null ? String(ano) : undefined}
                onValueChange={(v) => setAnoEscolhido(Number(v))}
                disabled={anos.length === 0}
              >
                <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                <SelectContent>
                  {anos.map((a) => <SelectItem key={a} value={String(a)}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              A equivalência é feita por tribunal + cargo publicado: "Auditor" é conselheiro substituto no TCE-SC e no
              TCE-SP e servidor técnico nos demais. Cada valor é a remuneração de um servidor em um mês, somando todas
              as folhas do mês (13º e férias inclusive); a mediana é menos sensível a esses picos.
            </span>
          </p>
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPIs do ano */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[110px] w-full rounded-lg" />)
        ) : (
          <>
            <KpiCard
              title="Tribunais com dados"
              value={`${doAno.length} de ${ESTADOS_BR.length}`}
              description={semDados.length ? `sem dados em ${ano}: ${semDados.join(", ")}` : `todos os TCEs em ${ano}`}
              icon={Landmark}
            />
            <KpiCard
              title={`Maior ${estatisticaLabel.toLowerCase()}`}
              value={vMaior !== null ? formatCurrency(vMaior) : "—"}
              description={maior ? `${metricaLabel} — ${maior.estado}` : undefined}
              icon={TrendingUp}
              iconClassName="bg-emerald-100 dark:bg-emerald-900/30"
            />
            <KpiCard
              title={`Menor ${estatisticaLabel.toLowerCase()}`}
              value={vMenor !== null ? formatCurrency(vMenor) : "—"}
              description={menor ? `${metricaLabel} — ${menor.estado}` : undefined}
              icon={TrendingUp}
              iconClassName="bg-red-100 dark:bg-red-900/30"
            />
            <KpiCard
              title="Maior ÷ menor"
              value={razao ? `${razao.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}×` : "—"}
              description="dispersão entre tribunais"
              icon={Scale}
              iconClassName="bg-blue-100 dark:bg-blue-900/30"
            />
          </>
        )}
      </div>

      {/* Barras — tribunais no ano */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {cargo} — {estatisticaLabel} por tribunal em {ano ?? "—"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[340px] w-full" />
          ) : barData.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Nenhum dado para este cargo.</p>
          ) : (
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={barData} margin={{ top: 8, right: 16, left: 16, bottom: 8 }} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
                <Tooltip
                  formatter={(v: number, name: string) => [formatCurrency(v), name]}
                  contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} iconType="circle" iconSize={8} />
                {METRICAS.map((m) => (
                  <Bar key={m.value} dataKey={m.label} fill={m.cor} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Linhas — evolução anual por tribunal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Evolução anual — {metricaLabel} ({estatisticaLabel.toLowerCase()})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[300px] w-full" />
          ) : lineData.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Nenhum dado.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineData} margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="ano" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
                <Tooltip
                  formatter={(v: number, name: string) => [formatCurrency(v), name]}
                  itemSorter={(item) => -(Number(item.value) || 0)}
                  contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} iconType="circle" iconSize={8} />
                {estadosNaSerie.map((uf) => (
                  <Line
                    key={uf}
                    type="monotone"
                    dataKey={uf}
                    stroke={CORES_ESTADO[uf] ?? "hsl(215 16% 47%)"}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
          {anos.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {anos[anos.length - 1]} tem só os meses já publicados; as linhas começam e terminam onde cada tribunal tem dados.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Tabela do ano */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tabela — {cargo} em {ano ?? "—"}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">Tribunal</th>
                    <th className="pb-2 pr-4 text-right font-medium">Servidores</th>
                    <th className="pb-2 pr-4 text-right font-medium">Registros (servidor × mês)</th>
                    {METRICAS.map((m) => (
                      <th key={m.value} className="pb-2 pr-4 text-right font-medium last:pr-0">{m.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {doAno.map((d) => (
                    <tr key={d.estado} className="border-b last:border-0 hover:bg-muted/40">
                      <td className="py-2.5 pr-4">
                        <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: CORES_ESTADO[d.estado] }} />
                        <span className="font-medium">TCE-{d.estado}</span>
                      </td>
                      <td className="py-2.5 pr-4 text-right text-muted-foreground">{d.total_servidores.toLocaleString("pt-BR")}</td>
                      <td className="py-2.5 pr-4 text-right text-muted-foreground">{d.total_registros.toLocaleString("pt-BR")}</td>
                      {METRICAS.map((m) => {
                        const principal = valor(d, estatistica, m.value)
                        const secundaria = valor(d, outraEstatistica, m.value)
                        return (
                          <td key={m.value} className="py-2.5 pr-4 text-right font-mono last:pr-0">
                            <div className={m.value === metrica ? "font-semibold" : undefined}>
                              {principal !== null ? formatCurrency(principal) : "—"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {ESTATISTICAS.find((e) => e.value === outraEstatistica)!.label.toLowerCase()}{" "}
                              {secundaria !== null ? formatCurrency(secundaria) : "—"}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resumo dos cargos padronizados — clique para comparar */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Cargos padronizados — todos os tribunais e anos</CardTitle>
          <div className="w-[200px]">
            <Select value={grupoResumo || "all"} onValueChange={(v) => setGrupoResumo(v === "all" ? "" : v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os grupos</SelectItem>
                {GRUPOS_CARGO.map((g) => <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {errorResumo && (
            <div className="mb-3 flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorResumo}</span>
            </div>
          )}
          {loadingResumo ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">Cargo padronizado</th>
                    <th className="pb-2 pr-4 font-medium">Grupo</th>
                    <th className="pb-2 pr-4 text-right font-medium">Tribunais</th>
                    <th className="pb-2 pr-4 text-right font-medium">Servidores</th>
                    <th className="pb-2 pr-4 text-right font-medium">Média bruta</th>
                    <th className="pb-2 pr-4 text-right font-medium">Salário-base</th>
                    <th className="pb-2 pr-4 text-right font-medium">Benefícios</th>
                    <th className="pb-2 text-right font-medium">Líquido</th>
                  </tr>
                </thead>
                <tbody>
                  {resumo.map((r) => (
                    <tr
                      key={r.cargo_padronizado}
                      onClick={() => trocarCargo(r.cargo_padronizado)}
                      className={`cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/50 ${
                        r.cargo_padronizado === cargo ? "bg-primary/5" : ""
                      }`}
                      title="Clique para comparar este cargo entre os tribunais"
                    >
                      <td className="py-2.5 pr-4 font-medium">{r.cargo_padronizado}</td>
                      <td className="py-2.5 pr-4">
                        <Badge variant="outline" className="text-xs font-normal">{rotuloGrupo(r.grupo_cargo)}</Badge>
                      </td>
                      <td className="py-2.5 pr-4 text-right text-muted-foreground">{r.total_tribunais}</td>
                      <td className="py-2.5 pr-4 text-right text-muted-foreground">{r.total_servidores.toLocaleString("pt-BR")}</td>
                      <td className="py-2.5 pr-4 text-right font-mono text-green-700 dark:text-green-400">{formatCurrency(r.media_bruta)}</td>
                      <td className="py-2.5 pr-4 text-right font-mono">{formatCurrency(r.media_salario_base)}</td>
                      <td className="py-2.5 pr-4 text-right font-mono text-blue-600 dark:text-blue-400">{formatCurrency(r.media_beneficios)}</td>
                      <td className="py-2.5 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">{formatCurrency(r.media_liquida)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
