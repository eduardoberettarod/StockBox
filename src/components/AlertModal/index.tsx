import { Modal, Pressable, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'

// components
import Button from '@/components/Button'
import Separator from '../Separator';

export type FeatherIcon = keyof typeof Feather.glyphMap

// Define o ícone grande e a cor de cada tipo de aviso
export type AlertVariant = 'success' | 'error' | 'warning' | 'delete' | 'info'

export type AlertButton = {
  text: string
  variant?: 'primary' | 'secondary' | 'danger'
  onPress?: () => void
}

type Props = {
  visible: boolean
  variant?: AlertVariant
  icon?: FeatherIcon
  title: string
  message?: string
  buttons: AlertButton[]
  onPressButton: (button: AlertButton) => void
  onRequestClose: () => void
  onDismiss?: () => void
}

const VARIANTS: Record<AlertVariant, { icon: FeatherIcon; color: string; border: string }> = {
  success: { icon: 'check-circle', color: colors.green[500], border: colors.green[800] },
  error: { icon: 'x-circle', color: colors.red[500], border: colors.red[800] },
  warning: { icon: 'alert-triangle', color: colors.orange[600], border: colors.orange[800] },
  delete: { icon: 'trash-2', color: colors.red[500], border: colors.red[800] },
  info: { icon: 'info', color: colors.orange[600], border: colors.orange[800] },
}

const BUTTONS = {
  primary: { color: colors.orange[500], textColor: colors.onyx },
  secondary: { color: colors.onyx, textColor: colors.gray[300] },
  danger: { color: colors.red[500], textColor: colors.white },
}

// Janela de aviso/confirmação no mesmo estilo do MovementModal.
// Substitui o Alert nativo: ícone da variante no tile dos cards, título, mensagem e botões.
export default function AlertModal({
  visible,
  variant = 'info',
  icon,
  title,
  message,
  buttons,
  onPressButton,
  onRequestClose,
  onDismiss,
}: Props) {
  const config = VARIANTS[variant]
  // Até 2 botões ficam lado a lado; com mais, ficam empilhados
  const isRow = buttons.length <= 2

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onRequestClose}
      onDismiss={onDismiss}
    >
      <View style={styles.overlay}>
        {/* Tocar fora da janela fecha */}
        <Pressable style={styles.backdrop} onPress={onRequestClose} />

        <View style={styles.card}>

          <View style={[styles.icon, { borderColor: config.border }]}>
            <Feather name={icon ?? config.icon} size={18} color={config.color} />
          </View>

          <Text style={styles.title}>{title}</Text>
          {!!message && <Text style={styles.message}>{message}</Text>}

          <View style={isRow ? styles.actionsRow : styles.actionsColumn}>
            {buttons.map((button, index) => {
              const { color, textColor } = BUTTONS[button.variant ?? 'primary']
              const isSecondary = button.variant === 'secondary'

              return (
                <Button
                  key={`${button.text}-${index}`}
                  title={button.text}
                  color={color}
                  textColor={textColor}
                  style={[
                    styles.action,
                    isRow && styles.actionFlex,
                    isSecondary && styles.outlined,
                  ]}
                  textStyle={styles.actionText}
                  activeOpacity={0.8}
                  onPress={() => onPressButton(button)}
                />
              )
            })}
          </View>
        </View>
      </View>
    </Modal>
  )
}
