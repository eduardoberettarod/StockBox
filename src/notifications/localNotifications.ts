import { Platform } from "react-native"
import * as Notifications from "expo-notifications"

import { colors } from "@/theme/colors"
import type { NotificationCategory, SummaryFrequency } from "./types"

// Camada fina sobre o expo-notifications: permissões, canais, envio imediato e resumo agendado.
// Tudo local: nenhuma notificação passa por servidor.

export const CHANNEL_ALERTS = "stock-alerts"
export const CHANNEL_SUMMARY = "stock-summary"
const SUMMARY_IDENTIFIER = "stockbox-summary"

export type NotificationData = {
  notificationId?: number
  productId?: number | null
  category: NotificationCategory
}

export type PermissionInfo = {
  granted: boolean
  canAskAgain: boolean
}

const isSupported = Platform.OS !== "web"

// Notificações recebidas com o app aberto aparecem como banner, igual às demais.
export function configureNotificationHandler() {
  if (!isSupported) return

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
}

// No Android 8+ o canal precisa existir antes de qualquer notificação (e antes de pedir a permissão no Android 13+).
export async function ensureChannels() {
  if (!isSupported || Platform.OS !== "android") return

  await Notifications.setNotificationChannelAsync(CHANNEL_ALERTS, {
    name: "Alertas de estoque",
    importance: Notifications.AndroidImportance.HIGH,
    lightColor: colors.orange[600],
  })
  await Notifications.setNotificationChannelAsync(CHANNEL_SUMMARY, {
    name: "Resumo do estoque",
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: colors.orange[600],
  })
}

export async function getPermission(): Promise<PermissionInfo> {
  if (!isSupported) return { granted: false, canAskAgain: false }

  const permission = await Notifications.getPermissionsAsync()
  return { granted: permission.granted, canAskAgain: permission.canAskAgain }
}

export async function requestPermission(): Promise<PermissionInfo> {
  if (!isSupported) return { granted: false, canAskAgain: false }

  await ensureChannels()
  const permission = await Notifications.requestPermissionsAsync()
  return { granted: permission.granted, canAskAgain: permission.canAskAgain }
}

// Envio imediato (trigger nulo).
export async function presentNotification(params: {
  title: string
  body: string
  data: NotificationData
}) {
  if (!isSupported) return

  await Notifications.scheduleNotificationAsync({
    content: { title: params.title, body: params.body, data: params.data },
    trigger: Platform.OS === "android" ? { channelId: CHANNEL_ALERTS } : null,
  })
}

export async function cancelSummary() {
  if (!isSupported) return

  await Notifications.cancelScheduledNotificationAsync(SUMMARY_IDENTIFIER)
}

// Agenda (ou reagenda) o resumo com repetição diária ou semanal.
export async function scheduleSummary(params: {
  frequency: Exclude<SummaryFrequency, "off">
  hour: number
  minute: number
  weekday: number
  title: string
  body: string
}) {
  if (!isSupported) return

  await cancelSummary()

  const channelId = Platform.OS === "android" ? CHANNEL_SUMMARY : undefined
  const data: NotificationData = { category: "summary" }

  await Notifications.scheduleNotificationAsync({
    identifier: SUMMARY_IDENTIFIER,
    content: { title: params.title, body: params.body, data },
    trigger:
      params.frequency === "daily"
        ? {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: params.hour,
            minute: params.minute,
            channelId,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: params.weekday,
            hour: params.hour,
            minute: params.minute,
            channelId,
          },
  })
}

// Remove da bandeja e da fila de agendadas tudo que se refere ao produto.
export async function cancelProductNotifications(productId: number) {
  if (!isSupported) return

  const [presented, scheduled] = await Promise.all([
    Notifications.getPresentedNotificationsAsync(),
    Notifications.getAllScheduledNotificationsAsync(),
  ])

  const belongsToProduct = (data: unknown) =>
    !!data && typeof data === "object" && (data as { productId?: number }).productId === productId

  await Promise.all([
    ...presented
      .filter((item) => belongsToProduct(item.request.content.data))
      .map((item) => Notifications.dismissNotificationAsync(item.request.identifier)),
    ...scheduled
      .filter((item) => belongsToProduct(item.content.data))
      .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)),
  ])
}
