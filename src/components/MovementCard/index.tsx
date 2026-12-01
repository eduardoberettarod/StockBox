import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native'
import { Feather } from '@expo/vector-icons'

import { styles } from './style'
import { colors } from '@/theme/colors'

export type MovementType = 'entry' | 'exit'

type Props = TouchableOpacityProps & {
  type: MovementType
}

// Card de ação do estoque.
// - entry: fundo laranja com texto preto (Registrar entrada)
// - exit: fundo preto com borda e texto laranja (Registrar saída)
export default function MovementCard({ type, style, ...rest }: Props) {
  const isEntry = type === 'entry'
  const textColor = isEntry ? colors.onyx : colors.orange[500]

  return (
    <TouchableOpacity
      style={[styles.container, isEntry ? styles.entry : styles.exit, style]}
      activeOpacity={0.8}
      accessibilityRole="button"
      {...rest}
    >
      <Feather
        name={isEntry ? 'plus-circle' : 'minus-circle'}
        size={24}
        color={textColor}
      />

      <Text style={[styles.text, { color: textColor }]}>
        {isEntry ? 'Registrar entrada' : 'Registrar saída'}
      </Text>
    </TouchableOpacity>
  )
}
