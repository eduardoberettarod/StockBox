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
import Button from "@/components/Button";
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

  return (
    <Scroll includeBottomInset={false}>
      <Header
        title="Notificações"
        right={
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.8}
            accessibilityLabel="Configurações de notificações"
            onPress={() => router.push("/notifications/settings")}
          >
            <BlurView style={styles.iconBlur} tint={"dark"} pointerEvents="none" intensity={80}>
              <Feather name="settings" size={20} color={colors.gray[100]} />
            </BlurView>
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        {loaded && !pushEnabled && (
          <View style={styles.cardOrange}>
            <Text style={styles.cardTitle}>Notificações do dispositivo desativadas</Text>
            <Text style={styles.cardText}>
              Os avisos continuam aparecendo aqui dentro do app. Ative nas configurações para recebê-los também fora dele.
            </Text>
            <Button
              title="Configurar"
              textColor={colors.onyx}
              color={colors.orange[500]}
              style={styles.button}
              activeOpacity={0.8}
              onPress={() => router.push("/notifications/settings")}
            />
          </View>
        )}

        {unreadCount > 0 && (
          <Button
            title="Marcar todas como lidas"
            textColor={colors.gray[300]}
            color={colors.onyx}
            style={[styles.button, styles.buttonOutlined]}
            activeOpacity={0.8}
            onPress={handleMarkAll}
          />
        )}

        {loaded && items.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Feather name="bell-off" size={28} color={colors.gray[600]} />
            </View>
            <Text style={styles.emptyTitle}>Nenhuma notificação</Text>
            <Text style={styles.emptyText}>
              Alertas de estoque, resumos e alterações importantes aparecerão aqui.
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <NotificationItem key={item.id} item={item} onPress={() => handlePress(item)} />
          ))
        )}
      </View>
    </Scroll>
  );
}
