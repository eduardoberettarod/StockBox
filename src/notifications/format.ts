// O SQLite grava CURRENT_TIMESTAMP em UTC ("YYYY-MM-DD HH:MM:SS").
export function parseSqlTimestamp(value: string) {
  return new Date(`${value.replace(" ", "T")}Z`)
}

export function toSqlTimestamp(date: Date) {
  return date.toISOString().slice(0, 19).replace("T", " ")
}

// Mesmo padrão de datas usado no Dashboard: "Hoje, 14:03", "Ontem, 09:00" ou a data completa.
export function formatNotificationDate(value: string) {
  const date = parseSqlTimestamp(value)
  if (Number.isNaN(date.getTime())) return "—"

  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return `Hoje, ${time}`
  if (date.toDateString() === yesterday.toDateString()) return `Ontem, ${time}`
  return `${date.toLocaleDateString("pt-BR")}, ${time}`
}
