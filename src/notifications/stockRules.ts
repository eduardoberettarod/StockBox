import { formatNumber } from "@/utils/stock"
import type { AlertFlags, StockSnapshot, StockTotals, SummaryFrequency } from "./types"

// Regras puras (sem banco e sem expo-notifications), para poderem ser testadas isoladamente.

export type AlertToFire = "out_of_stock" | "low_stock" | null

// Condições atuais do produto. Estoque baixo exige estoque mínimo maior que zero.
export function stockConditions(product: Pick<StockSnapshot, "quantity" | "minQuantity">): AlertFlags {
  return {
    zero: product.quantity <= 0,
    low: product.minQuantity > 0 && product.quantity <= product.minQuantity,
  }
}

// Decide o que notificar comparando o estado já persistido com a situação atual.
//  - Cada condição só gera aviso na transição "inativa -> ativa".
//  - Estoque zerado tem prioridade: nunca dispara os dois avisos na mesma ocorrência.
//  - Enquanto o produto zerado estiver abaixo do mínimo, a condição de estoque baixo
//    fica marcada como ativa (já foi superada pelo aviso de zerado), então repor
//    algumas unidades sem passar do mínimo não gera um novo aviso.
export function decideAlert(prev: AlertFlags, product: Pick<StockSnapshot, "quantity" | "minQuantity">) {
  const now = stockConditions(product)

  let fire: AlertToFire = null
  if (now.zero && !prev.zero) {
    fire = "out_of_stock"
  } else if (now.low && !prev.low && !now.zero) {
    fire = "low_stock"
  }

  return { next: now, fire }
}

// Critérios de "alteração importante" (evita avisar a cada movimentação):
//  - variação de pelo menos 20 unidades; ou
//  - variação de pelo menos 5 unidades que seja ao menos 50% do estoque anterior.
export const IMPORTANT_ABSOLUTE_UNITS = 20
export const IMPORTANT_MIN_UNITS = 5
export const IMPORTANT_RATIO = 0.5

export function isImportantChange(previousQuantity: number, nextQuantity: number) {
  const delta = Math.abs(nextQuantity - previousQuantity)
  if (delta >= IMPORTANT_ABSOLUTE_UNITS) return true
  return delta >= IMPORTANT_MIN_UNITS && delta >= IMPORTANT_RATIO * Math.max(previousQuantity, 1)
}

function units(value: number) {
  return `${formatNumber(value)} ${value === 1 ? "unidade" : "unidades"}`
}

export function lowStockMessage(product: StockSnapshot) {
  const q = product.quantity
  return {
    title: "Estoque baixo",
    message: `O produto ${product.name} está com apenas ${units(q)} ${q === 1 ? "disponível" : "disponíveis"}.`,
  }
}

export function outOfStockMessage(product: StockSnapshot) {
  return {
    title: "Produto sem estoque",
    message: `O produto ${product.name} está sem unidades disponíveis.`,
  }
}

export function entryMessage(product: StockSnapshot, added: number) {
  return {
    title: "Entrada de estoque",
    message: `Foram adicionadas ${units(added)} de ${product.name}. Estoque atual: ${formatNumber(product.quantity)} un.`,
  }
}

export function manualChangeMessage(product: StockSnapshot, previousQuantity: number) {
  return {
    title: "Ajuste manual de estoque",
    message: `A quantidade de ${product.name} foi alterada manualmente de ${formatNumber(previousQuantity)} para ${formatNumber(product.quantity)} un.`,
  }
}

export function summaryMessage(totals: StockTotals) {
  if (totals.totalProducts === 0) {
    return "Você ainda não possui produtos cadastrados."
  }

  const products = `${totals.totalProducts} ${totals.totalProducts === 1 ? "produto cadastrado" : "produtos cadastrados"}`
  const restock =
    totals.needRestock === 0
      ? "Nenhum produto precisa de reposição."
      : `${totals.needRestock} ${totals.needRestock === 1 ? "produto precisa" : "produtos precisam"} de reposição.`

  return `Atualmente você possui ${products} e ${formatNumber(totals.totalUnits)} ${totals.totalUnits === 1 ? "unidade" : "unidades"} em estoque. ${restock}`
}

// Próximo horário de envio do resumo, estritamente depois de `after`.
// weekday segue o expo-notifications (1 = domingo ... 7 = sábado).
export function nextSummaryOccurrence(
  frequency: Exclude<SummaryFrequency, "off">,
  hour: number,
  minute: number,
  weekday: number,
  after: Date
) {
  const date = new Date(after)
  date.setHours(hour, minute, 0, 0)

  if (frequency === "daily") {
    if (date <= after) date.setDate(date.getDate() + 1)
    return date
  }

  const diff = (weekday - 1 - date.getDay() + 7) % 7
  date.setDate(date.getDate() + diff)
  if (date <= after) date.setDate(date.getDate() + 7)
  return date
}
