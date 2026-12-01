import { useEffect, useRef } from "react"
import { AppState } from "react-native"
import { router } from "expo-router"
import { useSQLiteContext } from "expo-sqlite"
import * as Notifications from "expo-notifications"

import { emitNotificationChange } from "@/notifications/events"
import { configureNotificationHandler, ensureChannels, type NotificationData } from "@/notifications/localNotifications"
import { syncNotifications, syncSummary } from "@/notifications/notificationService"
import { getProductSnapshot, markNotificationRead } from "@/notifications/repository"

configureNotificationHandler()

// Não renderiza nada: liga as notificações ao ciclo de vida do app.
//  - ao abrir o app e ao voltar para ele, reavalia o estoque e reagenda o resumo com os dados atuais;
//  - quando uma notificação chega com o app aberto, atualiza o histórico e o indicador do sino;
//  - ao tocar numa notificação, marca como lida e abre o produto (ou a central).
export default function NotificationsBootstrap() {
  const database = useSQLiteContext()
  const lastResponse = Notifications.useLastNotificationResponse()
  const handledResponse = useRef<string | null>(null)

  useEffect(() => {
    ensureChannels().catch(console.log)
    syncNotifications(database)

    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") syncNotifications(database)
    })

    const received = Notifications.addNotificationReceivedListener(() => {
      syncSummary(database).then(emitNotificationChange)
    })

    return () => {
      appState.remove()
      received.remove()
    }
  }, [database])

  useEffect(() => {
    if (!lastResponse) return

    const identifier = lastResponse.notification.request.identifier
    if (handledResponse.current === identifier) return
    handledResponse.current = identifier

    const data = lastResponse.notification.request.content.data as Partial<NotificationData> | undefined

    ;(async () => {
      try {
        if (data?.notificationId) {
          await markNotificationRead(database, data.notificationId)
          emitNotificationChange()
        }

        const product = data?.productId ? await getProductSnapshot(database, data.productId) : null
        // Produto excluído ou resumo: abre a central em vez dos detalhes.
        router.push(product ? `/in-progress/${product.id}` : "/notifications")
      } catch (error) {
        console.log(error)
      }
    })()
  }, [lastResponse, database])

  return null
}
