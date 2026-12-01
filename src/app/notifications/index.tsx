import { View, Text, TouchableOpacity } from "react-native";
import { useCallback, useEffect, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";

import { styles } from "./style";
import { colors } from "@/theme/colors";
import { useAlert } from "@/contexts/AlertContext";
import { subscribeNotificationChanges } from "@/notifications/events";
import { useNotificationsDatabase } from "@/notifications/useNotifications";
import type { NotificationRecord } from "@/notifications/types";

// components
import Scroll from "@/components/Scroll";
import Header from "@/components/Header";
import NotificationItem from "@/components/NotificationItem";

type Item = NotificationRecord & { productDeleted: boolean };

// Central de notificações: histórico salvo no SQLite, da mais recente para a mais antiga.
export default function Notifications() {
  const notifications = useNotificationsDatabase();
  const { showAlert } = useAlert();
  const [items, setItems] = useState<Item[]>([]);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, preferences] = await Promise.all([notifications.list(), notifications.getPreferences()]);
      setItems(list);
      setPushEnabled(preferences.pushEnabled);
    } catch (error) {
      showAlert({ variant: "error", title: "Erro", message: "Falha ao carregar as notificações." });
      console.log(error);
    } finally {
      setLoaded(true);
    }
  }, [notifications]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // Atualiza a lista quando algo muda com a tela aberta (nova notificação, marcada como lida).
  useEffect(() => subscribeNotificationChanges(load), [load]);

  const hasItems = items.length > 0;
  const unreadCount = items.filter((item) => !item.read).length;

  async function handlePress(item: Item) {
    try {
      if (!item.read) await notifications.markAsRead(item.id);
    } catch (error) {
      console.log(error);
    }

    // Resumo não está ligado a um produto
    if (item.productId === null) return;

    if (item.productDeleted) {
      showAlert({
        variant: "info",
        title: "Produto excluído",
        message: "Este produto não existe mais no estoque."
      });
      return;
    }

    router.push(`/in-progress/${item.productId}`);
  }

  async function handleMarkAll() {
    try {
      await notifications.markAllAsRead();
    } catch (error) {
      showAlert({ variant: "error", title: "Erro", message: "Falha ao marcar as notificações como lidas." });
      console.log(error);
    }
  }

  // Exclui só do histórico: estoque, produto e controle de alertas não são alterados.
  async function handleDelete(item: Item) {
    const previous = items;
    setItems((current) => current.filter((entry) => entry.id !== item.id));

    try {
      await notifications.remove(item.id);
    } catch (error) {
      setItems(previous);
      showAlert({ variant: "error", title: "Erro", message: "Falha ao excluir a notificação." });
      console.log(error);
    }
  }

  function confirmClearAll() {
    showAlert({
      variant: "delete",
      title: "Limpar notificações",
      message: "Todo o histórico será excluído e não poderá ser recuperado. Seu estoque não é alterado.",
      buttons: [
        { text: "Cancelar", variant: "secondary" },
        { text: "Limpar tudo", variant: "danger", onPress: handleClearAll }
      ]
    });
  }

  async function handleClearAll() {
    const previous = items;
    setItems([]);

    try {
      await notifications.clearAll();
    } catch (error) {
      setItems(previous);
      showAlert({ variant: "error", title: "Erro", message: "Falha ao limpar as notificações." });
      console.log(error);
    }
  }

  return (
    <Scroll includeBottomInset={false}>
      <Header
        title="Notificações"
        right={
          <TouchableOpacity
            style={styles.settingsButton}
            activeOpacity={0.8}
            accessibilityLabel="Configurações de notificações"
            onPress={() => router.push("/notifications/settings")}
          >
            <BlurView style={styles.settingsBlur} tint="dark" pointerEvents="none" intensity={80}>
              <Feather name="settings" size={20} color={colors.gray[100]} />
            </BlurView>
          </TouchableOpacity>
        }
      />

      <View style={styles.list}>
        {loaded && !pushEnabled && (
          <View style={styles.notice}>
            <View style={styles.noticeTexts}>
              <Text style={styles.noticeTitle}>Notificações do dispositivo desativadas</Text>
              <Text style={styles.noticeText}>
                Os avisos continuam aparecendo aqui. Ative para recebê-los também fora do app.
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              hitSlop={8}
              accessibilityRole="button"
              onPress={() => router.push("/notifications/settings")}
            >
              <Text style={styles.noticeAction}>Configurar</Text>
            </TouchableOpacity>
          </View>
        )}

        {hasItems && (
          <View style={styles.actions}>
            {unreadCount > 0 ? (
              <TouchableOpacity activeOpacity={0.8} hitSlop={{ right: 12 }} accessibilityRole="button" onPress={handleMarkAll}>
                <Text style={[styles.action, styles.actionMarkAll]}>Marcar como lidas</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}
            <TouchableOpacity activeOpacity={0.8} hitSlop={{ left: 12 }} accessibilityRole="button" onPress={confirmClearAll}>
              <Text style={[styles.action, styles.actionClear]}>Limpar tudo</Text>
            </TouchableOpacity>
          </View>
        )}

        {loaded && items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Nenhuma notificação</Text>
            <Text style={styles.emptyText}>
              Alertas de estoque, resumos e alterações importantes aparecem aqui.
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              onPress={() => handlePress(item)}
              onDelete={() => handleDelete(item)}
            />
          ))
        )}
      </View>
    </Scroll>
  );
}
