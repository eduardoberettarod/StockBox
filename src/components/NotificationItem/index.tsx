import { View, Text, TouchableOpacity } from 'react-native'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'
import { formatNotificationDate } from '@/notifications/format'
import type { NotificationRecord } from '@/notifications/types'

type NotificationItemProps = {
  item: NotificationRecord & { productDeleted: boolean }
  onPress: () => void
  onDelete: () => void
}

// Linha do histórico. Não lida = ponto laranja (o mesmo do sino do Dashboard) e texto em destaque.
// A categoria já está no título, então não é repetida.
export default function NotificationItem({ item, onPress, onDelete }: NotificationItemProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.8}
      accessibilityLabel={`${item.read ? '' : 'Não lida. '}${item.title}. ${item.message}`}
      onPress={onPress}
    >
      <View style={styles.gutter}>
        {!item.read && <View style={styles.dot} />}
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, item.read && styles.titleRead]} numberOfLines={1}>
          {item.title}
        </Text>

        <Text style={[styles.message, item.read && styles.messageRead]}>{item.message}</Text>

        <View style={styles.footer}>
          <Text style={styles.date}>{formatNotificationDate(item.createdAt)}</Text>
          {item.productDeleted && <Text style={styles.date}>Produto excluído</Text>}
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        activeOpacity={0.8}
        hitSlop={6}
        accessibilityLabel={`Excluir notificação: ${item.title}`}
        onPress={onDelete}
      >
        <Feather name="x" size={18} color={colors.gray[500]} />
      </TouchableOpacity>
    </TouchableOpacity>
  )
}
