import { View, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'

import { BlurView } from 'expo-blur'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'
import { useUnreadCount } from '@/notifications/useNotifications'

// Sino do cabeçalho do Dashboard: abre a central e mostra um ponto quando há notificações não lidas.
export default function NotificationBell() {
  const unread = useUnreadCount()

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.8}
      accessibilityLabel={unread > 0 ? `Notificações, ${unread} não lidas` : 'Notificações'}
      onPress={() => router.push('/notifications')}
    >
      <View style={styles.button}>
        <BlurView style={styles.blur} tint={'dark'} pointerEvents="none" intensity={80}>
          <Feather name="bell" size={20} color={colors.gray[100]} />
        </BlurView>
      </View>

      {unread > 0 && <View style={styles.dot} />}
    </TouchableOpacity>
  )
}
