import { View, Text, Linking } from "react-native";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

import { styles } from "./style";
import { colors } from "@/theme/colors";
import { useAlert } from "@/contexts/AlertContext";
import { useNotificationsDatabase } from "@/notifications/useNotifications";
import type { NotificationPreferences, SummaryFrequency } from "@/notifications/types";

// components
import Scroll from "@/components/Scroll";
import Header from "@/components/Header";
import Button from "@/components/Button";
import SwitchRow from "@/components/SwitchRow";
import SegmentedControl from "@/components/SegmentedControl";
import TimeStepper from "@/components/TimeStepper";

const frequencyOptions: { value: SummaryFrequency; label: string }[] = [
  { value: "off", label: "Desativado" },
  { value: "daily", label: "Diário" },
  { value: "weekly", label: "Semanal" },
];

// Mesmo padrão do expo-notifications: 1 = domingo ... 7 = sábado
const weekdayOptions = [
  { value: 1, label: "Dom" },
  { value: 2, label: "Seg" },
  { value: 3, label: "Ter" },
  { value: 4, label: "Qua" },
  { value: 5, label: "Qui" },
  { value: 6, label: "Sex" },
  { value: 7, label: "Sáb" },
];

export default function NotificationSettings() {
  const notifications = useNotificationsDatabase();
  const { showAlert } = useAlert();
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  // Recarrega ao focar: o usuário pode ter mudado a permissão nas configurações do aparelho.
  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const [loadedPreferences, permission] = await Promise.all([
            notifications.getPreferences(),
            notifications.getPermission(),
          ]);
          setPreferences(loadedPreferences);
          setPermissionGranted(permission.granted);
        } catch (error) {
          showAlert({ variant: "error", title: "Erro", message: "Falha ao carregar as configurações." });
          console.log(error);
        }
      })();
    }, [notifications])
  );

  async function change(changes: Partial<NotificationPreferences>) {
    const previous = preferences;
    setPreferences((current) => (current ? { ...current, ...changes } : current));

    try {
      await notifications.updatePreferences(changes);
    } catch (error) {
      setPreferences(previous);
      showAlert({ variant: "error", title: "Erro", message: "Falha ao salvar a configuração." });
      console.log(error);
    }
  }

  // A permissão do sistema só é pedida aqui, quando o usuário ativa as notificações.
  async function togglePush(value: boolean) {
    try {
      if (!value) {
        await notifications.disablePush();
        setPreferences((current) => (current ? { ...current, pushEnabled: false } : current));
        return;
      }

      const result = await notifications.enablePush();

      if (result === "enabled") {
        setPreferences((current) => (current ? { ...current, pushEnabled: true } : current));
        setPermissionGranted(true);
        return;
      }

      showAlert({
        variant: "warning",
        title: "Permissão necessária",
        message:
          result === "blocked"
            ? "As notificações estão bloqueadas para o StockBox. Permita nas configurações do aparelho para recebê-las. Os avisos continuam aparecendo na central do app."
            : "Sem a permissão do sistema não é possível enviar notificações. Os avisos continuam aparecendo na central do app.",
        buttons:
          result === "blocked"
            ? [
                { text: "Abrir configurações", onPress: () => Linking.openSettings() },
                { text: "Agora não", variant: "secondary" },
              ]
            : [{ text: "OK" }],
      });
    } catch (error) {
      showAlert({ variant: "error", title: "Erro", message: "Falha ao atualizar as notificações." });
      console.log(error);
    }
  }

  if (!preferences) {
    return (
      <Scroll includeBottomInset={false}>
        <Header title="Configurações" />
      </Scroll>
    );
  }

  const permissionRevoked = preferences.pushEnabled && !permissionGranted;
  const pushActive = preferences.pushEnabled && permissionGranted;

  return (
    <Scroll includeBottomInset={false}>
      <Header title="Configurações" />

      <View style={styles.content}>
        {/* Entrega pelo sistema */}
        <View style={styles.card}>
          <SwitchRow
            title="Notificações do dispositivo"
            description="Receba os avisos fora do app. A permissão do sistema é solicitada ao ativar."
            value={preferences.pushEnabled}
            onValueChange={togglePush}
          />

          {permissionRevoked && (
            <View style={styles.section}>
              <Text style={styles.cardText}>
                A permissão foi desativada nas configurações do aparelho. Enquanto isso, os avisos aparecem apenas na central do app.
              </Text>
              <Button
                title="Abrir configurações do aparelho"
                textColor={colors.onyx}
                color={colors.orange[500]}
                style={styles.button}
                activeOpacity={0.8}
                onPress={() => Linking.openSettings()}
              />
            </View>
          )}
        </View>

        {/* Categorias */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Alertas</Text>

          <SwitchRow
            title="Estoque baixo"
            description="Quando a quantidade chegar ao estoque mínimo do produto."
            value={preferences.lowStock}
            onValueChange={(value) => change({ lowStock: value })}
          />
          <View style={styles.divider} />
          <SwitchRow
            title="Estoque zerado"
            description="Quando um produto ficar sem unidades."
            value={preferences.outOfStock}
            onValueChange={(value) => change({ outOfStock: value })}
          />
          <View style={styles.divider} />
          <SwitchRow
            title="Alterações importantes"
            description="Entradas grandes e ajustes manuais significativos."
            value={preferences.importantChanges}
            onValueChange={(value) => change({ importantChanges: value })}
          />

          <Text style={styles.hint}>
            Desativar uma categoria só impede novos avisos. O histórico da central é mantido.
          </Text>
        </View>

        {/* Resumo periódico */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Resumo do estoque</Text>

          <SegmentedControl
            options={frequencyOptions}
            value={preferences.summaryFrequency}
            onChange={(value) => change({ summaryFrequency: value })}
          />

          {preferences.summaryFrequency === "weekly" && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Dia da semana</Text>
              <SegmentedControl
                compact
                options={weekdayOptions}
                value={preferences.summaryWeekday}
                onChange={(value) => change({ summaryWeekday: value })}
              />
            </View>
          )}

          {preferences.summaryFrequency !== "off" && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Horário de envio</Text>
              <TimeStepper
                hour={preferences.summaryHour}
                minute={preferences.summaryMinute}
                onChange={({ hour, minute }) => change({ summaryHour: hour, summaryMinute: minute })}
              />
            </View>
          )}

          <Text style={styles.hint}>
            {preferences.summaryFrequency !== "off" && !pushActive
              ? "O resumo só é enviado com as notificações do dispositivo ativadas e permitidas pelo sistema."
              : "O resumo usa os números do seu estoque na última vez que o app foi usado, e o horário pode variar alguns minutos conforme o sistema."}
          </Text>
        </View>
      </View>
    </Scroll>
  );
}
