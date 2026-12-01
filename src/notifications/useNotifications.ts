import { useCallback, useEffect, useMemo, useState } from "react"
import { useFocusEffect } from "expo-router"
import { useSQLiteContext } from "expo-sqlite"

import { subscribeNotificationChanges, emitNotificationChange } from "./events"
import {
  countUnreadNotifications,
  deleteAllNotifications,
  deleteNotification,
  getExistingProductIds,
  getPreferences,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./repository"
import { disablePush, enablePush, updatePreferences } from "./notificationService"
import { getPermission } from "./localNotifications"
import type { NotificationPreferences } from "./types"

// Quantidade de notificações não lidas para o indicador do sino. Recarrega ao focar a tela
// e sempre que o histórico muda (por exemplo, quando um alerta é gerado com o app aberto).
export function useUnreadCount() {
  const database = useSQLiteContext()
  const [unread, setUnread] = useState(0)

  const load = useCallback(async () => {
    try {
      setUnread(await countUnreadNotifications(database))
    } catch (error) {
      console.log(error)
    }
  }, [database])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  useEffect(() => subscribeNotificationChanges(load), [load])

  return unread
}

// Operações usadas pela central e pelas configurações.
export function useNotificationsDatabase() {
  const database = useSQLiteContext()

  return useMemo(() => {
    async function list() {
      const items = await listNotifications(database)
      const productIds = [...new Set(items.map((item) => item.productId).filter((id): id is number => id !== null))]
      const existing = await getExistingProductIds(database, productIds)

      return items.map((item) => ({
        ...item,
        // Produto excluído: o histórico continua, mas não há detalhes para abrir.
        productDeleted: item.productId !== null && !existing.has(item.productId),
      }))
    }

    async function markAsRead(id: number) {
      await markNotificationRead(database, id)
      emitNotificationChange()
    }

    async function markAllAsRead() {
      await markAllNotificationsRead(database)
      emitNotificationChange()
    }

    async function remove(id: number) {
      await deleteNotification(database, id)
      emitNotificationChange()
    }

    async function clearAll() {
      await deleteAllNotifications(database)
      emitNotificationChange()
    }

    return {
      list,
      remove,
      clearAll,
      markAsRead,
      markAllAsRead,
      getPreferences: () => getPreferences(database),
      getPermission,
      enablePush: () => enablePush(database),
      disablePush: () => disablePush(database),
      updatePreferences: (changes: Partial<NotificationPreferences>) => updatePreferences(database, changes),
    }
  }, [database])
}
