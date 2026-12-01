import type { SQLiteDatabase } from "expo-sqlite"

import { toSqlTimestamp } from "./format"
import type {
  AlertFlags,
  NotificationCategory,
  NotificationPreferences,
  NotificationRecord,
  StockSnapshot,
  StockTotals,
  SummaryFrequency,
} from "./types"

// Persistência local (SQLite) do histórico, das preferências e do controle de alertas.

// ---------- Produtos (leituras usadas pelas regras) ----------

export function getProductSnapshot(database: SQLiteDatabase, id: number) {
  return database.getFirstAsync<StockSnapshot>(
    "SELECT id, name, quantity, min_quantity as minQuantity FROM products WHERE id = $id",
    { $id: id }
  )
}

export function listProductSnapshots(database: SQLiteDatabase) {
  return database.getAllAsync<StockSnapshot>(
    "SELECT id, name, quantity, min_quantity as minQuantity FROM products"
  )
}

export async function getExistingProductIds(database: SQLiteDatabase, ids: number[]) {
  if (ids.length === 0) return new Set<number>()

  const placeholders = ids.map(() => "?").join(",")
  const rows = await database.getAllAsync<{ id: number }>(
    `SELECT id FROM products WHERE id IN (${placeholders})`,
    ids
  )
  return new Set(rows.map((row) => row.id))
}

export async function getStockTotals(database: SQLiteDatabase): Promise<StockTotals> {
  const row = await database.getFirstAsync<{ totalProducts: number; totalUnits: number; needRestock: number }>(`
    SELECT
      COUNT(*) as totalProducts,
      COALESCE(SUM(quantity), 0) as totalUnits,
      COALESCE(SUM(CASE WHEN quantity <= 0 OR (min_quantity > 0 AND quantity <= min_quantity) THEN 1 ELSE 0 END), 0) as needRestock
    FROM products
  `)

  return {
    totalProducts: row?.totalProducts ?? 0,
    totalUnits: row?.totalUnits ?? 0,
    needRestock: row?.needRestock ?? 0,
  }
}

// ---------- Controle de duplicidade (persistente) ----------

export async function getAlertFlags(database: SQLiteDatabase, productId: number): Promise<AlertFlags> {
  const row = await database.getFirstAsync<{ low_active: number; zero_active: number }>(
    "SELECT low_active, zero_active FROM stock_alerts WHERE product_id = $id",
    { $id: productId }
  )

  return { low: row?.low_active === 1, zero: row?.zero_active === 1 }
}

export async function saveAlertFlags(database: SQLiteDatabase, productId: number, flags: AlertFlags) {
  await database.runAsync(
    `INSERT INTO stock_alerts (product_id, low_active, zero_active, updated_at)
     VALUES ($id, $low, $zero, CURRENT_TIMESTAMP)
     ON CONFLICT(product_id) DO UPDATE SET
       low_active = excluded.low_active,
       zero_active = excluded.zero_active,
       updated_at = CURRENT_TIMESTAMP`,
    { $id: productId, $low: flags.low ? 1 : 0, $zero: flags.zero ? 1 : 0 }
  )
}

export async function deleteAlertFlags(database: SQLiteDatabase, productId: number) {
  await database.runAsync("DELETE FROM stock_alerts WHERE product_id = $id", { $id: productId })
}

// ---------- Histórico ----------

type NotificationRow = {
  id: number
  title: string
  message: string
  category: NotificationCategory
  product_id: number | null
  read: number
  created_at: string
}

function mapRow(row: NotificationRow): NotificationRecord {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    category: row.category,
    productId: row.product_id,
    read: row.read === 1,
    createdAt: row.created_at,
  }
}

export async function insertNotification(
  database: SQLiteDatabase,
  data: { title: string; message: string; category: NotificationCategory; productId?: number | null; createdAt?: Date }
) {
  const result = await database.runAsync(
    `INSERT INTO notifications (title, message, category, product_id, created_at)
     VALUES ($title, $message, $category, $product_id, COALESCE($created_at, CURRENT_TIMESTAMP))`,
    {
      $title: data.title,
      $message: data.message,
      $category: data.category,
      $product_id: data.productId ?? null,
      $created_at: data.createdAt ? toSqlTimestamp(data.createdAt) : null,
    }
  )

  return result.lastInsertRowId
}

export async function listNotifications(database: SQLiteDatabase, limit = 200) {
  const rows = await database.getAllAsync<NotificationRow>(
    "SELECT * FROM notifications ORDER BY created_at DESC, id DESC LIMIT $limit",
    { $limit: limit }
  )
  return rows.map(mapRow)
}

export async function countUnreadNotifications(database: SQLiteDatabase) {
  const row = await database.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) as total FROM notifications WHERE read = 0"
  )
  return row?.total ?? 0
}

export async function markNotificationRead(database: SQLiteDatabase, id: number) {
  await database.runAsync("UPDATE notifications SET read = 1 WHERE id = $id", { $id: id })
}

export async function markAllNotificationsRead(database: SQLiteDatabase) {
  await database.runAsync("UPDATE notifications SET read = 1 WHERE read = 0")
}

// Exclusão do histórico: mexe somente na tabela notifications. O controle de duplicidade (stock_alerts),
// o estoque e os produtos são independentes e não são tocados.
export async function deleteNotification(database: SQLiteDatabase, id: number) {
  await database.runAsync("DELETE FROM notifications WHERE id = $id", { $id: id })
}

export async function deleteAllNotifications(database: SQLiteDatabase) {
  await database.runAsync("DELETE FROM notifications")
}

// ---------- Preferências ----------

type PreferencesRow = {
  push_enabled: number
  low_stock_enabled: number
  out_of_stock_enabled: number
  important_changes_enabled: number
  summary_frequency: SummaryFrequency
  summary_hour: number
  summary_minute: number
  summary_weekday: number
  summary_next_at: string | null
  summary_message: string | null
}

export async function getPreferences(database: SQLiteDatabase): Promise<NotificationPreferences> {
  const row = await database.getFirstAsync<PreferencesRow>(
    "SELECT * FROM notification_preferences WHERE id = 1"
  )

  return {
    pushEnabled: row?.push_enabled === 1,
    lowStock: (row?.low_stock_enabled ?? 1) === 1,
    outOfStock: (row?.out_of_stock_enabled ?? 1) === 1,
    importantChanges: (row?.important_changes_enabled ?? 1) === 1,
    summaryFrequency: row?.summary_frequency ?? "off",
    summaryHour: row?.summary_hour ?? 9,
    summaryMinute: row?.summary_minute ?? 0,
    summaryWeekday: row?.summary_weekday ?? 2,
  }
}

const preferenceColumns: Record<keyof NotificationPreferences, string> = {
  pushEnabled: "push_enabled",
  lowStock: "low_stock_enabled",
  outOfStock: "out_of_stock_enabled",
  importantChanges: "important_changes_enabled",
  summaryFrequency: "summary_frequency",
  summaryHour: "summary_hour",
  summaryMinute: "summary_minute",
  summaryWeekday: "summary_weekday",
}

export async function savePreferences(database: SQLiteDatabase, changes: Partial<NotificationPreferences>) {
  const entries = Object.entries(changes) as [keyof NotificationPreferences, string | number | boolean][]
  if (entries.length === 0) return

  const assignments = entries.map(([key]) => `${preferenceColumns[key]} = ?`).join(", ")
  const values = entries.map(([, value]) => (typeof value === "boolean" ? (value ? 1 : 0) : value))

  await database.runAsync(`UPDATE notification_preferences SET ${assignments} WHERE id = 1`, values)
}

// Estado do resumo agendado: quando é o próximo envio e qual texto foi agendado.
export async function getSummaryState(database: SQLiteDatabase) {
  const row = await database.getFirstAsync<Pick<PreferencesRow, "summary_next_at" | "summary_message">>(
    "SELECT summary_next_at, summary_message FROM notification_preferences WHERE id = 1"
  )
  return { nextAt: row?.summary_next_at ?? null, message: row?.summary_message ?? null }
}

export async function setSummaryState(database: SQLiteDatabase, nextAt: string | null, message: string | null) {
  await database.runAsync(
    "UPDATE notification_preferences SET summary_next_at = $next_at, summary_message = $message WHERE id = 1",
    { $next_at: nextAt, $message: message }
  )
}
