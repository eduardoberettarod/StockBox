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
      message: "Tem certeza que deseja excluir todo o histórico de notificações? Essa ação não pode ser desfeita e não altera o seu estoque.",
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
            style={styles.iconButton}
            activeOpacity={0.8}
            accessibilityLabel="Configurações de notificações"
            onPress={() => router.push("/notifications/settings")}
          >
              <Feather name="settings" size={20} color={colors.gray[100]} />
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

        {hasItems && (
          <View style={styles.actionsRow}>
            {unreadCount > 0 && (
              <Button
                title="Marcar como lidas"
                textColor={colors.gray[300]}
                color={colors.onyx}
                textStyle={styles.actionButtonText}
                style={[styles.buttonOutlined, styles.actionButton]}
                activeOpacity={0.8}
                onPress={handleMarkAll}
              />
            )}
            <Button
              title="Limpar tudo"
              textColor={colors.red[600]}
              color={colors.onyx}
              textStyle={styles.actionButtonText}
              style={[styles.buttonDanger, styles.actionButton]}
              activeOpacity={0.8}
              onPress={confirmClearAll}
            />
          </View>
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
