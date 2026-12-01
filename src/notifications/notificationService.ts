import type { SQLiteDatabase } from "expo-sqlite"

import { emitNotificationChange } from "./events"
import {
  cancelProductNotifications,
  cancelSummary,
  getPermission,
  presentNotification,
  requestPermission,
  scheduleSummary,
  type PermissionInfo,
} from "./localNotifications"
import {
  deleteAlertFlags,
  getAlertFlags,
  getPreferences,
  getProductSnapshot,
  getStockTotals,
  getSummaryState,
  insertNotification,
  listProductSnapshots,
  saveAlertFlags,
  savePreferences,
  setSummaryState,
} from "./repository"
import {
  decideAlert,
  entryMessage,
  isImportantChange,
  lowStockMessage,
  manualChangeMessage,
  nextSummaryOccurrence,
  outOfStockMessage,
  summaryMessage,
} from "./stockRules"
import type { NotificationCategory, NotificationPreferences, StockSnapshot } from "./types"

// Orquestra as regras: avalia o estoque, controla duplicidade, grava o histórico e dispara a notificação local.
// Nenhuma função daqui lança erro para quem chamou: uma falha de notificação nunca pode quebrar o estoque.

// Tudo roda em fila, uma operação por vez, para que duas movimentações seguidas
// não leiam o mesmo estado e gerem o mesmo aviso duas vezes.
let queue: Promise<unknown> = Promise.resolve()

function enqueue(task: () => Promise<void>) {
  const run = queue.then(() => task())
  queue = run.catch(() => undefined)
  return run.catch((error) => {
    console.log("[notifications]", error)
  })
}

export type StockChange =
  | { kind: "create" }
  | { kind: "min" }
  | { kind: "exit"; previousQuantity: number }
  | { kind: "entry"; previousQuantity: number }
  | { kind: "manual"; previousQuantity: number }
  // Reavaliação sem movimentação (ao abrir o app)
  | { kind: "reconcile" }

const MAX_MISSED_SUMMARIES = 7

async function canPush(preferences: NotificationPreferences) {
  if (!preferences.pushEnabled) return false
  try {
    return (await getPermission()).granted
  } catch {
    return false
  }
}

// Grava no histórico e, se o usuário ativou e o sistema permite, mostra a notificação.
async function deliver(
  database: SQLiteDatabase,
  preferences: NotificationPreferences,
  params: { title: string; message: string; category: NotificationCategory; productId: number }
) {
  const id = await insertNotification(database, params)
  emitNotificationChange()

  if (await canPush(preferences)) {
    try {
      await presentNotification({
        title: params.title,
        body: params.message,
        data: { notificationId: id, productId: params.productId, category: params.category },
      })
    } catch (error) {
      console.log("[notifications] falha ao exibir", error)
    }
  }
}

// Avalia um produto e notifica apenas na transição de condição.
async function processProduct(
  database: SQLiteDatabase,
  preferences: NotificationPreferences,
  product: StockSnapshot,
  change: StockChange
) {
  const prev = await getAlertFlags(database, product.id)
  const decision = decideAlert(prev, product)

  // O estado é gravado antes de enviar: na dúvida, é melhor perder um aviso do que repeti-lo.
  await saveAlertFlags(database, product.id, decision.next)

  let delivered = false

  if (decision.fire === "out_of_stock" && preferences.outOfStock) {
    await deliver(database, preferences, { ...outOfStockMessage(product), category: "out_of_stock", productId: product.id })
    delivered = true
  } else if (decision.fire === "low_stock" && preferences.lowStock) {
    await deliver(database, preferences, { ...lowStockMessage(product), category: "low_stock", productId: product.id })
    delivered = true
  }

  // Alteração importante: só entradas e ajustes manuais, e nunca junto de um alerta de estoque
  // para o mesmo evento (zerar o produto já é coberto pelo alerta de estoque zerado).
  if (
    !delivered &&
    preferences.importantChanges &&
    (change.kind === "entry" || change.kind === "manual") &&
    isImportantChange(change.previousQuantity, product.quantity)
  ) {
    const content =
      change.kind === "entry"
        ? entryMessage(product, product.quantity - change.previousQuantity)
        : manualChangeMessage(product, change.previousQuantity)

    await deliver(database, preferences, { ...content, category: "important_change", productId: product.id })
  }
}

// ---------- Resumo periódico ----------

// Registra no histórico os resumos cujo horário já passou (o sistema os entregou com o app fechado ou aberto).
async function recordDueSummaries(database: SQLiteDatabase, preferences: NotificationPreferences, now: Date) {
  if (preferences.summaryFrequency === "off") return

  const state = await getSummaryState(database)
  if (!state.nextAt || !state.message) return

  let cursor = new Date(state.nextAt)
  const due: Date[] = []

  while (cursor <= now) {
    due.push(cursor)
    cursor = nextSummaryOccurrence(
      preferences.summaryFrequency,
      preferences.summaryHour,
      preferences.summaryMinute,
      preferences.summaryWeekday,
      cursor
    )
  }

  // Se o app ficou muito tempo fechado, guarda só os mais recentes.
  for (const date of due.slice(-MAX_MISSED_SUMMARIES)) {
    await insertNotification(database, {
      title: "Resumo do estoque",
      message: state.message,
      category: "summary",
      createdAt: date,
    })
  }

  if (due.length > 0) emitNotificationChange()
}

// Reagenda o resumo com os números atuais do SQLite. Como o estoque só muda por dentro do app e
// esta função roda a cada mudança e a cada abertura, o texto agendado reflete o estoque atual.
async function refreshSummary(database: SQLiteDatabase) {
  const preferences = await getPreferences(database)
  const now = new Date()

  // Antes de recalcular o próximo horário, registra o que já foi entregue.
  await recordDueSummaries(database, preferences, now)

  if (preferences.summaryFrequency === "off" || !(await canPush(preferences))) {
    await cancelSummary()
    await setSummaryState(database, null, null)
    return
  }

  const message = summaryMessage(await getStockTotals(database))
  const nextAt = nextSummaryOccurrence(
    preferences.summaryFrequency,
    preferences.summaryHour,
    preferences.summaryMinute,
    preferences.summaryWeekday,
    now
  )

  await scheduleSummary({
    frequency: preferences.summaryFrequency,
    hour: preferences.summaryHour,
    minute: preferences.summaryMinute,
    weekday: preferences.summaryWeekday,
    title: "Resumo do estoque",
    body: message,
  })
  await setSummaryState(database, nextAt.toISOString(), message)
}

// ---------- Pontos de integração (chamados pelos serviços de produtos e pelo app) ----------

// Depois de criar, editar, dar entrada/saída ou alterar o estoque mínimo de um produto.
export function handleStockChange(database: SQLiteDatabase, productId: number, change: StockChange) {
  return enqueue(async () => {
    const [preferences, product] = await Promise.all([getPreferences(database), getProductSnapshot(database, productId)])
    if (product) await processProduct(database, preferences, product, change)
    await refreshSummary(database)
  })
}

// Depois de excluir um produto: limpa o controle de alertas e cancela o que estiver pendente para ele.
// O histórico é preservado (a central indica que o produto foi excluído).
export function handleProductRemoved(database: SQLiteDatabase, productId: number) {
  return enqueue(async () => {
    await deleteAlertFlags(database, productId)
    await cancelProductNotifications(productId)
    await refreshSummary(database)
  })
}

// Ao abrir o app ou voltar para ele: reavalia os produtos (idempotente), registra resumos entregues e reagenda.
export function syncNotifications(database: SQLiteDatabase) {
  return enqueue(async () => {
    const preferences = await getPreferences(database)

    await database.runAsync("DELETE FROM stock_alerts WHERE product_id NOT IN (SELECT id FROM products)")

    for (const product of await listProductSnapshots(database)) {
      await processProduct(database, preferences, product, { kind: "reconcile" })
    }

    await refreshSummary(database)
  })
}

// Só reagenda o resumo e registra os já entregues (chamado quando uma notificação chega com o app aberto).
export function syncSummary(database: SQLiteDatabase) {
  return enqueue(async () => {
    await refreshSummary(database)
  })
}

// Depois de mudar preferências de resumo ou de entrega.
export function handlePreferencesChanged(database: SQLiteDatabase) {
  return enqueue(async () => {
    await refreshSummary(database)
  })
}

export type EnablePushResult = "enabled" | "denied" | "blocked"

// Ativa as notificações do dispositivo. A permissão só é pedida aqui, a partir da ação do usuário nas configurações.
export async function enablePush(database: SQLiteDatabase): Promise<EnablePushResult> {
  let permission: PermissionInfo = await getPermission()
  if (!permission.granted && permission.canAskAgain) {
    permission = await requestPermission()
  }

  if (!permission.granted) {
    return permission.canAskAgain ? "denied" : "blocked"
  }

  await savePreferences(database, { pushEnabled: true })
  await handlePreferencesChanged(database)
  return "enabled"
}

export async function disablePush(database: SQLiteDatabase) {
  await savePreferences(database, { pushEnabled: false })
  await handlePreferencesChanged(database)
}

export async function updatePreferences(database: SQLiteDatabase, changes: Partial<NotificationPreferences>) {
  await savePreferences(database, changes)
  await handlePreferencesChanged(database)
}
