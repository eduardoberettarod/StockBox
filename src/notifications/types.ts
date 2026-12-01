export type NotificationCategory =
  | "low_stock"
  | "out_of_stock"
  | "summary"
  | "important_change"

export type SummaryFrequency = "off" | "daily" | "weekly"

export type NotificationRecord = {
  id: number
  title: string
  message: string
  category: NotificationCategory
  productId: number | null
  read: boolean
  // Data em UTC no formato do SQLite ("YYYY-MM-DD HH:MM:SS")
  createdAt: string
}

export type NotificationPreferences = {
  // Entrega de notificações pelo sistema (exige permissão do sistema operacional)
  pushEnabled: boolean
  lowStock: boolean
  outOfStock: boolean
  importantChanges: boolean
  summaryFrequency: SummaryFrequency
  summaryHour: number
  summaryMinute: number
  // Mesmo padrão do expo-notifications: 1 = domingo ... 7 = sábado
  summaryWeekday: number
}

// Estado persistido dos alertas de um produto (controle de duplicidade).
export type AlertFlags = {
  low: boolean
  zero: boolean
}

export type StockSnapshot = {
  id: number
  name: string
  quantity: number
  minQuantity: number
}

export type StockTotals = {
  totalProducts: number
  totalUnits: number
  needRestock: number
}
