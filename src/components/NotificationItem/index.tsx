import { View, Text, TouchableOpacity } from 'react-native'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'
import { formatNotificationDate } from '@/notifications/format'
import type { NotificationCategory, NotificationRecord } from '@/notifications/types'

const categories: Record<NotificationCategory, { label: string; icon: keyof typeof Feather.glyphMap }> = {
  low_stock: { label: 'Estoque baixo', icon: 'alert-circle' },
  out_of_stock: { label: 'Sem estoque', icon: 'slash' },
  summary: { label: 'Resumo', icon: 'bar-chart-2' },
  important_change: { label: 'Alteração', icon: 'refresh-cw' },
}

type NotificationItemProps = {
  item: NotificationRecord & { productDeleted: boolean }
  onPress: () => void
  onDelete: () => void
}

export default function NotificationItem({ item, onPress, onDelete }: NotificationItemProps) {
  const category = categories[item.category]

  return (
    <TouchableOpacity
      style={[styles.container, !item.read && styles.unread]}
      activeOpacity={0.8}
      accessibilityLabel={`${item.read ? '' : 'Não lida. '}${item.title}. ${item.message}`}
      onPress={onPress}
    >
      <View style={item.read ? styles.iconNeutral : styles.iconOrange}>
        <Feather name={category.icon} size={18} color={item.read ? colors.gray[400] : colors.orange[600]} />
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          {!item.read && <View style={styles.dot} />}
        </View>

        <Text style={styles.message}>{item.message}</Text>

        <View style={styles.meta}>
          <Text style={styles.metaText}>{category.label}</Text>
          <Text style={styles.metaText}>•</Text>
          <Text style={styles.metaText}>{formatNotificationDate(item.createdAt)}</Text>
          {item.productDeleted && (
            <>
              <Text style={styles.metaText}>•</Text>
              <Text style={styles.metaText}>Produto excluído</Text>
            </>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        activeOpacity={0.8}
        hitSlop={8}
        accessibilityLabel={`Excluir notificação: ${item.title}`}
        onPress={onDelete}
      >
        <Feather name="trash-2" size={16} color={colors.gray[500]} />
      </TouchableOpacity>
    </TouchableOpacity>
  )
}
